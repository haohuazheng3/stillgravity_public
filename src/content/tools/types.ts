/**
 * Interactive tools that sit at the top of a guide (the "tool-first" pages).
 *
 * A tool is plain data, so the server hands the one tool a page needs to the client
 * renderer as props: no page ships the other tools. Every result ends the same way the
 * Situation Finder does: an honest verdict, the first move, and the chapter that holds
 * the full playbook.
 */

export type Tone = "good" | "mixed" | "low" | "stop";

/** The obvious next step after a tool (e.g. picked prompts → write the answers). */
export interface ToolNext {
  href: string;
  label: string;
}

export interface ToolResult {
  id: string;
  /** The verdict in a few words: "She's interested." */
  title: string;
  /** One or two sentences: the honest read of the answers. */
  verdict: string;
  /** What to do now. */
  move: string;
  /** Optional exact words to adapt. */
  say?: string;
  /**
   * Book chapter with the full playbook, e.g. "5.1". Left out only when the honest result
   * sends the reader somewhere else ("this book isn't for you"): then no chapter card is
   * shown, and the result carries its own `next` unless it is a stop.
   */
  chapter?: string;
  tone: Tone;
  /** Overrides the tool's next step for this result. */
  next?: ToolNext;
}

export interface QuizOption {
  label: string;
  points: number;
  /** A deciding answer (e.g. she said no): sends straight to `flags[flag]`. */
  flag?: string;
}

export interface QuizQuestion {
  q: string;
  help?: string;
  /** For two-axis quizzes: which axis this question's points count toward. */
  axis?: "x" | "y";
  options: QuizOption[];
}

/**
 * Two-axis scoring (e.g. attachment anxiety × avoidance). Each axis total is compared
 * with its cut-off (high = total ≥ cut) and the pair picks one of four results.
 */
export interface QuizAxes {
  cut: { x: number; y: number };
  cells: { lowLow: string; highLow: string; lowHigh: string; highHigh: string };
}

export interface QuizTool {
  kind: "quiz";
  id: string;
  name: string;
  /** One line under the tool name. */
  intro: string;
  questions: QuizQuestion[];
  /** Score ranges (inclusive) → result id. Scores are the sum of the chosen points. */
  bands: { min: number; max: number; result: string }[];
  /** When set, results come from the two axis totals instead of `bands`. */
  axes?: QuizAxes;
  /** flag → result id, checked in this order before the score. */
  flags?: { flag: string; result: string }[];
  results: ToolResult[];
  /** How the score works, shown under the result. */
  method: string;
  /** When set, the result card shows the total under this label, e.g. "Readiness score" → "9 of 16". Single-total quizzes only. */
  scoreLabel?: string;
  next?: ToolNext;
}

export interface DecisionNode {
  id: string;
  q: string;
  help?: string;
  /** `next` is another node id, or "result:<id>". */
  options: { label: string; next: string }[];
}

export interface DecisionTool {
  kind: "decision";
  id: string;
  name: string;
  intro: string;
  start: string;
  nodes: DecisionNode[];
  results: ToolResult[];
  method: string;
  next?: ToolNext;
}

export interface CalcInput {
  id: string;
  label: string;
  help?: string;
  type: "number" | "select";
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** null leaves an optional number field empty. */
  default: number | null;
  /** For selects: value is a number the formula reads. */
  options?: { label: string; value: number }[];
}

/** Calculators are fixed formulas implemented in the renderer; the data only names one. */
export type Formula = "ageRule" | "datesToRelationship" | "breakupRecovery" | "engagementTiming" | "ringBudget" | "talkingStage" | "heightOdds";

export interface CalculatorTool {
  kind: "calculator";
  id: string;
  name: string;
  intro: string;
  formula: Formula;
  inputs: CalcInput[];
  /** Results the formula can point to (by id), each with the honest framing. */
  results: ToolResult[];
  method: string;
  next?: ToolNext;
}

export interface GeneratorItem {
  text: string;
  /** Filter values this item belongs to. Items without a value for a filter match any choice. */
  tags: string[];
  /** Why it works, one short line. */
  why?: string;
  /** Catalog group id (see GeneratorTool.catalog). */
  group?: string;
  /**
   * Practice mode: the situation or her line that `text` answers. The tool shows the setup
   * first and reveals `text` on a click, so the reader can try a line of his own; the
   * catalog below shows both.
   */
  setup?: string;
}

