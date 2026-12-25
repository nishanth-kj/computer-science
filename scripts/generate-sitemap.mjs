import fs from "node:fs";
import { lessonPath, readLessons, readQuestions, sectionGroups, sectionPath, sections } from "./content.mjs";
import { siteOrigin } from "./site-origin.mjs";

const ORIGIN = siteOrigin();

const topics = readLessons();
const listed = sections.filter(({ id }) => topics.some((topic) => topic.section === id));
const withQuestions = new Set(readQuestions().map(({ topic }) => topics.find(({ slug }) => slug === topic)?.section));

const urls = [
  { loc: "/", priority: "1.0", changefreq: "weekly" },
  ...sectionGroups
    .filter((g) => g.sections.length > 1)
    .map((g) => ({ loc: `/${g.id}`, priority: "0.8", changefreq: "weekly" })),
  { loc: "/about", priority: "0.4", changefreq: "yearly" },
  { loc: "/privacy", priority: "0.3", changefreq: "yearly" },
  { loc: "/terms", priority: "0.3", changefreq: "yearly" },
  { loc: "/contact", priority: "0.4", changefreq: "yearly" },
  { loc: "/support", priority: "0.5", changefreq: "monthly" },
  { loc: "/affiliate-disclosure", priority: "0.2", changefreq: "yearly" },
  ...listed.map(({ id }) => ({ loc: sectionPath(id), priority: "0.8", changefreq: "weekly" })),
  ...topics.map((topic) => ({ loc: lessonPath(topic), priority: "0.7", changefreq: "monthly" })),
  { loc: "/practice/test", priority: "0.7", changefreq: "monthly" },
  { loc: "/practice", priority: "0.7", changefreq: "weekly" },
  ...listed.filter(({ id }) => withQuestions.has(id)).map(({ id }) => ({ loc: `/practice/${id}`, priority: "0.6", changefreq: "monthly" })),
];

const seen = new Set();
const unique = urls.filter((u) => {
  if (seen.has(u.loc)) return false;
  seen.add(u.loc);
  return true;
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique
  .map(
    (u) => `  <url>
    <loc>${ORIGIN}${u.loc === "/" ? "/" : u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

fs.writeFileSync("public/sitemap.xml", xml);
fs.writeFileSync(
  "public/robots.txt",
  `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`,
);
// A plain index of every lesson for AI assistants: https://llmstxt.org
const lessonList = listed.map(({ id, title }) => {
  const lines = topics.filter((topic) => topic.section === id).map((topic) => `- [${topic.title}](${ORIGIN}${lessonPath(topic)}): ${topic.summary}`);
  return `## ${title}\n\n${lines.join("\n")}\n`;
});
fs.writeFileSync(
  "public/llms.txt",
  `# Computer Science Handbook\n\n> ${topics.length} free lessons on every core computer science subject. Each lesson covers one idea: what it is, why it matters, how it works, and common mistakes.\n\n${lessonList.join("\n")}`,
);
console.log(`sitemap ${unique.length} urls -> ${ORIGIN}`);
