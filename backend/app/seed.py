from sqlalchemy import select

from app.core import settings
from app.db import Base, SessionLocal, engine
from app.models import FAQ, AdminUser, Page, PageSection, Service, SiteSetting
from app.security import hash_password

services = [
    (
        "Local Delivery",
        "local-delivery",
        "Practical delivery solutions within local service areas.",
        "Discuss your cargo, destination and delivery needs with our team.",
    ),
    (
        "Interstate Haulage",
        "interstate-haulage",
        "Cargo transportation between states across Nigeria.",
        "Share your cargo details and route so we can discuss suitable arrangements.",
    ),
    (
        "International Shipping",
        "international-shipping",
        "Support for cargo movements connected to international trade.",
        "Contact us with your origin, destination and cargo requirements.",
    ),
    (
        "Freight Forwarding",
        "freight-forwarding",
        "Freight coordination and logistics support for moving goods.",
        "Our team brings experience in shipping, documentation and supply-chain operations.",
    ),
    (
        "Warehousing",
        "warehousing",
        "Warehousing support for cargo and supply-chain operations.",
        "Contact our team to confirm availability, location and arrangements suitable for your goods.",
    ),
]
settings_seed = {
    "company_name": {"value": "Better Cargo & Logistics"},
    "address": {
        "value": "22 Wharf Road, beside Zenith Bank, opposite Eleganza Roundabout, Lagos, Nigeria"
    },
    "phones": {"value": ["08143990784", "09127060452"]},
    "email": {"value": "bettercargologistics@gmail.com"},
    "whatsapp_number": {"value": ""},
    "social_links": {"value": {"instagram": "https://www.instagram.com/bettercargo", "facebook": "https://www.facebook.com/share/19kShnJLtp/?mibextid=wwXIfr"}},
    "logo_url": {"value": ""},
    "hero_headline": {"value": "Your Cargo. Our Commitment. Better Logistics."},
    "hero_subtitle": {
        "value": "From local delivery to international shipping, we provide practical logistics solutions backed by experienced professionals and a commitment to reliable service."
    },
}
pages = {
    "home": (
        "Home",
        [
            (
                "hero",
                "Your Cargo. Our Commitment. Better Logistics.",
                "From local delivery to international shipping, we provide practical logistics solutions backed by experienced professionals.",
                "Explore our services",
                "/services",
            ),
            (
                "experience",
                "Experience that moves business forward",
                "Our leadership and professional team bring approximately 30 years of combined industry experience.",
                "About Better Cargo",
                "/about",
            ),
            (
                "services",
                "Logistics solutions for your business",
                "Local delivery, interstate haulage, international shipping, freight forwarding and warehousing.",
                "View services",
                "/services",
            ),
            (
                "about",
                "Professional expertise. Customer-focused solutions.",
                "We work to simplify logistics requirements through professional service, transparency and practical solutions.",
                "Learn about us",
                "/about",
            ),
            (
                "coverage",
                "Moving cargo across Nigeria and beyond",
                "Talk to our team about your local, interstate or international logistics requirements.",
                "Contact us",
                "/contact",
            ),
        ],
    ),
    "about": (
        "About Us",
        [
            (
                "intro",
                "Built on experience. Focused on better logistics.",
                "Although newly established, Better Cargo is led by professionals with approximately 30 years of combined experience.",
                None,
                None,
            )
        ],
    ),
    "contact": (
        "Contact Us",
        [
            (
                "intro",
                "Let's talk logistics",
                "Tell us about your requirements and our team will be in touch.",
                None,
                None,
            )
        ],
    ),
    "faqs": (
        "FAQs",
        [
            (
                "intro",
                "Frequently asked questions",
                "Helpful information about Better Cargo & Logistics and our services.",
                None,
                None,
            )
        ],
    ),
    "privacy": (
        "Privacy Notice",
        [
            (
                "intro",
                "Privacy notice",
                "We use information submitted through this website to review and respond to enquiries. This notice should be reviewed before launch.",
                None,
                None,
            )
        ],
    ),
}
faqs = [
    (
        "What services does Better Cargo provide?",
        "We provide local delivery, interstate haulage, international shipping, freight forwarding and warehousing.",
    ),
    (
        "Where is your office located?",
        "Our office is at 22 Wharf Road, beside Zenith Bank, opposite Eleganza Roundabout, Lagos, Nigeria.",
    ),
    (
        "How can I contact your team?",
        "Use the contact form, email bettercargologistics@gmail.com or call one of our listed phone numbers.",
    ),
    (
        "Do you support international shipping?",
        "International shipping is one of our service areas. Contact us to discuss your origin, destination and cargo requirements.",
    ),
]


def seed():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        admin = db.scalar(select(AdminUser).where(AdminUser.email == settings.admin_email.lower()))
        if not admin:
            admin = AdminUser(
                name=settings.admin_name,
                email=settings.admin_email.lower(),
                password_hash=hash_password(settings.admin_password),
                role="admin",
            )
            db.add(admin)
            db.flush()
        for k, v in settings_seed.items():
            if not db.scalar(select(SiteSetting).where(SiteSetting.key == k)):
                db.add(SiteSetting(key=k, value_json=v))
        for i, (title, slug, summary, desc) in enumerate(services, 1):
            if not db.scalar(select(Service).where(Service.slug == slug)):
                db.add(
                    Service(
                        title=title,
                        slug=slug,
                        summary=summary,
                        description=desc,
                        sort_order=i,
                        status="published",
                    )
                )
        for slug, (title, sections) in pages.items():
            page = db.scalar(select(Page).where(Page.slug == slug))
            if not page:
                page = Page(title=title, slug=slug, status="published")
                db.add(page)
                db.flush()
            for i, (key, heading, body, button_label, button_url) in enumerate(sections, 1):
                if not db.scalar(
                    select(PageSection).where(
                        PageSection.page_id == page.id, PageSection.section_key == key
                    )
                ):
                    db.add(
                        PageSection(
                            page_id=page.id,
                            section_key=key,
                            heading=heading,
                            body=body,
                            sort_order=i,
                            is_visible=True,
                        )
                    )
        for i, (q, a) in enumerate(faqs, 1):
            if not db.scalar(select(FAQ).where(FAQ.question == q)):
                db.add(FAQ(question=q, answer=a, sort_order=i, is_published=True))
        db.commit()
    print("Seed complete. Admin email:", settings.admin_email)


if __name__ == "__main__":
    seed()
