import { useEffect, useState } from "react"
import { Routes, Route, Link, NavLink, useParams, useLocation } from "react-router-dom"
import {
  ArrowRight,
  Menu,
  X,
  Truck,
  Boxes,
  Ship,
  Package,
  Warehouse,
  ShieldCheck,
  Globe2,
  Users,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Twitter,
  Star,
  ClipboardList,
  MessagesSquare,
  CameraOff,
} from "lucide-react"
import { pub } from "./api"
import Admin from "./Admin.jsx"
const images = {
  "local-delivery":
    "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1000&q=85",
  "interstate-haulage":
    "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1000&q=85",
  "international-shipping":
    "https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=1000&q=85",
  "freight-forwarding":
    "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=85",
  warehousing:
    "https://images.unsplash.com/photo-1586528116493-a029325540fa?auto=format&fit=crop&w=1000&q=85",
}
const defaults = [
  {
    title: "Local Delivery",
    slug: "local-delivery",
    summary: "Practical delivery solutions within local service areas.",
    description: "Discuss your cargo, destination and delivery needs with our team.",
  },
  {
    title: "Interstate Haulage",
    slug: "interstate-haulage",
    summary: "Cargo transportation between states across Nigeria.",
    description: "Share your cargo details and route so we can discuss suitable arrangements.",
  },
  {
    title: "International Shipping",
    slug: "international-shipping",
    summary: "Support for cargo movements connected to international trade.",
    description: "Contact us with your origin, destination and cargo requirements.",
  },
  {
    title: "Freight Forwarding",
    slug: "freight-forwarding",
    summary: "Freight coordination and logistics support for moving goods.",
    description:
      "Our team brings experience in shipping, documentation and supply-chain operations.",
  },
  {
    title: "Warehousing",
    slug: "warehousing",
    summary: "Warehousing support for cargo and supply-chain operations.",
    description:
      "Contact our team to confirm availability, location and arrangements suitable for your goods.",
  },
]
const defaultSettings = {
  company_name: { value: "Better Cargo & Logistics" },
  address: {
    value: "22 Wharf Road, beside Zenith Bank, opposite Eleganza Roundabout, Lagos, Nigeria",
  },
  phones: { value: ["08143990784", "09127060452"] },
  email: { value: "bettercargologistics@gmail.com" },
  whatsapp_number: { value: "" },
  social_links: {
    value: {
      instagram: "https://www.instagram.com/bettercargo",
      facebook: "https://www.facebook.com/share/19kShnJLtp/?mibextid=wwXIfr",
    },
  },
}
const waNumber = (s) =>
  String(s?.whatsapp_number?.value || "").replace(/\D/g, "") ||
  String(s?.phones?.value?.[0] || "")
    .replace(/^0/, "234")
    .replace(/\D/g, "")
