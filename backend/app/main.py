from datetime import datetime, timedelta, timezone

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core import UPLOAD_DIR, settings
from app.db import Base, engine, get_db
from app.models import (
    FAQ,
    ActivityLog,
    AdminSession,
    AdminUser,
    Enquiry,
    Page,
    PageSection,
    Service,
    SiteSetting,
)
from app.notify import notify_new_enquiry
from app.ratelimit import enquiry_limiter, login_limiter
from app.schemas import (
    EnquiryInput,
    EnquiryStatusUpdate,
    FAQInput,
    LoginInput,
    SectionUpdate,
    ServiceInput,
    SettingsUpdate,
)
from app.security import digest, new_token, verify_password

app = FastAPI(
    title="Better Cargo API", version="1.0.0", description="Public website and admin content API."
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


def current_admin(request: Request, db: Session = Depends(get_db)):
    token = request.cookies.get("bc_admin_session")
    if not token:
        raise HTTPException(401, "Please sign in.")
    session = db.scalar(select(AdminSession).where(AdminSession.token_hash == digest(token)))
    expires_at = session.expires_at if session else None
    if expires_at is not None and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if not session or expires_at <= datetime.now(timezone.utc):
        raise HTTPException(401, "Session expired.")
    user = db.get(AdminUser, session.user_id)
    if not user or not user.is_active:
        raise HTTPException(401, "Inactive account.")
    return user


def log(db, user, action, kind, entity_id=None, details=None):
    db.add(
        ActivityLog(
            actor_id=user.id,
            action=action,
            entity_type=kind,
            entity_id=str(entity_id) if entity_id else None,
            details=details or {},
        )
    )


def service_out(s):
    return {
        "id": s.id,
        "title": s.title,
        "slug": s.slug,
        "summary": s.summary,
        "description": s.description,
        "image_url": s.image_url,
        "sort_order": s.sort_order,
        "status": s.status,
    }


def require_admin(user):
    if user.role != "admin":
        raise HTTPException(403, "Administrator permission required.")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "better-cargo-api"}


@app.get("/api/v1/site-settings")
def public_settings(db: Session = Depends(get_db)):
    allowed = {
        "company_name",
        "address",
        "phones",
        "email",
        "whatsapp_number",
        "social_links",
        "logo_url",
        "hero_headline",
        "hero_subtitle",
    }
    return {r.key: r.value_json for r in db.scalars(select(SiteSetting)).all() if r.key in allowed}


