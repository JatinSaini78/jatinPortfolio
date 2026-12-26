/** The site's own address, for link previews and the sitemap. The host fills it in; NEXT_PUBLIC_SITE_URL overrides it. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NETLIFY && process.env.URL ? process.env.URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
