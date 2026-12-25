import fs from "node:fs";

/** Public origin for canonical URLs, without a trailing slash. */
export function siteOrigin() {
  const cname = fs.existsSync("CNAME") ? fs.readFileSync("CNAME", "utf8").trim() : "";
  const fallback = /^[a-z0-9.-]+$/i.test(cname) ? `https://${cname}` : "https://computer-science.site";
  const origin = (process.env.SITE_ORIGIN?.trim() || fallback).replace(/\/+$/, "");
  // GitHub Pages can report an http:// URL for a custom domain. Search engines must only see https.
  return /^http:\/\/(localhost|127\.0\.0\.1)/.test(origin) ? origin : origin.replace(/^http:/, "https:");
}
