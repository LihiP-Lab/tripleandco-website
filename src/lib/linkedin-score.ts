// The 2027 LinkedIn Score: 5 dimensions, 4 questions each, 0 / 2 / 5 points.
// Shared by the page component and the lead-notification API route.

export const POINTS = [0, 2, 5] as const;
export const LEVELS = ["Missing", "Basic", "Advanced"] as const;
export const QUESTION_COUNT = 20;

export type AgentId =
  | "camille"
  | "vega"
  | "rex"
  | "zara"
  | "nova"
  | "atlas"
  | "sage"
  | "lumen";

export const AGENTS: Record<AgentId, { name: string; role: string }> = {
  camille: { name: "Camille", role: "Brand Voice Generator" },
  vega: { name: "Vega", role: "Art Director" },
  rex: { name: "Rex", role: "Growth Campaign Strategist" },
  zara: { name: "Zara", role: "Social Media Commander" },
  nova: { name: "Nova", role: "Content Research Analyst" },
  atlas: { name: "Atlas", role: "Performance Analytics Agent" },
  sage: { name: "Sage", role: "Content Repurposing Engine" },
  lumen: { name: "Lumen", role: "Video and Motion Director" },
};

export type Question = {
  title: string;
  ask: string;
  /** Optional phrase inside `ask` that links to another page. */
  link?: { text: string; href: string };
  options: [string, string, string];
  agent: AgentId;
};

export type Dimension = {
  name: string;
  sub: string;
  /** Shown on the result when this is the weakest dimension. */
  weak: string;
  questions: Question[];
};

export const DIMENSIONS: Dimension[] = [
  {
    name: "Rhythm",
    sub: "How often you show up, and how reliably.",
    weak: "You show up unevenly. A planned quarter fixes this first, and everything else builds on it.",
    questions: [
      { title: "Cadence", ask: "How often does your company page post?", options: ["Less than one post a week", "1 to 2 posts a week", "3 or more posts a week"], agent: "zara" },
      { title: "Consistency", ask: "Did the page go silent at any point last quarter?", options: ["Gaps of two weeks or more", "One or two silent weeks", "No silent week"], agent: "zara" },
      { title: "Planning", ask: "How far ahead is your content decided?", options: ["We decide the same week", "We have a monthly plan", "Q1 2027 is mapped to launches and events"], agent: "rex" },
      { title: "Speed", ask: "Something happens in your market. How fast can you post about it?", options: ["Approval takes over a week", "A few days", "Live within 24 hours"], agent: "sage" },
    ],
  },
  {
    name: "Voices",
    sub: "Who speaks for the company, beyond the page.",
    weak: "The company page speaks alone. Buyers follow people, so your leaders are the fastest gain.",
    questions: [
      { title: "CEO", ask: "Does your CEO post?", options: ["Silent, or reshares only", "Monthly, or in corporate language", "Weekly, in their own voice"], agent: "camille" },
      { title: "Leaders", ask: "Who else speaks, besides the CEO?", options: ["Nobody", "One other leader, occasionally", "Two or more, at least twice a month each"], agent: "camille" },
      { title: "Team", ask: "What do employees do with your content?", options: ["Nothing visible", "Likes and reshares", "They write their own posts about the work"], agent: "sage" },
      { title: "Conversation", ask: "What happens in the comments?", options: ["Comments go unanswered", "We answer on our own posts", "We answer, and our leaders comment on buyers' and peers' posts weekly"], agent: "zara" },
    ],
  },
  {
    name: "Substance",
    sub: "Whether the feed is worth following.",
    weak: "Your feed could belong to anyone in your category. This is where the human spark goes in.",
    questions: [
      { title: "Cover the logo", ask: "Cover the logo on your last post. Would people know it is yours?", options: ["It could be any company in our category", "They would know by the design only", "They would know by the voice and the ideas"], agent: "camille" },
      { title: "Point of view", ask: "What do your posts say?", options: ["Announcements only", "An occasional opinion", "A third of our posts take a position on the market"], agent: "nova" },
      { title: "Format range", ask: "Which formats did you post in the last month?", options: ["One format", "Two formats", "Video, carousel and text"], agent: "lumen" },
      { title: "Real work", ask: "What do your visuals show?", options: ["Stock and generic AI visuals", "A mix", "Real product, people and work in most posts"], agent: "vega" },
    ],
  },
  {
    name: "Beyond LinkedIn",
    sub: "Where the attention goes next.",
    weak: "LinkedIn works alone, with nowhere to send people and no line to pipeline.",
    questions: [
      { title: "Video home", ask: "Do you have an active YouTube channel?", options: ["No channel, or abandoned", "Occasional uploads", "A new video at least monthly"], agent: "lumen" },
      { title: "Second channel", ask: "Where else are you present?", options: ["LinkedIn only", "An account exists, but it is inactive", "Active where our buyers are"], agent: "sage" },
      { title: "Destination", ask: "Where do your posts send people?", options: ["Nowhere, there is no next step", "To the homepage", "To a page built for that topic, with one clear action"], agent: "rex" },
      { title: "Pipeline", ask: "What do you report on?", options: ["Followers and likes", "Clicks and leads", "We can name deals LinkedIn touched this quarter"], agent: "atlas" },
    ],
  },
  {
    name: "AI Visibility",
    sub: "What AI engines say when a buyer asks.",
    weak: "When a buyer asks an AI engine about your category, you are rarely named. This is your fastest gain.",
    questions: [
      { title: "Named", ask: "Ask three AI engines for the best vendors in your category. How many name you?", options: ["None", "One", "Two or more"], agent: "nova" },
      { title: "Accurate", ask: "Ask an AI engine what your company does. Is it right?", options: ["Wrong, or it does not know", "Right, but vague or outdated", "Correct and current"], agent: "camille" },
      { title: "Readable", ask: "Run your site through the AI Visibility Checker. What is the score?", link: { text: "AI Visibility Checker", href: "/ai-visibility-checker" }, options: ["Below 40", "40 to 69", "70 or more"], agent: "nova" },
      { title: "People", ask: "Ask an AI engine who leads your company. What does it say?", options: ["It does not know", "It names the CEO only", "It names our leaders and what they are known for"], agent: "nova" },
    ],
  },
];

