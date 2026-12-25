import {
  LucideAppWindow,
  LucideArrowRight,
  LucideBraces,
  LucideBrainCircuit,
  LucideCircuitBoard,
  LucideClipboardCheck,
  LucideClock,
  LucideCodeXml,
  LucideCpu,
  LucideDatabase,
  LucideFileText,
  LucideImage,
  LucideListTree,
  LucideLockKeyhole,
  LucideMail,
  LucideMemoryStick,
  LucideRows3,
  LucideSearchCheck,
  LucideServer,
  LucideSigma,
  LucideTriangleAlert,
  LucideUser,
  LucideWaypoints,
  LucideWorkflow,
} from "@lucide/angular";

/** Picks a picture for a step from the first thing the sentence mentions. */
const GLYPHS = [
  { words: /\b(users?|clients?|callers?|people|person|developers?|attackers?|customers?|teams?|stakeholders?)\b/i, icon: LucideUser },
  { words: /\b(browsers?|applications?|apps?|programs?|websites?|interfaces?|screens?|windows?|buttons?)\b/i, icon: LucideAppWindow },
  { words: /\b(gates?|circuits?|adders?|flip-flops?|multiplexers?|decoders?|voltage|hardware|k-map|minterms?|inputs?|outputs?)\b/i, icon: LucideCircuitBoard },
  { words: /\b(cpus?|processors?|cores?|schedulers?|dispatchers?|instructions?|pipelines?|mmu|kernel|os|jvm|runtime|alu)\b/i, icon: LucideCpu },
  { words: /\b(memory|ram|pages?|cached?|caches|tlb|heap|stack|buffers?|registers?|address(es)?|frames?|pointers?|offset)\b/i, icon: LucideMemoryStick },
  { words: /\b(process(es)?|threads?|tasks?|jobs?|parent|child|workers?|states?|automat(on|a)|dfa|nfa|workflow)\b/i, icon: LucideWorkflow },
  { words: /\b(disks?|files?|storage|logs?|blocks?|director(y|ies)|documents?|bytes?|bits?|data)\b/i, icon: LucideFileText },
  { words: /\b(databases?|tables?|rows?|quer(y|ies)|sql|index(es)?|transactions?|columns?|keys?|records?|schemas?|joins?|relations?|tuples?|commits?|debit|credit|account|student_\w+|course_\w+|enrollments?)\b/i, icon: LucideDatabase },
  { words: /\b(routers?|switch(es)?|hubs?|networks?|internet|routes?|routing|hops?|gateways?|links?|bridges?|ports?|connections?|sockets?|lan|wan|topolog(y|ies))\b/i, icon: LucideWaypoints },
  { words: /\b(packets?|segments?|datagrams?|messages?|requests?|responses?|repl(y|ies)|signals?|sends?|sender|receivers?|syn|ack|email|header)\b/i, icon: LucideMail },
  { words: /\b(servers?|hosts?|resolvers?|nodes?|replicas?|machines?|devices?|computers?|stations?|coordinator|leader)\b/i, icon: LucideServer },
  { words: /\b(locks?|locked|mutex|semaphores?|permissions?|protect(ion)?|encrypt(ed|ion|s)?|certificates?|firewalls?|tls|secrets?|private|passwords?)\b/i, icon: LucideLockKeyhole },
  { words: /\b(time|timer|wait(s|ing)?|timeouts?|quantum|delay|ttl|later|clock|until|seconds?|minutes?|hours?|days?)\b/i, icon: LucideClock },
  { words: /\b(fail(s|ed|ure)?|errors?|faults?|exceptions?|crash(es)?|conflicts?|deadlock(s|ed)?|lost|collisions?|risks?|bugs?)\b/i, icon: LucideTriangleAlert },
  { words: /\b(models?|train(ing|ed)?|neurons?|neural|weights?|predict(s|ions?)?|classif(y|ier|ication)|gradient|clusters?|agents?|heuristics?)\b/i, icon: LucideBrainCircuit },
  { words: /\b(pixels?|images?|light|cameras?|colou?rs?|triangles?|polygons?|textures?)\b/i, icon: LucideImage },
  { words: /\b(trees?|roots?|lea(f|ves)|graphs?|hierarch(y|ies)|subtrees?|vert(ex|ices)|edges?|grammars?|productions?)\b/i, icon: LucideListTree },
  { words: /\b(arrays?|lists?|queues?|elements?|items?|sort(s|ed|ing)?|front|back|slots?|buckets?|push|pop|peek|insert)\b/i, icon: LucideRows3 },
  { words: /\b(tests?|deploys?|releases?|requirements?|sprints?|reviews?|checklist|builds?|estimates?)\b/i, icon: LucideClipboardCheck },
  { words: /\b(functions?|methods?|class(es)?|objects?|variables?|code|calls?|loops?|constructor|arguments?|subclass|source|compilers?|interpreters?)\b/i, icon: LucideCodeXml },
  { words: /\b(tokens?|types?|syntax|parsers?|strings?|expressions?|names?)\b/i, icon: LucideBraces },
  { words: /\b(checks?|verif(y|ies)|compares?|validates?|match(es)?|confirms?|if|choose|pick|decide|identify)\b/i, icon: LucideSearchCheck },
  { words: /\b(numbers?|values?|sums?|products?|matri(x|ces)|vectors?|probabilit(y|ies)|equations?|formulas?|sets?|divide|multiply|add|total|averages?|mean)\b|[=+×²√∑]/i, icon: LucideSigma },
];

function find(text: string) {
  const found = GLYPHS.map((glyph) => ({ icon: glyph.icon, at: text.search(glyph.words) })).filter(({ at }) => at >= 0);
  return found.sort((a, b) => a.at - b.at)[0]?.icon;
}

/** Steps that name nothing we can draw use the lesson's own subject. */
export function glyphFor(step: string, lesson = "") {
  return find(step) ?? find(lesson) ?? LucideArrowRight;
}