const waLink = (s, text) => {
  const n = waNumber(s)
  if (!n) return null
  const q = text ? `?text=${encodeURIComponent(text)}` : ""
  return `https://wa.me/${n}${q}`
}
const SOCIALS = [
  ["instagram", "Instagram", Instagram],
  ["facebook", "Facebook", Facebook],
  ["tiktok", "TikTok", CameraOff],
  ["linkedin", "LinkedIn", Linkedin],
  ["twitter", "X (Twitter)", Twitter],
  ["youtube", "YouTube", Youtube],
]
function SocialLinks({ settings, className = "social-row" }) {
  const links = settings?.social_links?.value || {}
  const items = SOCIALS.filter(([key]) => links[key])
  if (!items.length) return null
  return (
    <div className={className}>
      {items.map(([key, label, Icon]) => (
        <a
          key={key}
          href={links[key]}
          target="_blank"
          rel="noreferrer"
          aria-label={`Better Cargo on ${label}`}
        >
          <Icon size={18} />
        </a>
      ))}
    </div>
  )
}
function Img({ src, slug, alt, className, ...rest }) {
  const [err, setErr] = useState(false)
  const fallback = images[slug]
  const url = err ? fallback : src || fallback
  if (!url || err === "hide") {
    return (
      <div className={`img-fallback ${className || ""}`} role="img" aria-label={alt}>
        <Truck size={40} />
      </div>
    )
  }
  return (
    <img
      src={url}
      alt={alt}
      className={className}
      onError={() => setErr(url === fallback ? "hide" : true)}
      {...rest}
    />
  )
}
function useSite() {
  const [services, setServices] = useState(defaults)
  const [settings, setSettings] = useState(defaultSettings)
  const [faqs, setFaqs] = useState([])
  const [homePage, setHomePage] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function loadSiteData() {
      const results = await Promise.allSettled([
        pub.services(),
        pub.settings(),
        pub.faqs(),
        pub.page("home"),
      ])

      if (cancelled) return

      if (results[0].status === "fulfilled") {
        setServices(results[0].value)
      }

      if (results[1].status === "fulfilled") {
        setSettings(results[1].value)
      }

      if (results[2].status === "fulfilled") {
        setFaqs(results[2].value)
      }

      if (results[3].status === "fulfilled") {
        setHomePage(results[3].value)
      }
    }

    loadSiteData()

    return () => {
      cancelled = true
    }
  }, [])

  return {
    services,
    settings: { ...defaultSettings, ...settings },
    faqs,
    homePage,
  }
}
function Brand({ light = false }) {
  return (
    <Link to="/" className={`brand ${light ? "brand-light" : ""}`}>
      <img className="brand-logo" src="/better-cargo-logo.jpeg" alt="Better Cargo logo" />
      <span>
        <b>
          BETTER <i>CARGO</i>
        </b>
        <small>LOGISTICS</small>
      </span>
    </Link>
  )
}
function Button({ to, secondary = false, children, ...props }) {
  return (
    <Link className={`btn ${secondary ? "btn-secondary" : "btn-primary"}`} to={to} {...props}>
      {children}
    </Link>
  )
}
function Heading({ eyebrow, title, desc, center = false }) {
  return (
    <div className={`heading ${center ? "center" : ""}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {desc && <p>{desc}</p>}
    </div>
  )
}
function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <div className="wrap head-inner">
        <Brand />
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
        <nav className={`nav ${open ? "open" : ""}`}>
          {[
            ["Home", "/"],
            ["About", "/about"],
            ["Services", "/services"],
            ["FAQs", "/faqs"],
            ["Contact", "/contact"],
          ].map(([label, path]) => (
            <NavLink key={path} to={path} end={path === "/"} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
          <Button to="/contact">
            Talk to our team <ArrowRight size={16} />
          </Button>
        </nav>
      </div>
    </header>
  )
}
function Footer({ settings }) {
  const phones = settings.phones?.value || defaultSettings.phones.value,
    email = settings.email?.value || defaultSettings.email.value,
    address = settings.address?.value || defaultSettings.address.value
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Brand light />
          <p>
            Practical logistics solutions backed by experienced professionals and a commitment to
            dependable service.
          </p>
          <SocialLinks settings={settings} />
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/about">About us</Link>
          <Link to="/services">Our services</Link>
          <Link to="/faqs">FAQs</Link>
          <Link to="/privacy">Privacy notice</Link>
<Link to="/admin">Admin login</Link>
        </div>
        <div>
          <h4>Services</h4>
          {defaults.map((s) => (
            <Link key={s.slug} to={`/services/${s.slug}`}>
              {s.title}
            </Link>
          ))}
        </div>
        <div>
          <h4>Contact</h4>
          <p>
            <MapPin size={16} />
            {address}
          </p>
          {phones.map((p) => (
            <a key={p} href={`tel:${p}`}>
              <Phone size={16} />
              {p}
            </a>
          ))}
          <a href={`mailto:${email}`}>
            <Mail size={16} />
            {email}
          </a>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} Better Cargo & Logistics. All rights reserved.</span>
        <span>Built around experience. Focused on better logistics.</span>
      </div>
    </footer>
  )
}
function Layout({ children }) {
  const { settings } = useSite()
  return (
    <>
      <Header />
      {children}
      <Footer settings={settings} />
      {waLink(settings, "Hello Better Cargo, I need a delivery/quote.") && (
        <a
          className="whatsapp"
          href={waLink(settings, "Hello Better Cargo, I need a delivery/quote.")}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle />
        </a>
      )}
    </>
  )
}
function Card({ service, index = 0 }) {
  const icons = [Truck, Boxes, Ship, Package, Warehouse],
    Icon = icons[index % icons.length]
  return (
    <article className="service-card">
      <Link to={`/services/${service.slug}`} className="service-image">
        <Img src={service.image_url} slug={service.slug} alt={service.title} loading="lazy" />
        <span>
          <Icon />
        </span>
      </Link>
      <div className="service-card-body">
        <small>0{index + 1} / LOGISTICS SERVICE</small>
        <h3>
          <Link to={`/services/${service.slug}`}>{service.title}</Link>
        </h3>
        <p>{service.summary}</p>
        <Link className="text-link" to={`/services/${service.slug}`}>
          Explore service <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  )
}
function Hero({ eyebrow, title, desc }) {
  return (
    <section className="page-hero">
      <div className="wrap">
        <span className="eyebrow light">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
    </section>
  )
}
function CTA() {
  return (
    <section className="cta">
      <div className="wrap cta-inner">
        <div>
          <span className="eyebrow light">LET'S MOVE FORWARD</span>
          <h2>
            Have a cargo requirement?
            <br />
            <em>Let's talk logistics.</em>
          </h2>
          <p>Tell us what you need to move, where it needs to go and how we can help.</p>
        </div>
        <Button to="/contact" secondary>
          Contact Better Cargo <ArrowRight size={18} />
        </Button>
      </div>
    </section>
  )
}
function Value({ icon: Icon, title, text }) {
  return (
    <article className="value">
      <span>
        <Icon />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}
function Home() {
  const { services, settings, faqs, homePage } = useSite()

  const sections = Object.fromEntries(
    (homePage?.sections || []).map((section) => [section.section_key, section])
  )

  const hero = sections.hero
  const experience = sections.experience
  const servicesSection = sections.services
  const about = sections.about
  const coverage = sections.coverage

  const headline = hero
    ? hero.heading
    : settings.hero_headline?.value || "Your Cargo. Our Commitment. Better Logistics."

  const subtitle = hero
    ? hero.body
    : settings.hero_subtitle?.value ||
      "From local delivery to international shipping, we provide practical logistics solutions backed by experienced professionals and a commitment to reliable service."

  const questions = faqs.length
    ? faqs.slice(0, 3)
    : [
        {
          question: "What services do you provide?",
          answer:
            "Local delivery, interstate haulage, international shipping, freight forwarding and warehousing.",
        },
        {
          question: "Where are you located?",
          answer: defaultSettings.address.value,
        },
        {
          question: "How can I contact the team?",
          answer: "Use our contact form, email or telephone links.",
        },
      ]
  return (
    <Layout>
      <main>
        <section className="hero">
          <div className="hero-bg" />
          <div className="hero-overlay" />
          <div className="wrap hero-content">
            <span className="eyebrow light">
              <b className="dot" /> LOGISTICS BUILT AROUND YOUR NEEDS
            </span>
            <h1>{headline}</h1>
            {subtitle && <p>{subtitle}</p>}
            <div className="actions">
              <Button to="/services">
                Explore our services <ArrowRight size={18} />
              </Button>
              <Button to="/contact" secondary>
                Talk to our team
              </Button>
            </div>
            <div className="proof">
              <span>
                <ShieldCheck /> Experienced professionals
              </span>
              <span>
                <Globe2 /> Nigeria & international
              </span>
            </div>
          </div>
          <span className="hero-label">BETTER CARGO / LOGISTICS & FREIGHT FORWARDING</span>
        </section>

        {experience?.is_visible !== false && (
          <section className="trust">
            <div className="wrap trust-grid">
              <div>
                <strong>~30</strong>
                <span>{experience?.body && <p>{experience.body}</p>}</span>
              </div>
              <div>
                <i />
                Professional logistics support
              </div>
              <div>
                <i />
                Customer-focused solutions
              </div>
              <div>
                <i />
                Local and international services
              </div>
            </div>
          </section>
        )}

        {servicesSection?.is_visible !== false && (
          <section className="section">
            <div className="wrap">
              <div className="section-top">
                <Heading
                  eyebrow="WHAT WE DO"
                  title={
                    <>
                      {servicesSection
                        ? servicesSection.heading
                        : "Logistics solutions that move you forward."}
                    </>
                  }
                  desc={
                    servicesSection
                      ? servicesSection.body || ""
                      : "From local cargo movement to international shipping, our team helps you navigate the practical details of logistics."
                  }
                />
                <Button to="/services" secondary>
                  All services <ArrowRight size={16} />
                </Button>
              </div>

              <div className="service-grid">
                {services.map((s, i) => (
                  <Card key={s.slug} service={s} index={i} />
                ))}
              </div>
            </div>
          </section>
        )}

        {about?.is_visible !== false && (
          <section className="about-band">
            <div className="about-bg" />
            <div className="wrap about-grid">
              <div>
                <span className="eyebrow light">ABOUT BETTER CARGO</span>

                <h2>
                  {about ? (
                    about.heading
                  ) : (
                    <>
                      Experience behind us.
                      <br />
                      <em>Better logistics ahead.</em>
                    </>
                  )}
                </h2>

                {about?.body && <p>{about.body}</p>}

                <Button to="/about">
                  Get to know us <ArrowRight size={17} />
                </Button>
              </div>

              <div className="experience-card">
                <strong>~30</strong>
                <span>years of combined leadership and team experience</span>
                <hr />
                <b>
                  Built on experience.
                  <br />
                  Focused on service.
                </b>
              </div>
            </div>
          </section>
        )}
        <section className="section values-section">
          <div className="wrap">
            <Heading
              center
              eyebrow="THE BETTER CARGO DIFFERENCE"
              title={
                <>
                  A logistics partner that <em>understands the details.</em>
                </>
              }
              desc="Our approach is built around professional knowledge, clear communication and understanding each client's needs."
            />
            <div className="values-grid">
              <Value
                icon={Users}
                title="Experienced people"
                text="Practical industry knowledge across key logistics disciplines."
              />
              <Value
                icon={CheckCircle2}
                title="Tailored solutions"
                text="We discuss cargo, route and requirements before next steps."
              />
              <Value
                icon={ShieldCheck}
                title="Professional service"
                text="We value transparency, responsible coordination and communication."
              />
              <Value
                icon={Globe2}
                title="Connected logistics"
                text="Support for local, interstate and international logistics needs."
              />
            </div>
          </div>
        </section>

        {coverage?.is_visible !== false && (
          <section className="coverage">
            <div className="wrap coverage-grid">
              <div>
                <span className="eyebrow light">LOCAL KNOWLEDGE. WIDER CONNECTIONS.</span>

                <h2>
                  {coverage ? (
                    coverage.heading
                  ) : (
                    <>
                      Moving cargo across <em>Nigeria and beyond.</em>
                    </>
                  )}
                </h2>

                {coverage?.body && <p>{coverage.body}</p>}
                <div className="coverage-tags">
                  {[
                    "Lagos",
                    "Abuja",
                    "Port Harcourt",
                    "Kano",
                    "Ibadan",
                    "Enugu",
                    "Benin City",
                    "All 36 states",
                  ].map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>

                <Button to="/contact">
                  Discuss your needs <ArrowRight size={17} />
                </Button>
              </div>

              <div className="globe-art">
                <div className="ring r1" />
                <div className="ring r2" />
                <div className="globe-center">
                  <Globe2 size={48} />
                  <b>BETTER CARGO</b>
                </div>
                <span className="tag tag-a">LOCAL DELIVERY</span>
                <span className="tag tag-b">INTERSTATE</span>
                <span className="tag tag-c">INTERNATIONAL</span>
              </div>
            </div>
          </section>
        )}
        <section className="section faq-preview">
          <div className="wrap faq-grid">
            <div>
              <Heading
                eyebrow="NEED TO KNOW MORE?"
                title={
                  <>
                    Questions, <em>answered.</em>
                  </>
                }
                desc="Helpful information about Better Cargo and the services we provide."
              />
              <Button to="/faqs" secondary>
                View all FAQs <ArrowRight size={16} />
              </Button>
            </div>
            <div className="faq-list">
              {questions.map((f) => (
                <details className="faq" key={f.id || f.question}>
                  <summary>
                    {f.question}
                    <span>+</span>
                  </summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="section steps-section">
          <div className="wrap">
            <Heading
              center
              eyebrow="HOW IT WORKS"
              title={
                <>
                  Get a quote in <em>three simple steps.</em>
                </>
              }
              desc="No guesswork — tell us what you're moving and we'll come back with a clear plan."
            />
            <div className="steps-grid">
              <div className="step-card">
                <span>1</span>
                <ClipboardList size={22} />
                <h3>Tell us the details</h3>
                <p>Cargo type, weight, origin and destination via the quote form or WhatsApp.</p>
              </div>
              <div className="step-card">
                <span>2</span>
                <MessagesSquare size={22} />
                <h3>We confirm your quote</h3>
                <p>
                  Our team reviews your route and cargo, then confirms price, timing and next steps.
                </p>
              </div>
              <div className="step-card">
                <span>3</span>
                <Truck size={22} />
                <h3>We move it, carefully</h3>
                <p>Pickup, haulage/freight handling and delivery — with updates along the way.</p>
              </div>
            </div>
          </div>
        </section>
        <section className="section testimonials-section">
          <div className="wrap">
            <Heading
              center
              eyebrow="CLIENT WORDS"
              title={
                <>
                  Why customers <em>choose Better Cargo.</em>
                </>
              }
            />
            <div className="testimonials-grid">
              {[
                [
                  "Reliable and communication was clear at every step. Our goods arrived on schedule and in good condition.",
                  "Business customer — Interstate haulage",
                ],
                [
                  "They handled our international shipment paperwork and kept us updated throughout. Highly professional.",
                  "Importer — International shipping",
                ],
                [
                  "From pickup in Lagos to delivery in Abuja, everything was straightforward. I'd use them again.",
                  "Relocation customer — Local delivery",
                ],
              ].map(([quote, who]) => (
                <figure className="testimonial-card" key={who}>
                  <div className="stars">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={15} fill="currentColor" />
                    ))}
                  </div>
                  <blockquote>{quote}</blockquote>
                  <figcaption>{who}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
        <CTA />
      </main>
    </Layout>
  )
}

function About() {
  const [aboutPage, setAboutPage] = useState(null)

  useEffect(() => {
    let cancelled = false

    pub
      .page("about")
      .then((data) => {
        if (!cancelled) setAboutPage(data)
      })
      .catch(() => {
        if (!cancelled) setAboutPage(null)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const intro = aboutPage?.sections?.find((section) => section.section_key === "intro")

  return (
    <Layout>
      {intro?.is_visible !== false && (
        <Hero
          eyebrow="ABOUT US"
          title={
            intro ? (
              intro.heading
            ) : (
              <>
                Built on experience.
                <br />
                <em>Focused on better logistics.</em>
              </>
            )
          }
          desc={
            intro
              ? intro.body
              : "A newly established logistics company backed by seasoned professionals and a customer-focused approach."
          }
        />
      )}

      <section className="section">
        <div className="wrap prose-grid">
          <div>
            <span className="eyebrow">OUR STORY</span>
            <h2>Professional knowledge. Practical solutions.</h2>
          </div>

          <div className="prose">
            <p>
              Better Cargo & Logistics brings together experienced professionals across logistics,
              freight forwarding, customs clearing, haulage, warehousing, and import and export
              documentation.
            </p>

            <p>
              We understand the complexities of international trade and the importance of
              reliability, transparency and efficiency at every stage of the logistics process.
            </p>

            <p>
              Our commitment is to build lasting partnerships, simplify complex logistics processes
              and deliver value through professional service.
            </p>
          </div>
        </div>
      </section>

      <section className="section values-section">
        <div className="wrap values-grid">
          <Value
            icon={Users}
            title="Experienced team"
            text="Industry knowledge across logistics disciplines."
          />
          <Value
            icon={CheckCircle2}
            title="Tailored approach"
            text="Solutions shaped around client requirements."
          />
          <Value
            icon={ShieldCheck}
            title="Lasting partnerships"
            text="Professional service and clear communication."
          />
        </div>
      </section>

      <CTA />
    </Layout>
  )
}
function Services() {
  const { services } = useSite()
  return (
    <Layout>
      <Hero
        eyebrow="OUR SERVICES"
        title={
          <>
            Logistics solutions for <em>your business.</em>
          </>
        }
        desc="Explore our services and discuss the practical requirements of moving your cargo."
      />
      <section className="section">
        <div className="wrap service-grid">
          {services.map((s, i) => (
            <Card key={s.slug} service={s} index={i} />
          ))}
        </div>
      </section>
      <CTA />
    </Layout>
  )
}
function ServiceDetail() {
  const { slug } = useParams()
  const { services } = useSite()
  const [remote, setRemote] = useState(null)
  useEffect(() => {
    let cancelled = false

    async function loadService() {
      try {
        const result = await pub.service(slug)

        if (!cancelled) {
          setRemote(result)
        }
      } catch {
        if (!cancelled) {
          setRemote(null)
        }
      }
    }

    setRemote(null)
    loadService()

    return () => {
      cancelled = true
    }
  }, [slug])
  const service = remote || services.find((s) => s.slug === slug)
  if (!service)
    return (
      <Layout>
        <Hero eyebrow="SERVICE" title="Service not found" desc="We could not find that service." />
        <div className="wrap section">
          <Button to="/services">Back to services</Button>
        </div>
      </Layout>
    )
  return (
    <Layout>
      <Hero
        eyebrow="OUR SERVICES"
        title={
          <>
            {service.title} <em>with care.</em>
          </>
        }
        desc={service.summary}
      />
      <section className="section">
        <div className="wrap detail-grid">
          <Img src={service.image_url} slug={slug} alt={service.title} />
          <div className="prose">
            <span className="eyebrow">HOW WE CAN HELP</span>
            <h2>{service.title}, handled professionally.</h2>
            <p>{service.description}</p>
            <p>
              Every logistics requirement is different. Contact our team with your cargo details,
              route and requirements so we can discuss the next steps.
            </p>
            <Button to="/contact">
              Discuss this service <ArrowRight size={17} />
            </Button>
          </div>
        </div>
      </section>
      <CTA />
    </Layout>
  )
}
function FAQs() {
  const { faqs } = useSite()
  const items = faqs.length
    ? faqs
    : [
        {
          question: "What services do you provide?",
          answer:
            "Local delivery, interstate haulage, international shipping, freight forwarding and warehousing.",
        },
        { question: "Where is your office?", answer: defaultSettings.address.value },
        {
          question: "How can I contact your team?",
          answer: "Use the contact form, email or telephone links.",
        },
      ]
  return (
    <Layout>
      <Hero
        eyebrow="FAQS"
        title={
          <>
            Good questions.
            <br />
            <em>Clear answers.</em>
          </>
        }
        desc="Helpful information about our company and services."
      />
      <section className="section">
        <div className="wrap narrow faq-list">
          {items.map((f) => (
            <details className="faq" key={f.id || f.question}>
              <summary>
                {f.question}
                <span>+</span>
              </summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </section>
      <CTA />
    </Layout>
  )
}
function Contact() {
  const { settings, services } = useSite()
  const blank = {
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    service_type: "",
    origin: "",
    destination: "",
    cargo_type: "",
    weight: "",
    dimensions: "",
    preferred_date: "",
  }
  const [form, setForm] = useState(blank),
    [msg, setMsg] = useState({ error: "", success: "", loading: false })
  const phones = settings.phones?.value || defaultSettings.phones.value,
    email = settings.email?.value || defaultSettings.email.value,
    address = settings.address?.value || defaultSettings.address.value
  async function submit(e) {
    e.preventDefault()
    setMsg({ error: "", success: "", loading: true })
    try {
      const payload = { ...form, subject: form.subject || "Quote request" }
      const r = await pub.enquiry(payload)
      setMsg({ error: "", success: r.message, loading: false })
      setForm(blank)
    } catch (err) {
      setMsg({
        error: err.message + " Make sure the backend is running.",
        success: "",
        loading: false,
      })
    }
  }
  return (
    <Layout>
      <Hero
        eyebrow="CONTACT US"
        title={
          <>
            Let's talk <em>logistics.</em>
          </>
        }
        desc="Tell us what you need and our team will help you explore the next steps."
      />
      <section className="section">
        <div className="wrap contact-grid">
          <div>
            <span className="eyebrow">GET IN TOUCH</span>
            <h2>Let's start a conversation.</h2>
            <p className="muted">
              Contact Better Cargo through the channel that works best for you.
            </p>
            <div className="contact-method">
              <span>
                <Phone />
              </span>
              <div>
                <b>Call us</b>
                {phones.map((p) => (
                  <a key={p} href={`tel:${p}`}>
                    {p}
                  </a>
                ))}
              </div>
            </div>
            <div className="contact-method">
              <span>
                <Mail />
              </span>
              <div>
                <b>Email</b>
                <a href={`mailto:${email}`}>{email}</a>
              </div>
            </div>
            <div className="contact-method">
              <span>
                <MapPin />
              </span>
              <div>
                <b>Office address</b>
                <p>{address}</p>
              </div>
            </div>
            {waLink(settings, "Hello Better Cargo, I need a delivery/quote.") && (
              <div className="contact-method">
                <span>
                  <MessageCircle />
                </span>
                <div>
                  <b>WhatsApp</b>
                  <a
                    href={waLink(settings, "Hello Better Cargo, I need a delivery/quote.")}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Message our team
                  </a>
                </div>
              </div>
            )}
            <div className="contact-method">
              <span>
                <Instagram />
              </span>
              <div>
                <b>Follow us</b>
                <SocialLinks settings={settings} className="social-row social-row-left" />
              </div>
            </div>
          </div>
          <form className="contact-form" onSubmit={submit}>
            <span className="eyebrow">SEND AN ENQUIRY</span>
            <h2>How can we help?</h2>
            {msg.error && <div className="alert error">{msg.error}</div>}
            {msg.success && <div className="alert">{msg.success}</div>}
            <div className="form-row">
              <label>
                Full name *
                <input
                  required
                  minLength="2"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                Email address *
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
            </div>
            <label>
              Phone number
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label>
              Subject *
              <input
                required
                minLength="2"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </label>
            <span className="form-subhead">Delivery / quote details</span>
            <div className="form-row">
              <label>
                Service needed
                <select
                  value={form.service_type}
                  onChange={(e) => setForm({ ...form, service_type: e.target.value })}
                >
                  <option value="">Select a service…</option>
                  {services.map((s) => (
                    <option key={s.slug} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Cargo type
                <input
                  placeholder="e.g. Household items, vehicle, documents"
                  value={form.cargo_type}
                  onChange={(e) => setForm({ ...form, cargo_type: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                From (origin)
                <input
                  placeholder="e.g. Lagos — Apapa"
                  value={form.origin}
                  onChange={(e) => setForm({ ...form, origin: e.target.value })}
                />
              </label>
              <label>
                To (destination)
                <input
                  placeholder="e.g. Abuja — Wuse"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Approx. weight
                <input
                  placeholder="e.g. 250 kg"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                />
              </label>
              <label>
                Dimensions (optional)
                <input
                  placeholder="L × W × H"
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                />
              </label>
            </div>
            <label>
              Preferred delivery date
              <input
                type="date"
                value={form.preferred_date}
                onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
              />
            </label>
            <label>
              Message *
              <textarea
                required
                minLength="10"
                rows="5"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </label>
            <button className="btn btn-primary" disabled={msg.loading}>
              {msg.loading ? "Sending..." : "Send enquiry"} <ArrowRight size={17} />
            </button>
            <small>Do not include passwords or payment details in this form.</small>
          </form>
        </div>
      </section>
      <CTA />
    </Layout>
  )
}
function Privacy() {
  return (
    <Layout>
      <Hero
        eyebrow="PRIVACY"
        title={
          <>
            Your information.
            <br />
            <em>Handled responsibly.</em>
          </>
        }
        desc="A starter privacy notice for the Better Cargo website."
      />
      <section className="section">
        <div className="wrap narrow prose">
          <h2>Information submitted through this website</h2>
          <p>
            When you submit an enquiry, we collect the details you provide, such as your name, email
            address, telephone number, subject and message. We use these details to review and
            respond to your enquiry.
          </p>
          <h2>How information is managed</h2>
          <p>
            Enquiries are stored in the website's administrative system and should be accessed only
            by authorized staff. We do not ask you to provide passwords or payment card details
            through the contact form.
          </p>
          <h2>Questions</h2>
          <p>
            For privacy questions, contact bettercargologistics@gmail.com. This notice must be
            reviewed and expanded to reflect the company's actual data handling practices before
            launch.
          </p>
        </div>
      </section>
    </Layout>
  )
}
function NotFound() {
  return (
    <Layout>
      <section className="section">
        <div className="wrap">
          <span className="eyebrow">404 / PAGE NOT FOUND</span>
          <h1>Looks like this route took a wrong turn.</h1>
          <p>The page may have moved or may not exist.</p>
          <Button to="/">
            Back to homepage <ArrowRight />
          </Button>
        </div>
      </section>
    </Layout>
  )
}

export default function App() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }, [location.pathname])

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/services" element={<Services />} />
      <Route path="/services/:slug" element={<ServiceDetail />} />
      <Route path="/faqs" element={<FAQs />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/admin/*" element={<Admin />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
