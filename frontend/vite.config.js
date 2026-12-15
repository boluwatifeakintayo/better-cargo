import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  // Same-origin API in dev + preview: cookies/CORS just work on any host.
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:8000", "/uploads": "http://127.0.0.1:8000" },
  },
  preview: {
    proxy: { "/api": "http://127.0.0.1:8000", "/uploads": "http://127.0.0.1:8000" },
  },
})