/**
 * The full list, rendered on the server below the tool: grouped by the moments people
 * search for, so every item is readable (and indexable) without using the tool.
 */
export interface GeneratorCatalog {
  /** Section heading, e.g. "All 80 flirty texts, by moment". */
  title: string;
  intro?: string;
  /** Group by an existing filter's values instead of item.group. */
  groupBy?: string;
  /** heading = the searched phrase (H3); label = the short jump-chip text. */
  groups: { id: string; heading: string; label?: string; intro?: string }[];
}

export interface GeneratorTool {
  kind: "generator";
  id: string;
  name: string;
  intro: string;
  filters: { id: string; label: string; options: { value: string; label: string }[] }[];
  items: GeneratorItem[];
  /** How many to show at once. */
  show: number;
  /** Items are things to send or say: offer a copy button. */
  copyable: boolean;
  /** Shown under the list. */
  note: string;
  next?: ToolNext;
  catalog?: GeneratorCatalog;
  chapter: string;
}

export interface CheckerRule {
  id: string;
  /** Regex source tested against the text (case-insensitive), or a length rule. */
  test: { pattern?: string; minChars?: number; maxChars?: number; minMatches?: number };
  /** true: the rule passing is good (e.g. "mentions a specific plan"); false: passing is a problem. */
  good: boolean;
  weight: number;
  label: string;
  fix: string;
}

export interface CheckerTool {
  kind: "checker";
  id: string;
  name: string;
  intro: string;
  input: { label: string; placeholder: string; maxLength: number };
  rules: CheckerRule[];
  /** Score bands (0–100) → result id. */
  bands: { min: number; max: number; result: string }[];
  results: ToolResult[];
  method: string;
  next?: ToolNext;
}

/* ---------- decoder: "what does it mean when she says…" ---------- */

/** One reading of a phrase: the same fields as a result, without id/tone (the engine adds them). */
/** One reading of a phrase. Its own `next` wins over the phrase guide (`href`) and the tool's next step. */
export type Reading = Omit<ToolResult, "id" | "tone">;

export type ReadingKey = "warm" | "unsure" | "no";

export interface DecoderPhrase {
  id: string;
  /** What she said, as she'd type it: "I'm busy this week". */
  say: string;
  /** Catalog group id. */
  group: string;
  /** One or two sentences: what it usually means, before any context. */
  usually: string;
  /** The phrase means one thing whatever the context (e.g. "I have a boyfriend"). */
  fixed?: ReadingKey;
  readings: Partial<Record<ReadingKey, Reading>>;
  /** A guide that covers this phrase in depth. */
  href?: string;
}

export interface DecoderQuestion {
  id: string;
  q: string;
  help?: string;
  options: { label: string; points: number }[];
}

export interface DecoderTool {
  kind: "decoder";
  id: string;
  name: string;
  intro: string;
  groups: { id: string; heading: string; label?: string; intro?: string }[];
  phrases: DecoderPhrase[];
  /** Asked after the phrase; points add up to the reading. */
  questions: DecoderQuestion[];
  /** score ≥ warm → warm; score ≤ no → no; otherwise unsure. */
  cut: { warm: number; no: number };
  method: string;
  next?: ToolNext;
  /** Server-rendered list of every phrase, grouped. `labels` rename the two lines under each phrase (default: a good sign / a no). */
  catalog: { title: string; intro?: string; labels?: { warm: string; no: string } };
}

/* ---------- sendcheck: "should I send this text?" ---------- */

export interface SendRule {
  id: string;
  /** stop: don't send it now; edit: fix before sending; good: a strength worth keeping. */
  kind: "stop" | "edit" | "good";
  label: string;
  fix: string;
  /** Every condition given must hold for the rule to fire. */
  test: {
    /** Regex source tested against the draft (case-insensitive). */
    pattern?: string;
    minMatches?: number;
    /** Fires when this pattern is absent from the draft. */
    absent?: string;
    minChars?: number;
    maxChars?: number;
    /** Draft is more than this many times longer than her last message (needs her message). */
    longerThanHers?: number;
    /** A context answer in range (inclusive). */
    context?: { id: string; min?: number; max?: number }[];
  };
}

