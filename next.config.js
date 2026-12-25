/** @type {import('next').NextConfig} */
const PAGES = ["notes-2026", "textbooks-2026", "online-tests-2026", "online-tests-october-2026", "practice-tests-2026", "smart-syllabus-10", "mid-term-2026-27", "winter-homework-2026", "case-register", "coordinator", "invigilator", "senior", "reader"];
// staff-only pages: keep them out of Google (they still open normally for staff)
const HIDE_FROM_SEARCH = ["result-cards", "case-register", "coordinator", "invigilator", "senior"];
// practice tests: hidden from Google, still open to everyone with the link (do not block them in robots.txt,
// or Google cannot read this instruction)
// the parents' answer keys open normally but stay out of Google
const HIDE_PRACTICE = ["/winter-homework/:file(Class-\\d-PARENTS-Answer-Key\\.pdf)", "/p/:slug*", "/practice-tests", "/practice-tests/:path*", "/practice-tests-2026", "/quizzes/:path*"];
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // clean links: /notes-2026 serves public/notes-2026.html; old .html links redirect to the clean address
  async redirects() {
    return PAGES.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, permanent: true }));
  },
  async headers() {
    return [
      ...HIDE_FROM_SEARCH.map((p) => ({ source: `/${p}`, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] })),
      ...HIDE_PRACTICE.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex" }] })),
    ];
  },
  async rewrites() {
    return PAGES.map((p) => ({ source: `/${p}`, destination: `/${p}.html` }));
  },
}

module.exports = nextConfig