export const BANDS = [
  { min: 80, name: "Leading", line: "Your feed is the one buyers and AI engines both point to. The work now is keeping it there." },
  { min: 60, name: "Distinct", line: "People would recognise you without the logo. One or two weak dimensions hold the rest back." },
  { min: 40, name: "Active", line: "You post regularly, but the feed could belong to anyone in your category." },
  { min: 0, name: "Present", line: "You have a page, not a presence. Buyers who look you up find very little." },
] as const;

/** Answers are level indexes (0, 1, 2) or null when unanswered. */
export type Answers = (number | null)[];

export function dimensionScore(answers: Answers, dim: number): number {
  return answers
    .slice(dim * 4, dim * 4 + 4)
    .reduce<number>((s, v) => s + (v === null ? 0 : POINTS[v]), 0);
}

export function totalScore(answers: Answers): number {
  return DIMENSIONS.reduce((s, _, i) => s + dimensionScore(answers, i), 0);
}

export function bandFor(score: number) {
  return BANDS.find((b) => score >= b.min) ?? BANDS[BANDS.length - 1];
}

export function weakestDimension(answers: Answers): number {
  const sums = DIMENSIONS.map((_, i) => dimensionScore(answers, i));
  return sums.indexOf(Math.min(...sums));
}

/** 20 characters, one level index per question, e.g. "2120…". */
export function encodeAnswers(answers: Answers): string {
  return answers.map((v) => (v === null ? "0" : String(v))).join("");
}

export function decodeAnswers(code: string): number[] | null {
  if (!/^[012]{20}$/.test(code)) return null;
  return code.split("").map(Number);
}
