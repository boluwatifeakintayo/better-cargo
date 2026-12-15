from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LoginInput(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class EnquiryInput(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=60)
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=10, max_length=5000)
    service_type: str | None = Field(default=None, max_length=80)
    origin: str | None = Field(default=None, max_length=160)
    destination: str | None = Field(default=None, max_length=160)
    cargo_type: str | None = Field(default=None, max_length=160)
    weight: str | None = Field(default=None, max_length=80)
    dimensions: str | None = Field(default=None, max_length=160)
    preferred_date: str | None = Field(default=None, max_length=40)


class ServiceInput(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    slug: str = Field(pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$")
    summary: str = Field(min_length=5, max_length=500)
    description: str = Field(min_length=10)
    image_url: str | None = Field(default=None, max_length=500)
    sort_order: int = 0
    status: str = Field(default="published", pattern="^(draft|published)$")


class FAQInput(BaseModel):
    question: str = Field(min_length=5, max_length=500)
    answer: str = Field(min_length=5)
    sort_order: int = 0
    is_published: bool = True


class SectionUpdate(BaseModel):
    model_config = ConfigDict(extra="ignore")

    heading: str | None = Field(default=None, max_length=240)
    body: str | None = Field(default=None, max_length=20000)
    is_visible: bool | None = None
    sort_order: int | None = None


class EnquiryStatusUpdate(BaseModel):
    status: Literal["new", "in_progress", "responded", "closed"]


class SettingsUpdateValues(BaseModel):
    model_config = ConfigDict(extra="ignore")

    company_name: Any = None
    address: Any = None
    phones: Any = None
    email: Any = None
    whatsapp_number: Any = None
    social_links: Any = None
    logo_url: Any = None
    hero_headline: Any = None
    hero_subtitle: Any = None


class SettingsUpdate(BaseModel):
    values: SettingsUpdateValues
