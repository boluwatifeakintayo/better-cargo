"""Best-effort enquiry email notification (never fails the request)."""

import logging
import smtplib
from email.message import EmailMessage

from app.core import settings

log = logging.getLogger("better_cargo.notify")


def _enquiry_body(e) -> str:
    rows = [
        ("Name", e.name),
        ("Email", e.email),
        ("Phone", e.phone or "-"),
        ("Subject", e.subject),
        ("Service", getattr(e, "service_type", None) or "-"),
        ("Origin", getattr(e, "origin", None) or "-"),
        ("Destination", getattr(e, "destination", None) or "-"),
        ("Cargo type", getattr(e, "cargo_type", None) or "-"),
        ("Weight", getattr(e, "weight", None) or "-"),
        ("Dimensions", getattr(e, "dimensions", None) or "-"),
        ("Preferred date", getattr(e, "preferred_date", None) or "-"),
        ("Message", e.message),
    ]
    return "\n".join(f"{k}: {v}" for k, v in rows)


def notify_new_enquiry(e) -> None:
    recipient = (settings.notify_email or settings.admin_email or "").strip()
    if not settings.smtp_host or not recipient:
        return
    try:
        msg = EmailMessage()
        msg["Subject"] = f"New website enquiry: {e.subject}"
        msg["From"] = settings.smtp_from or settings.smtp_user
        msg["To"] = recipient
        msg["Reply-To"] = e.email
        msg.set_content(_enquiry_body(e))
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as s:
            if settings.smtp_tls:
                s.starttls()
            if settings.smtp_user:
                s.login(settings.smtp_user, settings.smtp_password)
            s.send_message(msg)
    except Exception:
        log.exception("Enquiry notification email failed (enquiry id=%s)", getattr(e, "id", "?"))