@app.get("/api/v1/pages/{slug}")
def public_page(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(
        select(Page)
        .options(selectinload(Page.sections))
        .where(Page.slug == slug, Page.status == "published")
    )
    if not p:
        raise HTTPException(404, "Page not found.")
    return {
        "id": p.id,
        "title": p.title,
        "slug": p.slug,
        "sections": [
            {
                "id": s.id,
                "section_key": s.section_key,
                "heading": s.heading,
                "body": s.body,
                "sort_order": s.sort_order,
                "is_visible": s.is_visible,
            }
            for s in p.sections
            if s.is_visible
        ],
    }


@app.get("/api/v1/services")
def public_services(db: Session = Depends(get_db)):
    return [
        service_out(s)
        for s in db.scalars(
            select(Service).where(Service.status == "published").order_by(Service.sort_order)
        ).all()
    ]


@app.get("/api/v1/services/{slug}")
def public_service(slug: str, db: Session = Depends(get_db)):
    s = db.scalar(select(Service).where(Service.slug == slug, Service.status == "published"))
    if not s:
        raise HTTPException(404, "Service not found.")
    return service_out(s)


@app.get("/api/v1/faqs")
def public_faqs(db: Session = Depends(get_db)):
    return [
        {"id": f.id, "question": f.question, "answer": f.answer}
        for f in db.scalars(
            select(FAQ).where(FAQ.is_published.is_(True)).order_by(FAQ.sort_order)
        ).all()
    ]


@app.post("/api/v1/enquiries", status_code=201)
def create_enquiry(
    payload: EnquiryInput,
    background: BackgroundTasks,
    db: Session = Depends(get_db),
    _rl=Depends(enquiry_limiter.dependency),
):
    e = Enquiry(**payload.model_dump())
    db.add(e)
    db.commit()
    db.refresh(e)
    background.add_task(notify_new_enquiry, e)
    return {"message": "Thank you. Your enquiry has been received.", "id": e.id}


@app.post("/api/v1/auth/login")
def login(
    payload: LoginInput,
    response: Response,
    db: Session = Depends(get_db),
    _rl=Depends(login_limiter.dependency),
):
    user = db.scalar(select(AdminUser).where(AdminUser.email == payload.email.lower()))
    if not user or not user.is_active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(401, "Email or password is incorrect.")
    token = new_token()
    db.add(
        AdminSession(
            token_hash=digest(token),
            user_id=user.id,
            expires_at=datetime.now(timezone.utc) + timedelta(hours=8),
        )
    )
    log(db, user, "login", "admin_user", user.id)
    db.commit()
    response.set_cookie(
        "bc_admin_session",
        token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="none" if settings.cookie_secure else "lax",
        max_age=28800,
        path="/",
    )
    return {"user": {"id": user.id, "name": user.name, "email": user.email, "role": user.role}}


@app.post("/api/v1/auth/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get("bc_admin_session")
    if token:
        session = db.scalar(select(AdminSession).where(AdminSession.token_hash == digest(token)))
        if session:
            db.delete(session)
            db.commit()
    response.delete_cookie("bc_admin_session", path="/")
    return {"message": "Signed out."}


@app.get("/api/v1/auth/me")
def me(user: AdminUser = Depends(current_admin)):
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}


@app.get("/api/v1/admin/dashboard")
def dashboard(db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    return {
        "services": db.scalar(select(func.count()).select_from(Service)) or 0,
        "published_services": db.scalar(
            select(func.count()).select_from(Service).where(Service.status == "published")
        )
        or 0,
        "pages": db.scalar(select(func.count()).select_from(Page)) or 0,
        "new_enquiries": db.scalar(
            select(func.count()).select_from(Enquiry).where(Enquiry.status == "new")
        )
        or 0,
        "media_assets": 0,
        "recent_enquiries": [
            {
                "id": e.id,
                "name": e.name,
                "email": e.email,
                "subject": e.subject,
                "status": e.status,
                "created_at": e.created_at,
            }
            for e in db.scalars(select(Enquiry).order_by(Enquiry.created_at.desc()).limit(5)).all()
        ],
    }


@app.get("/api/v1/admin/pages")
def pages(db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    return [
        {
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "sections": [
                {
                    "id": s.id,
                    "section_key": s.section_key,
                    "heading": s.heading,
                    "body": s.body,
                    "is_visible": s.is_visible,
                    "sort_order": s.sort_order,
                }
                for s in p.sections
            ],
        }
        for p in db.scalars(
            select(Page).options(selectinload(Page.sections)).order_by(Page.id)
        ).all()
    ]


@app.patch("/api/v1/admin/sections/{sid}")
def section(
    sid: int,
    payload: SectionUpdate,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(current_admin),
):
    s = db.get(PageSection, sid)
    if not s:
        raise HTTPException(404, "Section not found.")
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(s, k, v)
    log(db, user, "update", "page_section", s.id, {"section_key": s.section_key})
    db.commit()
    return {"message": "Section updated."}


@app.get("/api/v1/admin/services")
def services(db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    return [service_out(s) for s in db.scalars(select(Service).order_by(Service.sort_order)).all()]


@app.post("/api/v1/admin/services", status_code=201)
def add_service(
    payload: ServiceInput, db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)
):
    if db.scalar(select(Service).where(Service.slug == payload.slug)):
        raise HTTPException(409, "Slug already exists.")
    s = Service(**payload.model_dump())
    db.add(s)
    db.flush()
    log(db, user, "create", "service", s.id, {"title": s.title})
    db.commit()
    db.refresh(s)
    return service_out(s)


@app.patch("/api/v1/admin/services/{sid}")
def edit_service(
    sid: int,
    payload: ServiceInput,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(current_admin),
):
    s = db.get(Service, sid)
    if not s:
        raise HTTPException(404, "Service not found.")
    if db.scalar(select(Service).where(Service.slug == payload.slug, Service.id != sid)):
        raise HTTPException(409, "Slug already exists.")
    for k, v in payload.model_dump().items():
        setattr(s, k, v)
    log(db, user, "update", "service", s.id, {"title": s.title})
    db.commit()
    db.refresh(s)
    return service_out(s)


@app.delete("/api/v1/admin/services/{sid}")
def remove_service(
    sid: int, db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)
):
    s = db.get(Service, sid)
    if not s:
        raise HTTPException(404, "Service not found.")
    title = s.title
    db.delete(s)
    log(db, user, "delete", "service", sid, {"title": title})
    db.commit()
    return {"message": "Service deleted."}


@app.get("/api/v1/admin/faqs")
def faqs(db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    return [
        {
            "id": f.id,
            "question": f.question,
            "answer": f.answer,
            "sort_order": f.sort_order,
            "is_published": f.is_published,
        }
        for f in db.scalars(select(FAQ).order_by(FAQ.sort_order)).all()
    ]


@app.post("/api/v1/admin/faqs", status_code=201)
def add_faq(
    payload: FAQInput, db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)
):
    f = FAQ(**payload.model_dump())
    db.add(f)
    db.flush()
    log(db, user, "create", "faq", f.id)
    db.commit()
    db.refresh(f)
    return {
        "id": f.id,
        "question": f.question,
        "answer": f.answer,
        "sort_order": f.sort_order,
        "is_published": f.is_published,
    }


@app.patch("/api/v1/admin/faqs/{fid}")
def edit_faq(
    fid: int,
    payload: FAQInput,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(current_admin),
):
    f = db.get(FAQ, fid)
    if not f:
        raise HTTPException(404, "FAQ not found.")
    for k, v in payload.model_dump().items():
        setattr(f, k, v)
    log(db, user, "update", "faq", f.id)
    db.commit()
    return {"message": "FAQ updated."}


@app.delete("/api/v1/admin/faqs/{fid}")
def delete_faq(fid: int, db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    f = db.get(FAQ, fid)
    if not f:
        raise HTTPException(404, "FAQ not found.")
    db.delete(f)
    log(db, user, "delete", "faq", fid)
    db.commit()
    return {"message": "FAQ deleted."}


@app.get("/api/v1/admin/settings")
def settings_list(db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    return {r.key: r.value_json for r in db.scalars(select(SiteSetting)).all()}


@app.patch("/api/v1/admin/settings")
def settings_update(
    payload: SettingsUpdate, db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)
):
    allowed = {
        "company_name",
        "address",
        "phones",
        "email",
        "whatsapp_number",
        "social_links",
        "logo_url",
        "hero_headline",
        "hero_subtitle",
    }
    values = {k: v for k, v in payload.values.model_dump(exclude_none=True).items()}
    for k, v in values.items():
        if k not in allowed:
            continue
        row = db.scalar(select(SiteSetting).where(SiteSetting.key == k))
        value = v if isinstance(v, dict) else {"value": v}
        if row:
            row.value_json = value
        else:
            db.add(SiteSetting(key=k, value_json=value))
    log(db, user, "update", "site_settings", None, {"keys": list(values.keys())})
    db.commit()
    return {"message": "Settings saved."}


@app.get("/api/v1/admin/enquiries")
def enquiries(db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    return [
        {
            "id": e.id,
            "name": e.name,
            "email": e.email,
            "phone": e.phone,
            "subject": e.subject,
            "message": e.message,
            "service_type": e.service_type,
            "origin": e.origin,
            "destination": e.destination,
            "cargo_type": e.cargo_type,
            "weight": e.weight,
            "dimensions": e.dimensions,
            "preferred_date": e.preferred_date,
            "status": e.status,
            "created_at": e.created_at,
        }
        for e in db.scalars(select(Enquiry).order_by(Enquiry.created_at.desc())).all()
    ]


@app.patch("/api/v1/admin/enquiries/{eid}")
def enquiry_status(
    eid: int,
    payload: EnquiryStatusUpdate,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(current_admin),
):
    e = db.get(Enquiry, eid)
    if not e:
        raise HTTPException(404, "Enquiry not found.")
    e.status = payload.status
    log(db, user, "update", "enquiry", e.id, {"status": e.status})
    db.commit()
    return {"message": "Status updated."}


@app.get("/api/v1/admin/activity")
def activity(db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    if user.role != "admin":
        raise HTTPException(403, "Administrator permission required.")
    return [
        {
            "id": a.id,
            "action": a.action,
            "entity_type": a.entity_type,
            "entity_id": a.entity_id,
            "details": a.details,
            "created_at": a.created_at,
        }
        for a in db.scalars(
            select(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(200)
        ).all()
    ]


@app.get("/api/v1/admin/users")
def users(db: Session = Depends(get_db), user: AdminUser = Depends(current_admin)):
    if user.role != "admin":
        raise HTTPException(403, "Administrator permission required.")
    return [
        {"id": u.id, "name": u.name, "email": u.email, "role": u.role, "is_active": u.is_active}
        for u in db.scalars(select(AdminUser)).all()
    ]


@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)
