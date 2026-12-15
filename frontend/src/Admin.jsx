import { useEffect, useState } from "react"
import { Routes, Route, Navigate, Link, NavLink, useNavigate } from "react-router-dom"
import {
  LayoutDashboard,
  FileText,
  Package,
  HelpCircle,
  Settings,
  Mail,
  Clock3,
  LogOut,
  ExternalLink,
  Save,
  Pencil,
  Trash2,
  LoaderCircle,
  ArrowRight,
} from "lucide-react"
import { adm } from "./api"
import { default as React } from "react"

function Notice({ error, children }) {
  return <div className={"alert " + (error ? "error" : "")}>{children}</div>
}
function Loading() {
  return (
    <div className="loading">
      <LoaderCircle className="spin" /> Loading...
    </div>
  )
}
function Btn({ children, ...props }) {
  return (
    <button className="btn btn-primary" {...props}>
      {children}
    </button>
  )
}
function Title({ title, desc }) {
  return (
    <div className="admin-title">
      <span className="eyebrow">BETTER CARGO / ADMIN</span>
      <h1>{title}</h1>
      <p>{desc}</p>
    </div>
  )
}
function Login({ onLogin }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const r = await adm.login({ email, password })
      onLogin(r.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <Link to="/" className="brand">
          <img className="brand-logo" src="/better-cargo-logo.jpeg" alt="Better Cargo logo" />
          <span>
            <b>
              BETTER <i>CARGO</i>
            </b>
            <small>ADMINISTRATION</small>
          </span>
        </Link>
        <span className="eyebrow">SECURE ADMINISTRATION</span>
        <h1>Welcome back.</h1>
        <p>Sign in to manage the Better Cargo website.</p>
        {error && <Notice error>{error}</Notice>}
        <label>
          Email address
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <Btn disabled={loading}>
          {loading ? "Signing in..." : "Sign in"} <ArrowRight size={17} />
        </Btn>
        <Link to="/">← Back to public website</Link>
      </form>
    </div>
  )
}
function Shell({ user, logout, children }) {
  const nav = [
    ["/admin", "Overview", LayoutDashboard, true],
    ["/admin/pages", "Pages", FileText],
    ["/admin/services", "Services", Package],
    ["/admin/faqs", "FAQs", HelpCircle],
    ["/admin/enquiries", "Enquiries", Mail],
    ["/admin/settings", "Website settings", Settings],
    ...(user.role === "admin"
      ? [
          ["/admin/users", "Administrators", Package],
          ["/admin/activity", "Activity log", Clock3],
        ]
      : []),
  ]
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="brand brand-light">
          <img className="brand-logo" src="/better-cargo-logo.jpeg" alt="Better Cargo logo" />
          <span>
            <b>
              BETTER <i>CARGO</i>
            </b>
            <small>CONTENT MANAGEMENT</small>
          </span>
        </Link>
        <nav>
          {nav.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={!!end}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-side-bottom">
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={16} /> View website
          </a>
          <button onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-top">
          <div>
            <span className="eyebrow">WEBSITE MANAGEMENT</span>
            <b>Better Cargo administration</b>
          </div>
          <span className="admin-avatar">{user.name?.[0] || "A"}</span>
        </header>
        <div className="admin-content">{children}</div>
      </main>
    </div>
  )
}
function Dashboard() {
  const [data, setData] = useState(null),
    [error, setError] = useState("")
  useEffect(() => {
    adm
      .dashboard()
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])
  if (error) return <Notice error>{error}</Notice>
  if (!data) return <Loading />
  const cards = [
    ["Published services", data.published_services],
    ["Website pages", data.pages],
    ["New enquiries", data.new_enquiries],
    ["Media assets", data.media_assets],
  ]
  return (
    <>
      <Title title="Dashboard overview" desc="Manage your public website from one place." />
      <div className="stat-grid">
        {cards.map(([name, value]) => (
          <div className="stat-card" key={name}>
            <span>{name}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="admin-panel">
        <h2>Recent enquiries</h2>
        {data.recent_enquiries.length === 0 ? (
          <p>No enquiries yet. Messages from the contact form will appear here.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_enquiries.map((e) => (
                  <tr key={e.id}>
                    <td>
                      {e.name}
                      <small>{e.email}</small>
                    </td>
                    <td>{e.subject}</td>
                    <td>{e.status}</td>
                    <td>{new Date(e.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="admin-panel">
        <h2>Quick actions</h2>
        <div className="quick-grid">
          <Link to="/admin/pages">
            Edit homepage copy <ArrowRight />
          </Link>
          <Link to="/admin/services">
            Manage services <ArrowRight />
          </Link>
          <Link to="/admin/settings">
            Update contact details <ArrowRight />
          </Link>
        </div>
      </div>
    </>
  )
}
function Services() {
  const blank = {
    title: "",
    slug: "",
    summary: "",
    description: "",
    image_url: "",
    sort_order: 1,
    status: "published",
  }
  const [items, setItems] = useState(null),
    [form, setForm] = useState(blank),
    [edit, setEdit] = useState(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("")
  async function load() {
    try {
      setItems(await adm.services())
    } catch (e) {
      setError(e.message)
    }
  }
  useEffect(() => {
    load()
  }, [])
  function title(v) {
    setForm((x) => ({
      ...x,
      title: v,
      slug: edit
        ? x.slug
        : v
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
    }))
  }
  async function submit(e) {
    e.preventDefault()
    try {
      if (edit) await adm.editService(edit, form)
      else await adm.addService(form)
      setNotice("Service saved.")
      setEdit(null)
      setForm(blank)
      setError("")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }
  async function remove(s) {
    if (!confirm("Delete " + s.title + "?")) return
    try {
      await adm.deleteService(s.id)
      await load()
    } catch (e) {
      setError(e.message)
    }
  }
  if (!items) return <Loading />
  return (
    <>
      <Title title="Services" desc="Create, update and publish Better Cargo service pages." />
      <div className="admin-panel">
        <h2>{edit ? "Edit service" : "Add a service"}</h2>
        {error && <Notice error>{error}</Notice>}
        {notice && <Notice>{notice}</Notice>}
        <form className="admin-form" onSubmit={submit}>
          <div className="form-row">
            <label>
              Title
              <input required value={form.title} onChange={(e) => title(e.target.value)} />
            </label>
            <label>
              Slug
              <input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </label>
          </div>
          <label>
            Summary
            <textarea
              required
              rows="2"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </label>
          <label>
            Description
            <textarea
              required
              rows="4"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <label>
            Image URL
            <input
              value={form.image_url || ""}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            />
          </label>
          <div className="form-row">
            <label>
              Display order
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              />
            </label>
            <label>
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
          </div>
          <button className="btn btn-primary">
            <Save size={16} />
            {edit ? "Save changes" : "Create service"}
          </button>
          {edit && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEdit(null)
                setForm(blank)
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>
      <div className="admin-panel">
        <h2>All services ({items.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td>
                    <b>{s.title}</b>
                    <small>{s.summary}</small>
                  </td>
                  <td>{s.slug}</td>
                  <td>{s.status}</td>
                  <td>
                    <button
                      className="icon-btn"
                      onClick={() => {
                        setEdit(s.id)
                        setForm({ ...s })
                        window.scrollTo(0, 0)
                      }}
                    >
                      <Pencil size={15} />
                    </button>{" "}
                    <button className="icon-btn danger" onClick={() => remove(s)}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
function Pages() {
  const [pages, setPages] = useState(null),
    [selected, setSelected] = useState(null),
    [draft, setDraft] = useState({}),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("")
  async function load() {
    try {
      const p = await adm.pages()
      setPages(p)
      if (p.length && !selected) {
        setSelected(p[0].id)
        setDraft(Object.fromEntries(p[0].sections.map((s) => [s.id, { ...s }])))
      }
    } catch (e) {
      setError(e.message)
    }
  }
  useEffect(() => {
    load()
  }, [])
  function choose(id) {
    const p = pages.find((x) => x.id === Number(id))
    setSelected(p.id)
    setDraft(Object.fromEntries(p.sections.map((s) => [s.id, { ...s }])))
  }
  function change(id, k, v) {
    setDraft((old) => ({ ...old, [id]: { ...old[id], [k]: v } }))
  }
  async function save(s) {
    try {
      await adm.section(s.id, s)
      setNotice("Section saved. Refresh the public website to view the change.")
      setError("")
    } catch (e) {
      setError(e.message)
    }
  }
  if (!pages) return <Loading />
  const page = pages.find((p) => p.id === selected)
  return (
    <>
      <Title
        title="Page content"
        desc="Edit headings, copy and visibility for the available page sections."
      />
      <div className="admin-panel">
        <label>
          Select page
          <select value={selected || ""} onChange={(e) => choose(e.target.value)}>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} (/{p.slug})
              </option>
            ))}
          </select>
        </label>
        {error && <Notice error>{error}</Notice>}
        {notice && <Notice>{notice}</Notice>}
        {page?.sections.map((s) => {
          const d = draft[s.id] || s
          return (
            <div className="editor-section" key={s.id}>
              <h3>{s.section_key}</h3>
              <label>
                Heading
                <input
                  value={d.heading || ""}
                  onChange={(e) => change(s.id, "heading", e.target.value)}
                />
              </label>
              <label>
                Body
                <textarea
                  rows="4"
                  value={d.body || ""}
                  onChange={(e) => change(s.id, "body", e.target.value)}
                />
              </label>
              <label className="inline-check">
                <input
                  type="checkbox"
                  checked={!!d.is_visible}
                  onChange={(e) => change(s.id, "is_visible", e.target.checked)}
                />{" "}
                Show section
              </label>
              <button className="btn btn-primary" onClick={() => save(d)}>
                <Save size={16} /> Save section
              </button>
            </div>
          )
        })}
      </div>
    </>
  )
}
function FAQs() {
  const [items, setItems] = useState(null),
    [form, setForm] = useState({ question: "", answer: "", sort_order: 1, is_published: true }),
    [edit, setEdit] = useState(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("")
  async function load() {
    try {
      setItems(await adm.faqs())
    } catch (e) {
      setError(e.message)
    }
  }
  useEffect(() => {
    load()
  }, [])
  async function submit(e) {
    e.preventDefault()
    try {
      if (edit) await adm.editFaq(edit, form)
      else await adm.addFaq(form)
      setNotice("FAQ saved.")
      setEdit(null)
      setForm({ question: "", answer: "", sort_order: 1, is_published: true })
      await load()
    } catch (e) {
      setError(e.message)
    }
  }
  async function remove(f) {
    if (confirm("Delete this FAQ?")) {
      try {
        await adm.deleteFaq(f.id)
        await load()
      } catch (e) {
        setError(e.message)
      }
    }
  }
  if (!items) return <Loading />
  return (
    <>
      <Title title="FAQs" desc="Update the common questions shown on the public website." />
      <div className="admin-panel">
        <h2>{edit ? "Edit question" : "Add a question"}</h2>
        {error && <Notice error>{error}</Notice>}
        {notice && <Notice>{notice}</Notice>}
        <form className="admin-form" onSubmit={submit}>
          <label>
            Question
            <input
              required
              minLength="5"
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
            />
          </label>
          <label>
            Answer
            <textarea
              required
              rows="3"
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
            />
          </label>
          <label className="inline-check">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
            />{" "}
            Published
          </label>
          <button className="btn btn-primary">
            <Save size={16} />
            {edit ? "Save FAQ" : "Add FAQ"}
          </button>
        </form>
      </div>
      <div className="admin-panel">
        <h2>Questions ({items.length})</h2>
        {items.map((f) => (
          <div className="faq-admin" key={f.id}>
            <div>
              <b>{f.question}</b>
              <p>{f.answer}</p>
              <small>{f.is_published ? "Published" : "Hidden"}</small>
            </div>
            <button
              className="icon-btn"
              onClick={() => {
                setEdit(f.id)
                setForm({ ...f })
              }}
            >
              <Pencil size={15} />
            </button>
            <button className="icon-btn danger" onClick={() => remove(f)}>
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
function SettingsPage() {
  const [v, setV] = useState(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("")
  useEffect(() => {
    adm
      .settings()
      .then((raw) => {
        const out = {}
        for (const [k, x] of Object.entries(raw)) out[k] = x?.value ?? x
        out.phones = Array.isArray(out.phones) ? out.phones.join(", ") : out.phones || ""
        const social =
          out.social_links && typeof out.social_links === "object" ? out.social_links : {}
        out.social_instagram = social.instagram || ""
        out.social_facebook = social.facebook || ""
        out.social_tiktok = social.tiktok || ""
        out.social_linkedin = social.linkedin || ""
        out.social_twitter = social.twitter || ""
        out.social_youtube = social.youtube || ""
        setV(out)
      })
      .catch((e) => setError(e.message))
  }, [])
  function change(k, x) {
    setV((old) => ({ ...old, [k]: x }))
  }
  async function submit(e) {
    e.preventDefault()
    try {
      const {
        social_instagram,
        social_facebook,
        social_tiktok,
        social_linkedin,
        social_twitter,
        social_youtube,
        ...rest
      } = v
      await adm.saveSettings({
        ...rest,
        phones: v.phones
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        social_links: {
          instagram: social_instagram || "",
          facebook: social_facebook || "",
          tiktok: social_tiktok || "",
          linkedin: social_linkedin || "",
          twitter: social_twitter || "",
          youtube: social_youtube || "",
        },
      })
      setNotice("Settings saved.")
      setError("")
    } catch (e) {
      setError(e.message)
    }
  }
  if (!v) return <Loading />
  return (
    <>
      <Title title="Website settings" desc="Manage contact details and homepage messaging." />
      <div className="admin-panel">
        {error && <Notice error>{error}</Notice>}
        {notice && <Notice>{notice}</Notice>}
        <form className="admin-form" onSubmit={submit}>
          <label>
            Company name
            <input
              value={v.company_name || ""}
              onChange={(e) => change("company_name", e.target.value)}
            />
          </label>
          <label>
            Office address
            <textarea
              rows="2"
              value={v.address || ""}
              onChange={(e) => change("address", e.target.value)}
            />
          </label>
          <label>
            Phone numbers <small>Separate with commas.</small>
            <input value={v.phones || ""} onChange={(e) => change("phones", e.target.value)} />
          </label>
          <label>
            Email
            <input
              type="email"
              value={v.email || ""}
              onChange={(e) => change("email", e.target.value)}
            />
          </label>
          <label>
            WhatsApp number <small>Include country code, digits only.</small>
            <input
              value={v.whatsapp_number || ""}
              onChange={(e) => change("whatsapp_number", e.target.value)}
            />
          </label>
          <label>
            Homepage headline
            <input
              value={v.hero_headline || ""}
              onChange={(e) => change("hero_headline", e.target.value)}
            />
          </label>
          <label>
            Homepage subtitle
            <textarea
              rows="3"
              value={v.hero_subtitle || ""}
              onChange={(e) => change("hero_subtitle", e.target.value)}
            />
          </label>
          <span className="form-subhead">Social media links</span>
          {[
            ["social_instagram", "Instagram URL"],
            ["social_facebook", "Facebook URL"],
            ["social_tiktok", "TikTok URL"],
            ["social_linkedin", "LinkedIn URL"],
            ["social_twitter", "X (Twitter) URL"],
            ["social_youtube", "YouTube URL"],
          ].map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                placeholder="https://…"
                value={v[key] || ""}
                onChange={(e) => change(key, e.target.value)}
              />
            </label>
          ))}
          <button className="btn btn-primary">
            <Save size={16} /> Save settings
          </button>
        </form>
      </div>
    </>
  )
}
function Enquiries() {
  const [items, setItems] = useState(null),
    [error, setError] = useState("")
  async function load() {
    try {
      setItems(await adm.enquiries())
    } catch (e) {
      setError(e.message)
    }
  }
  useEffect(() => {
    load()
  }, [])
  async function status(id, v) {
    try {
      await adm.enquiryStatus(id, v)
      await load()
    } catch (e) {
      setError(e.message)
    }
  }
  if (!items) return <Loading />
  return (
    <>
      <Title
        title="Contact enquiries"
        desc="Review and update messages submitted through the public contact form."
      />
      {error && <Notice error>{error}</Notice>}
      <div className="admin-panel">
        {items.length === 0 ? (
          <p>No enquiries yet.</p>
        ) : (
          items.map((e) => (
            <article className="enquiry" key={e.id}>
              <div>
                <b>{e.subject}</b>
                <p>
                  {e.name} · <a href={"mailto:" + e.email}>{e.email}</a> {e.phone || ""}
                </p>
                {[
                  e.service_type && `Service: ${e.service_type}`,
                  e.origin && e.destination && `Route: ${e.origin} → ${e.destination}`,
                  e.cargo_type && `Cargo: ${e.cargo_type}`,
                  e.weight && `Weight: ${e.weight}`,
                  e.dimensions && `Size: ${e.dimensions}`,
                  e.preferred_date && `Date: ${e.preferred_date}`,
                ].filter(Boolean).length ? (
                  <p className="enquiry-quote">
                    {[
                      e.service_type && `Service: ${e.service_type}`,
                      e.origin && e.destination && `Route: ${e.origin} → ${e.destination}`,
                      e.cargo_type && `Cargo: ${e.cargo_type}`,
                      e.weight && `Weight: ${e.weight}`,
                      e.dimensions && `Size: ${e.dimensions}`,
                      e.preferred_date && `Date: ${e.preferred_date}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
                <p>{e.message}</p>
                <small>{new Date(e.created_at).toLocaleString()}</small>
              </div>
              <select value={e.status} onChange={(x) => status(e.id, x.target.value)}>
                <option value="new">New</option>
                <option value="in_progress">In progress</option>
                <option value="responded">Responded</option>
                <option value="closed">Closed</option>
              </select>
            </article>
          ))
        )}
      </div>
    </>
  )
}
function UsersPage() {
  const [users, setUsers] = useState(null),
    [error, setError] = useState("")
  useEffect(() => {
    adm
      .users()
      .then(setUsers)
      .catch((e) => setError(e.message))
  }, [])
  if (error) return <Notice error>{error}</Notice>
  if (!users) return <Loading />
  return (
    <>
      <Title title="Administrators" desc="Accounts currently authorized to manage the site." />
      <div className="admin-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.is_active ? "Active" : "Inactive"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Account creation is not enabled in this first starter. New accounts can be added securely
          in a later admin-management pass.
        </p>
      </div>
    </>
  )
}
function Activity() {
  const [items, setItems] = useState(null),
    [error, setError] = useState("")
  useEffect(() => {
    adm
      .activity()
      .then(setItems)
      .catch((e) => setError(e.message))
  }, [])
  if (error) return <Notice error>{error}</Notice>
  if (!items) return <Loading />
  return (
    <>
      <Title title="Activity log" desc="Recent administrative actions." />
      <div className="admin-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Action</th>
                <th>Record</th>
                <th>Details</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td>{a.action}</td>
                  <td>
                    {a.entity_type} {a.entity_id}
                  </td>
                  <td>{JSON.stringify(a.details)}</td>
                  <td>{new Date(a.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
export default function Admin() {
  const [user, setUser] = useState(null),
    [checking, setChecking] = useState(true),
    nav = useNavigate()
  useEffect(() => {
    adm
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false))
  }, [])
  async function logout() {
    try {
      await adm.logout()
    } finally {
      setUser(null)
      nav("/admin/login")
    }
  }
  if (checking) return <Loading />
  if (!user)
    return (
      <Routes>
        <Route
          path="login"
          element={
            <Login
              onLogin={(u) => {
                setUser(u)
                nav("/admin")
              }}
            />
          }
        />
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    )
  return (
    <Shell user={user} logout={logout}>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="pages" element={<Pages />} />
        <Route path="services" element={<Services />} />
        <Route path="faqs" element={<FAQs />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route
          path="users"
          element={user.role === "admin" ? <UsersPage /> : <Navigate to="/admin" />}
        />
        <Route
          path="activity"
          element={user.role === "admin" ? <Activity /> : <Navigate to="/admin" />}
        />
        <Route path="*" element={<Navigate to="/admin" />} />
      </Routes>
    </Shell>
  )
}
