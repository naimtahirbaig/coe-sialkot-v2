/** @type {import('next').NextConfig} */
const PAGES = ["notes-2026", "textbooks-2026", "online-tests-2026", "online-tests-october-2026", "practice-tests-2026", "smart-syllabus-10", "mid-term-2026-27", "case-register", "coordinator", "invigilator", "senior", "reader"];
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // clean links: /notes-2026 serves public/notes-2026.html; old .html links redirect to the clean address
  async redirects() {
    return PAGES.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, permanent: true }));
  },
  async rewrites() {
    return PAGES.map((p) => ({ source: `/${p}`, destination: `/${p}.html` }));
  },
}

module.exports = nextConfig
