const PROD_API = "https://better-cargo-api.onrender.com/api/v1"
const BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== "undefined" && window.location.hostname.endsWith(".onrender.com")
    ? PROD_API
    : "/api/v1")
export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData
  const response = await fetch(BASE + path, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  })
  const type = response.headers.get("content-type") || ""
  const data = type.includes("application/json") ? await response.json() : await response.text()
  if (!response.ok) {
    const detail = data && typeof data === "object" ? data.detail : null
    const text = Array.isArray(detail)
      ? detail.map((d) => d.msg).join(", ")
      : detail || (typeof data === "string" && data) || "Request failed"
    throw new Error(text)
  }
  return data
}
export const pub = {
  settings: () => api("/site-settings"),
  page: (s) => api("/pages/" + s),
  services: () => api("/services"),
  service: (s) => api("/services/" + s),
  faqs: () => api("/faqs"),
  enquiry: (p) => api("/enquiries", { method: "POST", body: JSON.stringify(p) }),
}
export const adm = {
  login: (p) => api("/auth/login", { method: "POST", body: JSON.stringify(p) }),
  logout: () => api("/auth/logout", { method: "POST" }),
  me: () => api("/auth/me"),
  dashboard: () => api("/admin/dashboard"),
  pages: () => api("/admin/pages"),
  section: (id, p) => api("/admin/sections/" + id, { method: "PATCH", body: JSON.stringify(p) }),
  services: () => api("/admin/services"),
  addService: (p) => api("/admin/services", { method: "POST", body: JSON.stringify(p) }),
  editService: (id, p) =>
    api("/admin/services/" + id, { method: "PATCH", body: JSON.stringify(p) }),
  deleteService: (id) => api("/admin/services/" + id, { method: "DELETE" }),
  faqs: () => api("/admin/faqs"),
  addFaq: (p) => api("/admin/faqs", { method: "POST", body: JSON.stringify(p) }),
  editFaq: (id, p) => api("/admin/faqs/" + id, { method: "PATCH", body: JSON.stringify(p) }),
  deleteFaq: (id) => api("/admin/faqs/" + id, { method: "DELETE" }),
  settings: () => api("/admin/settings"),
  saveSettings: (values) =>
    api("/admin/settings", { method: "PATCH", body: JSON.stringify({ values }) }),
  enquiries: () => api("/admin/enquiries"),
  enquiryStatus: (id, status) =>
    api("/admin/enquiries/" + id, { method: "PATCH", body: JSON.stringify({ status }) }),
  activity: () => api("/admin/activity"),
  users: () => api("/admin/users"),
}
