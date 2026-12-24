/** @type {import('next').NextConfig} */
const PAGES = ["notes-2026", "textbooks-2026", "online-tests-2026", "online-tests-october-2026", "practice-tests-2026", "smart-syllabus-10", "mid-term-2026-27", "case-register", "coordinator", "invigilator", "senior", "reader"];
// staff-only pages: keep them out of Google (they still open normally for staff)
const HIDE_FROM_SEARCH = ["result-cards", "case-register", "coordinator", "invigilator", "senior"];
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // clean links: /notes-2026 serves public/notes-2026.html; old .html links redirect to the clean address
  async redirects() {
    return PAGES.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, permanent: true }));
  },
  async headers() {
    return HIDE_FROM_SEARCH.map((p) => ({ source: `/${p}`, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }));
  },
  async rewrites() {
    return PAGES.map((p) => ({ source: `/${p}`, destination: `/${p}.html` }));
  },
}

module.exports = nextConfig
