import fs from "node:fs";
import path from "node:path";
import { lessonPath, readFormulas, readLessons, readLinks, readMinutes, readQuestions, sectionById, sectionGroups, sectionPath } from "./content.mjs";
import { siteOrigin } from "./site-origin.mjs";

const ORIGIN = siteOrigin();
const templatePath = "dist/index.html";
if (!fs.existsSync(templatePath)) {
  console.error("dist/index.html not found! Run ng build first.");
  process.exit(1);
}
const template = fs.readFileSync(templatePath, "utf8");

const navItems = readLessons();
const sectionsList = [...new Set(navItems.map((topic) => topic.section))];
const navBySlug = new Map(navItems.map((topic) => [topic.slug, topic]));
const linksBySlug = readLinks();
const questionsBySection = Map.groupBy(readQuestions(), ({ topic }) => navBySlug.get(topic)?.section);
const sectionTitle = (id) => sectionById[id].title;
const minutes = readMinutes();
const baseHref = template.match(/<base\s+href="([^"]+)"/)?.[1] ?? "/";
const basePrefix = baseHref.endsWith("/") ? baseHref : `${baseHref}/`;
function localHref(route) {
  return `${basePrefix}${String(route).replace(/^\/+/, "")}`;
}
function topicLink(topic) {
  return `<a href="${escapeHtml(localHref(lessonPath(topic)))}">${escapeHtml(topic.title)}</a>`;
}
function topicList(items, includeSummary = false) {
  if (!items.length) return "<p>No pages are listed in this section yet.</p>";
  return `<ul>${items.map((topic) => `<li>${topicLink(topic)}${includeSummary ? ` — ${escapeHtml(topic.summary)}` : ""}</li>`).join("")}</ul>`;
}
function renderExtraBlock(block) {
  if (!block || typeof block !== "object") return "";
  if (block.type === "p") return `<p>${escapeHtml(block.text ?? "")}</p>`;
  if (block.type === "h3") return `<h3 id="${escapeHtml(block.id ?? "")}">${escapeHtml(block.text ?? "")}</h3>`;
  if (block.type === "ul" || block.type === "ol") {
    const tag = block.type;
    return `<${tag}>${(block.items ?? []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</${tag}>`;
  }
  if (block.type === "code") {
    return `<figure><figcaption>${escapeHtml(block.title ?? block.lang ?? "Code example")}</figcaption><pre><code>${escapeHtml(block.code ?? "")}</code></pre></figure>`;
  }
  if (block.type === "table") {
    return `<table><thead><tr>${(block.headers ?? []).map((cell) => `<th>${escapeHtml(cell)}</th>`).join("")}</tr></thead><tbody>${(block.rows ?? []).map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }
  if (block.type === "callout") {
    return `<aside><strong>${escapeHtml(block.title ?? "Note")}</strong><p>${escapeHtml(block.text ?? "")}</p></aside>`;
  }
  if (block.type === "flow") return `<ol>${(block.steps ?? []).map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`;
  return "";
}
function renderLesson(lesson, sectionTitleText) {
  const relationLinks = (label, slugs) => {
    const links = (slugs ?? []).map((slug) => {
      const related = navBySlug.get(slug);
      return related ? `<li>${topicLink(related)}</li>` : "";
    }).filter(Boolean).join("");
    return links ? `<section><h2>${label}</h2><ul>${links}</ul></section>` : "";
  };
  const intro = `<p><a href="${escapeHtml(localHref(sectionPath(lesson.section)))}">${escapeHtml(sectionTitleText)}</a></p><h1>${escapeHtml(lesson.title)}</h1><p>${escapeHtml(lesson.summary)}</p><p>Level: ${escapeHtml(lesson.level)}</p>`;
  const section = (heading, value) => value ? `<section><h2>${heading}</h2><p>${escapeHtml(value)}</p></section>` : "";
  const listSection = (heading, values) => values?.length ? `<section><h2>${heading}</h2><ul>${values.map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul></section>` : "";
  const sections = [
    section("What is it?", lesson.what),
    section("Why does it matter?", lesson.why),
    section("Mental model", lesson.mental),
    listSection("How it works", lesson.points),
    listSection("Steps", lesson.steps),
    lesson.code ? `<section><h2>Code example: ${escapeHtml(lesson.code.title ?? lesson.code.lang)}</h2><pre><code>${escapeHtml(lesson.code.code ?? "")}</code></pre></section>` : "",
    section("Implementation", lesson.implementation),
    lesson.complexity ? `<section><h2>Complexity and trade-offs</h2>${lesson.complexity.time ? `<p>Time: ${escapeHtml(lesson.complexity.time)}</p>` : ""}${lesson.complexity.space ? `<p>Space: ${escapeHtml(lesson.complexity.space)}</p>` : ""}${listSection("Trade-offs", lesson.complexity.tradeoffs)}</section>` : "",
    listSection("Real-world usage", lesson.usage),
    listSection("Common mistakes", lesson.mistakes),
    lesson.interview?.length ? `<section><h2>Interview questions</h2>${lesson.interview.map((item) => `<details><summary>${escapeHtml(item.q)}</summary><p>${escapeHtml(item.a)}</p>${item.followUp ? `<p>Follow-up: ${escapeHtml(item.followUp)}</p>` : ""}</details>`).join("")}</section>` : "",
    lesson.extra?.map(renderExtraBlock).join("") ?? "",
    linksBySlug[lesson.slug] ? `<section><h2>Learn more elsewhere</h2><ul>${linksBySlug[lesson.slug].map((link) => `<li><a href="${escapeHtml(link.url)}" rel="noopener noreferrer">${escapeHtml(link.title)}</a> · ${escapeHtml(link.site)}</li>`).join("")}</ul></section>` : "",
    relationLinks("Prerequisites", lesson.prereqs),
    relationLinks("Related concepts", lesson.related),
    relationLinks("Continue learning", lesson.next ? [lesson.next] : []),
  ].join("");
  return `<article>${intro}${sections}<p><a href="${escapeHtml(localHref("/"))}">Browse all subjects</a></p></article>`;
}
function externalHttpsUrl(name) {
  const value = process.env[name]?.trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname ? url.toString() : "";
  } catch {
    return "";
  }
}

function studyTime(lessons) {
  const total = lessons.reduce((sum, { slug }) => sum + minutes[slug], 0);
  return total < 90 ? `about ${total} minutes` : `about ${Math.round(total / 60)} hours`;
}

function renderQuestion(question) {
  const options = question.options ? `<ol type="A">${question.options.map((option) => `<li>${escapeHtml(option)}</li>`).join("")}</ol>` : "";
  return `<li><p style="white-space: pre-wrap;">${escapeHtml(question.q)}</p>${options}<details><summary>Solution</summary><p>${escapeHtml(question.solution)}</p></details></li>`;
}

function renderStaticPageBody(page) {
  if (page.path === "/") {
    const road = sectionGroups.map((group) => {
      const lessons = navItems.filter((topic) => group.sections.includes(topic.section));
      const href = group.sections.length > 1 ? `/${group.id}` : sectionPath(group.sections[0]);
      const courses = group.sections.length > 1 ? `<ul>${group.sections.map((id) => `<li><a href="${escapeHtml(localHref(sectionPath(id)))}">${escapeHtml(sectionTitle(id))}</a></li>`).join("")}</ul>` : "";
      return `<li><a href="${escapeHtml(localHref(href))}">${escapeHtml(group.title)}</a>: ${escapeHtml(group.blurb)} ${lessons.length} lessons, ${studyTime(lessons)}.${courses}</li>`;
    }).join("");
    return `
      <main style="max-width: 60rem; margin: 0 auto; padding: 3rem 1.5rem;">
        <h1>${escapeHtml(page.h1)}</h1>
        <p>${escapeHtml(page.desc)}</p>
        <p><a href="${escapeHtml(localHref(lessonPath(navItems.find((topic) => topic.section === sectionGroups[0].sections[0]))))}">Start the course</a></p>
        <h2>Computer science road map</h2>
        <ol>${road}</ol>
        <p><a href="${escapeHtml(localHref("/practice"))}">Practice questions with worked solutions</a></p>
        <p><a href="${escapeHtml(localHref("/practice/test"))}">Full-length timed test</a></p>
      </main>
    `;
  }
  if (page.path === "/practice") {
    const subjects = sectionsList.filter((id) => questionsBySection.has(id)).map((id) => `<li><a href="${escapeHtml(localHref(`/practice/${id}`))}">${escapeHtml(sectionTitle(id))}</a>: ${questionsBySection.get(id).length} questions</li>`);
    return `<main style="max-width: 48rem; margin: 0 auto; padding: 3rem 1.5rem;"><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.desc)}</p><ul>${subjects.join("")}</ul></main>`;
  }
  if (page.path === "/support") {
    const supportUrl = externalHttpsUrl("SUPPORT_URL");
    const productsUrl = externalHttpsUrl("DIGITAL_PRODUCTS_URL");
    const newsletterUrl = externalHttpsUrl("NEWSLETTER_URL");
    return `<main style="max-width: 48rem; margin: 0 auto; padding: 3rem 1.5rem;"><h1>Support the Computer Science Handbook</h1><p>This handbook is free to read. Support helps fund original explanations, worked examples, accessible diagrams, corrections, and maintenance.</p><h2>Reader support</h2>${supportUrl ? `<p><a href="${escapeHtml(supportUrl)}" rel="noopener noreferrer">Support the project</a></p>` : `<p>A support checkout is not configured yet. Once an active support page exists, configure SUPPORT_URL with its HTTPS URL.</p>`}<h2>Original study products</h2>${productsUrl ? `<p><a href="${escapeHtml(productsUrl)}" rel="noopener noreferrer">Browse downloadable study materials</a></p>` : `<p>Revision sheets, diagrams, and worked interview packs are potential products. No storefront is connected yet.</p>`}<h2>Newsletter</h2>${newsletterUrl ? `<p><a href="${escapeHtml(newsletterUrl)}" rel="noopener noreferrer">Join the learning newsletter</a></p>` : `<p>No newsletter provider is connected yet.</p>`}<h2>Sponsorships and partnerships</h2><p>Relevant educational tools, developer platforms, and technical books may be considered when clearly labeled. Paid placements will not be presented as editorial recommendations. Contact <a href="mailto:neurokodes@gmail.com">neurokodes@gmail.com</a>.</p><h2>Other ways to help</h2><ul><li>Report factual errors and unclear explanations through <a href="https://github.com/nishanth-kj/computer-science/issues">GitHub issues</a>.</li><li>Share useful topic pages with students and developers.</li><li>Propose corrections or original worked examples through the <a href="https://github.com/nishanth-kj/computer-science">source repository</a>.</li></ul></main>`;
  }
  if (page.path === "/affiliate-disclosure") {
    return `<main style="max-width: 48rem; margin: 0 auto; padding: 3rem 1.5rem;"><h1>Affiliate Disclosure</h1><p>As of the latest site update, this handbook does not intentionally publish affiliate links. If affiliate links are added in the future, they will be clearly identified near the recommendation and this page will be updated.</p><p>Recommendations should be relevant to computer science education and based on editorial usefulness, not solely on commission. Affiliate relationships will not change the price paid by the reader unless explicitly stated.</p><p>Questions about a partnership or recommendation can be sent to <a href="mailto:neurokodes@gmail.com">neurokodes@gmail.com</a>.</p></main>`;
  }
  const additional = page.path === "/contact" ? '<p><a href="mailto:neurokodes@gmail.com">neurokodes@gmail.com</a></p>' : "";
  return `<main style="max-width: 48rem; margin: 0 auto; padding: 3rem 1.5rem;"><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.desc)}</p>${additional}<p><a href="${escapeHtml(localHref("/"))}">Browse all subjects</a></p></main>`;
}

const staticPages = [
  {
    path: "/gate",
    title: "GATE CSE 2027 Preparation · Computer Science",
    desc: "A structured GATE Computer Science preparation workspace with subject tracking, study planning, revision guidance, practice links, and official exam resources.",
    h1: "GATE CSE 2027 preparation",
  },
  {
    path: "/practice/test",
    title: "Full-length computer science test · CS",
    desc: "A timed full-length computer science test: 65 questions, 100 marks, 3 hours, with a score by subject and worked solutions.",
    h1: "Full-length test",
  },
  {
    path: "/practice",
    title: "Computer science practice questions · CS",
    desc: "Original computer science practice questions with worked solutions, by subject: algorithms, operating systems, databases, networks, math, and more.",
    h1: "Practice",
  },
  {
    path: "/",
    title: "Computer Science Handbook — Learn CS in Depth",
    desc: `One road from your first program to expert level: ${navItems.length} free computer science lessons with narrated walkthroughs, simulations, and practice questions.`,
    h1: "Learn how computers actually work.",
  },
  {
    path: "/about",
    title: "About · CS",
    desc: "About CS — a free, comprehensive, structured handbook covering the entire computer science curriculum.",
    h1: "About CS",
  },
  {
    path: "/privacy",
    title: "Privacy Policy · CS",
    desc: "Privacy policy, cookie disclosures, and data protection practices for CS.",
    h1: "Privacy Policy",
  },
  {
    path: "/terms",
    title: "Terms of Service · CS",
    desc: "Terms of service and educational use license for CS.",
    h1: "Terms of Service",
  },
  {
    path: "/contact",
    title: "Contact Us · CS",
    desc: "Contact the Computer Science Handbook to report errors, suggest topics, or discuss educational partnerships.",
    h1: "Contact Us",
  },
  {
    path: "/support",
    title: "Support the Computer Science Handbook · CS",
    desc: "Support the free computer science handbook, discuss educational partnerships, or propose a clearly labeled sponsorship.",
    h1: "Support the Handbook",
  },
  {
    path: "/affiliate-disclosure",
    title: "Affiliate Disclosure · CS",
    desc: "How the Computer Science Handbook identifies affiliate relationships and keeps educational recommendations transparent.",
    h1: "Affiliate Disclosure",
  },
];

staticPages.push(
  ...sectionGroups
    .filter((g) => g.sections.length > 1)
    .map((g) => ({
      path: `/${g.id}`,
      title: `${g.title} · CS`,
      desc: `${g.blurb} Courses: ${g.sections.map(sectionTitle).join(", ")}.`,
      h1: g.title,
    })),
);

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderHtml(p, title, desc, bodyContent, schema, robots = "index, follow, max-image-preview:large", ogType = "website") {
  let html = template;

  // Replace Title
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);

  // Replace Description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(desc)}" />`
  );

  // Replace Canonical Link
  const canonicalUrl = `${ORIGIN}${p === "/" ? "/" : p}`;
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );

  // Replace OpenGraph
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeHtml(desc)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${ogType}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${ORIGIN}/og.jpg" />`
  );

  // Replace Twitter
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeHtml(desc)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${ORIGIN}/og.jpg" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${robots}" />`
  );

  // Inject per-page structured data and a breadcrumb trail for crawlers.
  if (schema) {
    const primarySchema = { ...schema };
    delete primarySchema["@context"];
    const graph = [primarySchema];
    if (p !== "/" && p !== "/404") {
      const parts = p.split("/").filter(Boolean);
      const itemListElement = [{
        "@type": "ListItem",
        position: 1,
        name: "Computer Science Handbook",
        item: `${ORIGIN}/`,
      }];
      let currentPath = "";
      parts.forEach((part, index) => {
        currentPath += `/${part}`;
        const final = index === parts.length - 1;
        const parent = part === "practice" ? "Practice" : (sectionGroups.find(({ id }) => id === part)?.title ?? sectionById[part]?.title);
        const name = final ? title : parent;
        itemListElement.push({
          "@type": "ListItem",
          position: index + 2,
          name,
          item: `${ORIGIN}${currentPath}`,
        });
      });
      graph.push({ "@type": "BreadcrumbList", itemListElement });
    }
    const structuredData = { "@context": "https://schema.org", "@graph": graph };
    const safeJson = JSON.stringify(structuredData).replace(/</g, "\\u003c");
    const jsonLdTag = `<script type="application/ld+json" id="ld-json">${safeJson}</script>`;
    html = html.replace("</head>", `  ${jsonLdTag}\n  </head>`);
  }

  // Inject prerendered semantic fallback inside <app-root>
  if (bodyContent) {
    html = html.replace(
      "<app-root></app-root>",
      `<app-root>${bodyContent}</app-root>`
    );
  }

  return html;
}

let count = 0;

// 1. Static Pages
for (const page of staticPages) {
  const routeDir = path.join("dist", page.path.replace(/^\//, ""));
  fs.mkdirSync(routeDir, { recursive: true });

  const body = renderStaticPageBody(page);

  const schema = page.path === "/"
    ? {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Computer Science Handbook",
        description: page.desc,
        url: `${ORIGIN}/`,
      }
    : {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: page.title,
        description: page.desc,
        url: `${ORIGIN}${page.path}`,
      };

  const html = renderHtml(page.path, page.title, page.desc, body, schema);
  fs.writeFileSync(path.join(routeDir, "index.html"), html);
  count++;
}

// 2. Sections
const formulasBySection = readFormulas();
for (const s of sectionsList) {
  const routePath = sectionPath(s);
  const routeDir = path.join("dist", routePath.replace(/^\//, ""));
  fs.mkdirSync(routeDir, { recursive: true });

  const sTitle = sectionTitle(s);
  const title = `${sTitle} · Computer Science Handbook`;
  const sectionTopics = navItems.filter((topic) => topic.section === s);
  const desc = `${sectionById[s].blurb} ${sectionTopics.length} free lessons, ${studyTime(sectionTopics)}.`;
  const formulas = formulasBySection[s].map((formula) => `<dt>${escapeHtml(formula.title)}</dt><dd>${escapeHtml(formula.text)}</dd>`).join("");
  const body = `
    <main style="max-width: 52rem; margin: 0 auto; padding: 3rem 1.5rem;">
      <h1>${escapeHtml(sTitle)}</h1>
      <p>${escapeHtml(desc)}</p>
      ${topicList(sectionTopics, true)}
      ${formulas ? `<h2>Formulas and facts to remember</h2><dl>${formulas}</dl>` : ""}
      <p><a href="${escapeHtml(localHref("/"))}">Browse all subjects</a></p>
    </main>
  `;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: sTitle,
    description: desc,
    url: `${ORIGIN}${routePath}`,
    isAccessibleForFree: true,
    inLanguage: "en",
    provider: { "@type": "Organization", name: "Computer Science Handbook", url: ORIGIN },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: `PT${Math.max(1, Math.round(sectionTopics.reduce((sum, { slug }) => sum + minutes[slug], 0) / 60))}H`,
    },
    offers: { "@type": "Offer", category: "Free", price: 0, priceCurrency: "USD" },
    hasPart: sectionTopics.map((topic) => ({ "@type": "LearningResource", name: topic.title, url: `${ORIGIN}${lessonPath(topic)}` })),
  };

  const html = renderHtml(routePath, title, desc, body, schema);
  fs.writeFileSync(path.join(routeDir, "index.html"), html);
  count++;
}

// 3. Practice questions by subject
for (const [id, questions] of questionsBySection) {
  const routePath = `/practice/${id}`;
  const routeDir = path.join("dist", routePath.slice(1));
  fs.mkdirSync(routeDir, { recursive: true });
  const title = `${sectionTitle(id)} practice questions · CS`;
  const desc = `${questions.length} original ${sectionTitle(id)} practice questions with worked solutions.`;
  const body = `<main style="max-width: 48rem; margin: 0 auto; padding: 3rem 1.5rem;"><h1>${escapeHtml(sectionTitle(id))} practice questions</h1><p>${escapeHtml(desc)}</p><p><a href="${escapeHtml(localHref(sectionPath(id)))}">Read the lessons</a></p><ol>${questions.map(renderQuestion).join("")}</ol></main>`;
  const schema = { "@type": "LearningResource", name: title, description: desc, url: `${ORIGIN}${routePath}`, learningResourceType: "Practice problems", isAccessibleForFree: true, inLanguage: "en" };
  fs.writeFileSync(path.join(routeDir, "index.html"), renderHtml(routePath, title, desc, body, schema));
  count++;
}

// 4. Topics
for (const t of navItems) {
  const routePath = lessonPath(t);
  const routeDir = path.join("dist", routePath.replace(/^\//, ""));
  fs.mkdirSync(routeDir, { recursive: true });

  const sTitle = sectionTitle(t.section);
  const title = `${t.title} · ${sTitle} · CS`;
  const desc = t.summary;
  const canonicalUrl = `${ORIGIN}${routePath}`;

  const body = renderLesson(t, sTitle);

  const schema = {
    "@context": "https://schema.org",
    "@type": ["TechArticle", "LearningResource"],
    name: t.title,
    headline: t.title, educationalLevel: t.level, learningResourceType: "Lesson", teaches: t.title, timeRequired: `PT${minutes[t.slug]}M`, isAccessibleForFree: true, inLanguage: "en", image: `${ORIGIN}/og.jpg`,
    description: t.summary,
    url: canonicalUrl,
    author: {
      "@type": "Organization",
      name: "Computer Science Handbook",
      url: ORIGIN,
    },
    publisher: {
      "@type": "Organization",
      name: "Computer Science Handbook",
      url: ORIGIN,
      logo: {
        "@type": "ImageObject",
        url: `${ORIGIN}/logo.svg`,
      },
    },
    mainEntityOfPage: canonicalUrl,
  };

  const html = renderHtml(routePath, title, desc, body, schema, undefined, "article");
  fs.writeFileSync(path.join(routeDir, "index.html"), html);
  count++;
}

// GitHub Pages serves this document for unknown paths. Keep the Angular app shell
// so client-side routing can recover, but never present the fallback as the home page.
const notFoundHtml = renderHtml(
  "/404",
  "Page not found · CS",
  "The requested computer science page could not be found.",
  `<main style="max-width: 44rem; margin: 0 auto; padding: 3rem 1.5rem;">
    <p style="font-size: 0.8rem; color: #888;">404</p>
    <h1 style="font-size: 2.25rem; font-weight: 700; margin-bottom: 1rem;">Page not found</h1>
    <p style="font-size: 1.1rem; color: #888;">Use search or return to the home page.</p>
  </main>`,
  null,
  "noindex, nofollow",
).replace(/\s*<link\s+rel="canonical"[^>]*>/, "");
fs.writeFileSync(path.join("dist", "404.html"), notFoundHtml);

console.log(`Prerendered ${count} static HTML route pages with SEO & Schema.org tags into dist/`);
