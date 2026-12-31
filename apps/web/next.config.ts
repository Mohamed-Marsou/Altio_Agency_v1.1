import path from "node:path";
import type { NextConfig } from "next";

// Static export is only switched on for the Hostinger build (npm run build:export).
const isExport = process.env.NEXT_OUTPUT === "export";

// The dashboard has no real login until the backend exists, so it is only part of
// the site on a developer's computer (`npm run dev`). Its pages are named
// page.admin.tsx: a production build does not see them. To put it online again,
// add "admin.tsx" to the production list too.
const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  output: isExport ? "export" : undefined,
  pageExtensions: isDev ? ["tsx", "ts", "admin.tsx"] : ["tsx", "ts"],
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,

  // Stops `next dev` from writing its own instruction file into the project.
  agentRules: false,

  // One 404 page for the whole site (app/global-not-found.tsx), because the
  // public site and the admin area have separate root layouts.
  experimental: { globalNotFound: true },

  // Lets any .scss file write  @use "abstracts" as *;  instead of long
  // relative paths: Sass will also look for it inside src/styles.
  sassOptions: {
    loadPaths: [path.join(process.cwd(), "src", "styles")],
  },
};

export default nextConfig;
