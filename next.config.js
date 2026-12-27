/** @type {import('next').NextConfig} */
module.exports = {
  images: { domains: [] },
  async headers() {
    return [
      "/admin/:path*",
      "/portal/:path*",
      "/access",
      "/api/club",
      "/showcase/:path*",
    ].map((source) => ({
      source,
      headers: [
        { key: "Cache-Control", value: "private, no-store, max-age=0" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }))
  },
}
