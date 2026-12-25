export type Level = "beginner" | "intermediate" | "advanced" | "research";

export const SECTION_IDS = [
  "fundamentals",
  "languages",
  "learn-c",
  "learn-cpp",
  "learn-rust",
  "learn-java",
  "learn-python",
  "learn-javascript",
  "learn-typescript",
  "dsa",
  "discrete-math",
  "engineering-math",
  "digital-logic",
  "architecture",
  "os",
  "networks",
  "dbms",
  "oop",
  "software-engineering",
  "web",
  "cybersecurity",
  "compilers",
  "theory",
  "distributed",
  "system-design",
  "linux",
  "cloud",
  "devops",
  "hci",
  "ai",
  "ml",
  "deep-learning",
  "llm",
  "graphics",
  "vision",
  "nlp",
  "ir",
  "parallel",
  "robotics",
  "mobile",
  "embedded",
  "research",
  "interview",
  "aptitude",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export type InterviewQ = {
  q: string;
  a: string;
  level: Level;
  followUp?: string;
};

export type CodeSample = {
  lang: string;
  title?: string;
  code: string;
};

export type ContentBlock =
  | { type: "p"; text: string }
  | { type: "h3"; id: string; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "code"; lang: string; title?: string; code: string }
  | {
      type: "callout";
      kind: "note" | "tip" | "warning" | "interview";
      title?: string;
      text: string;
    }
  | { type: "viz"; id: string }
  | { type: "flow"; steps: string[] };

export type Topic = {
  slug: string;
  section: SectionId;
  title: string;
  summary: string;
  level: Level;
  prereqs: string[];
  related: string[];
  next?: string;
  tags: string[];
  /** ID of a simulation, from viz-ids.ts. */
  viz?: string;
  what: string;
  why: string;
  mental: string;
  points: string[];
  steps?: string[];
  code?: CodeSample;
  implementation?: string;
  complexity?: {
    time?: string;
    space?: string;
    tradeoffs: string[];
  };
  usage: string[];
  mistakes: string[];
  interview: InterviewQ[];
  extra?: ContentBlock[];
};

export type Section = {
  id: SectionId;
  title: string;
  short: string;
  blurb: string;
};

export type SectionGroup = {
  id: string;
  title: string;
  icon: string;
  blurb: string;
  /** The core subjects come first on the road map. */
  stage: "core" | "further";
  sections: SectionId[];
};

/** What the app knows about a lesson before its subject is loaded. */
export type CatalogEntry = Pick<Topic, "slug" | "section" | "title" | "summary" | "level"> & { minutes: number };

/** A practice question with a worked solution. */
export type Question = {
  topic: string;
  q: string;
  solution: string;
} & (
  | { type: "one" | "many"; options: string[]; /** Positions of the correct options. */ answer: number[] }
  | { type: "number"; options?: undefined; /** Lowest and highest accepted value. */ answer: [number, number] }
);

export type Reference = { title: string; site: string; url: string };

/** One file in src/data/content/subjects, loaded when a reader opens the subject. */
export type Subject = {
  lessons: Topic[];
  questions: Question[];
  links: Record<string, Reference[]>;
  /** Results worth knowing by heart. */
  formulas?: { title: string; text: string }[];
};