export interface SendCheckTool {
  kind: "sendcheck";
  id: string;
  name: string;
  intro: string;
  input: { label: string; placeholder: string; maxLength: number };
  her: { label: string; placeholder: string; maxLength: number };
  context: { id: string; label: string; options: { label: string; value: number }[] }[];
  rules: SendRule[];
  /** Result ids: "wait" (a stop rule fired), "send" (no edits), "edit" (1–2 edits), "rewrite" (3+). */
  results: ToolResult[];
  method: string;
  next?: ToolNext;
}

/* ---------- chat: who is carrying the conversation ---------- */

export interface ChatTool {
  kind: "chat";
  id: string;
  name: string;
  intro: string;
  /** Result ids: balanced, leaning, you-carry, she-carries, cooling, thin. */
  results: ToolResult[];
  /** The no-export version: five questions scored to the same results. */
  manual: { intro: string };
  method: string;
  next?: ToolNext;
}

/* ---------- ladder: a day-by-day exposure plan ---------- */

export interface LadderStep {
  text: string;
  level: number;
  /** Setting values this step fits; none = any setting. */
  tags: string[];
  why?: string;
}

export interface LadderTool {
  kind: "ladder";
  id: string;
  name: string;
  intro: string;
  levels: { n: number; label: string; heading: string; intro?: string }[];
  settings: { value: string; label: string }[];
  steps: LadderStep[];
  /** Days in the plan, and how many days each level gets before moving up. */
  days: number;
  perLevel: number;
  chapter: string;
  note: string;
  catalog: { title: string; intro?: string };
  next?: ToolNext;
}

/* ---------- lookup: pick one entry (a term, a situation) and get its answer ---------- */

export interface LookupEntry {
  id: string;
  /** What the reader picks: "Soft no", "Left on read". */
  label: string;
  /** Catalog group id. */
  group: string;
  /** The answer in one line; shown in the full list under the tool. */
  short: string;
  /** The answer card: verdict = what it means, move = what to do with it. */
  title: string;
  verdict: string;
  move: string;
  /** Optional exact words to adapt. */
  say?: string;
  /** Book chapter the entry comes from, e.g. "11.3". Optional: an entry with no chapter sends the reader to its href or the tool's `next`. */
  chapter?: string;
  tone?: Tone;
  /** A guide that covers this entry in depth. */
  href?: string;
  /** Words for the href link; default "the full guide to this one". */
  hrefLabel?: string;
}

export interface LookupTool {
  kind: "lookup";
  id: string;
  name: string;
  intro: string;
  /** The words around a pick: what was picked ("Term"), the eyebrow over the answer, the label over the move, the source line and the "pick again" button. */
  labels: { picked: string; result: string; move: string; source: string; again: string };
  groups: { id: string; heading: string; label?: string; intro?: string }[];
  entries: LookupEntry[];
  method: string;
  next?: ToolNext;
  /** Server-rendered list of every entry, grouped. */
  catalog: { title: string; intro?: string };
}

/* ---------- checklist: tick items off, progress saved in the browser ---------- */

export interface ChecklistItem {
  id: string;
  text: string;
  /** One short line: why it is on the list. */
  why?: string;
  /** Book chapter that covers it, e.g. "6.1". */
  chapter?: string;
  /** Setting values this item fits; none = every setting. */
  tags?: string[];
}

export interface ChecklistGroup {
  id: string;
  heading: string;
  intro?: string;
  items: ChecklistItem[];
}

export interface ChecklistTool {
  kind: "checklist";
  id: string;
  name: string;
  intro: string;
  /** Optional choice above the list; items tagged for another choice are left out. The first option shows everything. */
  setting?: { label: string; options: { value: string; label: string }[] };
  groups: ChecklistGroup[];
  /** Share of the listed items ticked (0–100, rounded down) → result id. */
  bands: { min: number; max: number; result: string }[];
  results: ToolResult[];
  /** Plural noun for the progress line: "tasks", "items". */
  unit: string;
  /** Shown under the list. */
  note: string;
  /** How the result is worked out, shown under the result. */
  method: string;
  next?: ToolNext;
}

export type Tool = QuizTool | DecisionTool | CalculatorTool | GeneratorTool | CheckerTool | DecoderTool | SendCheckTool | ChatTool | LadderTool | LookupTool | ChecklistTool;
