import { RedirectFunction, Routes } from "@angular/router";
import { SECTIONS, SECTION_GROUPS, getSectionTopics, topicHref } from "@/lib/content";
import { MainLayout } from "@/app/layout/main";
import { Home } from "@/app/pages/home/home";

const loadGate = () => import("@/app/pages/gate/gate").then((m) => m.GatePage);
const loadGroup = () => import("@/app/pages/group/group").then((m) => m.GroupPage);
const loadSubjectPage = () => import("@/app/pages/subject/subject").then((m) => m.SubjectPage);
const loadLesson = () => import("@/app/pages/lesson/lesson").then((m) => m.LessonPage);
const loadPractice = () => import("@/app/pages/practice/practice").then((m) => m.PracticePage);
const loadTest = () => import("@/app/pages/test/test").then((m) => m.TestPage);
const loadAbout = () => import("@/app/pages/about/about").then((m) => m.AboutPage);
const loadPrivacy = () => import("@/app/pages/privacy/privacy").then((m) => m.PrivacyPage);
const loadTerms = () => import("@/app/pages/terms/terms").then((m) => m.TermsPage);
const loadContact = () => import("@/app/pages/contact/contact").then((m) => m.ContactPage);
const loadSupport = () => import("@/app/pages/support/support").then((m) => m.SupportPage);
const loadAffiliate = () => import("@/app/pages/affiliate-disclosure/affiliate-disclosure").then((m) => m.AffiliateDisclosurePage);
const loadNotFound = () => import("@/app/pages/not-found/not-found").then((m) => m.NotFound);

const toTopicPage: RedirectFunction = ({ params }) => topicHref(params["slug"] ?? "");

// Hubs, subjects, lessons, and practice come from the catalog, so only real addresses resolve.
const path = (href: string) => href.slice(1);
const catalogRoutes: Routes = [
  ...SECTION_GROUPS.filter((group) => group.sections.length > 1).map((group) => ({
    path: group.id,
    pathMatch: "full" as const,
    loadComponent: loadGroup,
    data: { id: group.id },
    title: `${group.title} · CS`,
  })),
  ...SECTIONS.flatMap((section) => [
    { path: path(topicHref(section.id)), pathMatch: "full" as const, loadComponent: loadSubjectPage, data: { id: section.id }, title: `${section.title} · CS` },
    { path: `practice/${section.id}`, loadComponent: loadPractice, data: { id: section.id }, title: `${section.title} practice questions · CS` },
    ...getSectionTopics(section.id).map((topic) => ({
      path: path(topicHref(topic.slug)),
      loadComponent: loadLesson,
      data: { slug: topic.slug },
      title: `${topic.title} · CS`,
    })),
  ]),
  { path: "practice/test", loadComponent: loadTest, title: "Full-length computer science test · CS" },
  { path: "practice", pathMatch: "full", loadComponent: loadPractice, title: "Computer science practice questions · CS" },
];

export const routes: Routes = [
  {
    path: "",
    component: MainLayout,
    children: [
      { path: "", component: Home, title: "CS — Learn computer science in depth" },
      { path: "gate", loadComponent: loadGate, title: "GATE CSE 2027 Preparation · Computer Science" },
      { path: "library/:slug", redirectTo: toTopicPage },
      { path: "topics/:slug", redirectTo: toTopicPage },
      { path: "paths/:slug", redirectTo: "/" },
      { path: "os/signals", redirectTo: "os/os-signals" },
      { path: "dbms/aggregation", redirectTo: "dbms/dbms-aggregation" },
      ...catalogRoutes,
      // Pages that no longer exist. Old links go to the home page.
      ...["library", "phase-2", "paths", "topics", "labs", "graph"].map((path) => ({ path, redirectTo: "/" })),
      { path: "about", loadComponent: loadAbout, title: "About · CS" },
      { path: "privacy", loadComponent: loadPrivacy, title: "Privacy · CS" },
      { path: "terms", loadComponent: loadTerms, title: "Terms of Service · CS" },
      { path: "contact", loadComponent: loadContact, title: "Contact · CS" },
      { path: "support", loadComponent: loadSupport, title: "Support the Handbook · CS" },
      { path: "affiliate-disclosure", loadComponent: loadAffiliate, title: "Affiliate Disclosure · CS" },
      { path: "**", loadComponent: loadNotFound, title: "Not found · CS" },
    ],
  },
];
