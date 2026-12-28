import { Component, computed, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Icon } from "@/app/components/ui/icon";
import { SECTIONS, getSectionTopics, topicHref } from "@/lib/content";
import type { SectionId } from "@/lib/content/types";

type GateSubject = { id: SectionId; name: string; weight: string; hours: number; topics: string[]; href: string };
type GateTask = { id: string; title: string; subject: string; done: boolean };

const SUBJECTS: GateSubject[] = [
  { id: "engineering-math", name: "Engineering Mathematics", weight: "13 marks*", hours: 45, topics: ["Linear Algebra", "Calculus", "Probability and Statistics", "Numerical Methods"], href: "/engineering-math" },
  { id: "discrete-math", name: "Discrete Mathematics", weight: "Part of Mathematics", hours: 35, topics: ["Logic and Propositional Logic", "Sets, Relations and Functions", "Combinatorics", "Graph Theory", "Recurrence Relations"], href: "/discrete-math" },
  { id: "digital-logic", name: "Digital Logic", weight: "Core CS", hours: 25, topics: ["Boolean Algebra", "Combinational Circuits", "Sequential Circuits", "Number Representation"], href: "/digital-logic" },
  { id: "architecture", name: "Computer Organization & Architecture", weight: "Core CS", hours: 35, topics: ["Instruction Set Architecture", "Pipelining", "Memory Hierarchy", "I/O and Interrupts"], href: "/architecture" },
  { id: "dsa", name: "Programming & Data Structures", weight: "Core CS", hours: 45, topics: ["C Programming", "Arrays, Lists, Stacks and Queues", "Trees and Graphs", "Searching and Sorting", "Hashing"], href: "/programming/dsa" },
  { id: "theory", name: "Theory of Computation", weight: "Core CS", hours: 35, topics: ["Regular Languages and Finite Automata", "CFG and PDA", "Turing Machines", "Decidability"], href: "/theory" },
  { id: "compilers", name: "Compiler Design", weight: "Core CS", hours: 25, topics: ["Lexical Analysis", "Parsing", "Syntax-Directed Translation", "Runtime Environments", "Code Optimization"], href: "/compilers" },
  { id: "os", name: "Operating Systems", weight: "Core CS", hours: 40, topics: ["Processes and Threads", "CPU Scheduling", "Synchronization and Deadlocks", "Memory Management", "File Systems"], href: "/os" },
  { id: "dbms", name: "Database Management Systems", weight: "Core CS", hours: 35, topics: ["ER Model and Relational Algebra", "SQL", "Normalization", "Transactions and Concurrency", "Indexing"], href: "/dbms" },
  { id: "networks", name: "Computer Networks", weight: "Core CS", hours: 40, topics: ["Layering and Protocols", "Data Link Layer", "IP Addressing and Routing", "TCP and UDP", "Application Layer"], href: "/networks" },
  { id: "aptitude", name: "General Aptitude", weight: "15 marks", hours: 35, topics: ["Verbal Aptitude", "Quantitative Aptitude", "Analytical Aptitude", "Spatial Aptitude"], href: "/aptitude" },
];

const STORAGE_KEY = "cs-gate-cse-2027-v1";
const DEFAULT_TASKS: GateTask[] = [
  { id: "math-basics", title: "Revise sets, relations and logic", subject: "Discrete Mathematics", done: false },
  { id: "dsa-complexity", title: "Solve asymptotic analysis problems", subject: "Programming & Data Structures", done: false },
  { id: "os-processes", title: "Study process states and scheduling", subject: "Operating Systems", done: false },
  { id: "pyq-review", title: "Review and classify 10 previous questions", subject: "PYQ practice", done: false },
];

@Component({
  selector: "cs-gate-page",
  imports: [RouterLink, Icon],
  templateUrl: "./gate.html",
  styleUrl: "./gate.css",
})
export class GatePage {
  readonly subjects = SUBJECTS;
  readonly activeTab = signal<"overview" | "syllabus" | "planner" | "revision">("overview");
  readonly query = signal("");
  readonly selectedSubject = signal<GateSubject | null>(null);
  readonly tasks = signal<GateTask[]>(this.readTasks());
  readonly completedTopics = signal<string[]>(this.readCompleted());
  readonly examDate = signal("2027-02-07");
  readonly dailyHours = signal(2);
  readonly weakAreas = signal<string[]>([]);
  readonly filteredSubjects = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return SUBJECTS;
    return SUBJECTS.filter(s => [s.name, ...s.topics].join(" ").toLowerCase().includes(q));
  });
  readonly completedCount = computed(() => this.completedTopics().length);
  readonly progress = computed(() => Math.round(this.completedCount() / SUBJECTS.reduce((n, s) => n + s.topics.length, 0) * 100));
  readonly doneTasks = computed(() => this.tasks().filter(t => t.done).length);
  readonly totalHours = computed(() => SUBJECTS.reduce((n, s) => n + s.hours, 0));
  readonly today = new Date().toISOString().slice(0, 10);
  readonly daysLeft = computed(() => Math.max(0, Math.ceil((new Date(this.examDate() + "T00:00:00").getTime() - new Date(this.today + "T00:00:00").getTime()) / 86400000)));
  readonly topicCount = computed(() => SUBJECTS.reduce((n, s) => n + s.topics.length, 0));

  private readTasks(): GateTask[] {
    try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? (JSON.parse(raw).tasks ?? DEFAULT_TASKS) : DEFAULT_TASKS; }
    catch { return DEFAULT_TASKS; }
  }
  private readCompleted(): string[] {
    try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? (JSON.parse(raw).completed ?? []) : []; }
    catch { return []; }
  }
  private persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks: this.tasks(), completed: this.completedTopics() })); }
    catch { /* Progress remains usable for this session when storage is unavailable. */ }
  }
  setTab(tab: "overview" | "syllabus" | "planner" | "revision") { this.activeTab.set(tab); this.selectedSubject.set(null); }
  toggleTopic(subject: GateSubject, topic: string) {
    const key = subject.id + ":" + topic;
    this.completedTopics.update(items => items.includes(key) ? items.filter(x => x !== key) : [...items, key]);
    this.persist();
  }
  isTopicDone(subject: GateSubject, topic: string) { return this.completedTopics().includes(subject.id + ":" + topic); }
  toggleTask(id: string) {
    this.tasks.update(items => items.map(t => t.id === id ? { ...t, done: !t.done } : t));
    this.persist();
  }
  addTask(title: string) {
    const clean = title.trim();
    if (!clean) return;
    this.tasks.update(items => [...items, { id: crypto.randomUUID(), title: clean, subject: "Personal target", done: false }]);
    this.persist();
  }
  topicLink(subject: GateSubject) {
    const section = getSectionTopics(subject.id)[0];
    return section ? topicHref(section.slug) : subject.href;
  }
  startSubject(subject: GateSubject) { this.selectedSubject.set(subject); }
  openExternal(url: string) { window.open(url, "_blank", "noopener,noreferrer"); }
  readonly resources = [
    { name: "GATE 2027 official website", url: "https://gate2027.iitg.ac.in/", note: "Official exam notices, dates, syllabus and information brochure. Verify the active organising institute." },
    { name: "GATE previous papers – official archive", url: "https://gate2025.iitr.ac.in/question-papers.html", note: "Official question papers and answer keys archive; availability and current links can change." },
    { name: "NPTEL", url: "https://nptel.ac.in/", note: "University-level lectures for core engineering and computer science subjects." },
    { name: "GATE Overflow", url: "https://gateoverflow.in/", note: "Community discussion and solutions for previous GATE questions. Cross-check disputed answers." },
  ];
}
