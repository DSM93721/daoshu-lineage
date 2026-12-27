// Deterministic English tokenisation, conservative stemming, and BM25 helpers.
// No external dependencies. Used only for the within-question reranking pilot.

export const STOPWORDS = new Set(`
a an the and or but if then than that this these those of to in on at by for from with without into onto over under
is are was were be been being am do does did doing have has had having
i you he she it we they me him her us them my your his its our their
as not no nor so too very can could should would will shall may might must
who whom whose which what when where why how
about above across after against along among around before behind below beneath beside between beyond during except
through throughout toward towards up down out off again further once here there
also any both each few more most other some such only own same just now
`.trim().split(/\s+/));

const WORD_RE = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

function basic(word) {
  let w = word.toLowerCase().replace(/[’']s$/, "").replace(/[’']/g, "");
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && w.endsWith("es") && /(s|x|z|ch|sh)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 5 && w.endsWith("ly")) return w.slice(0, -2);
  return w;
}

export function tokensRaw(text) {
  return (String(text).match(WORD_RE) || []).map((w) => w.toLowerCase().replace(/[’']/g, ""));
}

export function tokens(text) {
  return tokensRaw(text).filter((w) => w.length > 1 && !STOPWORDS.has(w)).map(basic).filter((w) => w.length > 1);
}

export function normalizeEntity(text) {
  return String(text)
    .toLowerCase()
    .replace(/[’']s\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function stem(word) {
  return basic(String(word).toLowerCase());
}

const CAP_WORD = "[A-Z][A-Za-z0-9'’\\-]*";
const CONNECTOR = "(?:of|the|and|de|van|von|da|del|la|le|for|in|on|at|&)";
const PHRASE_RE = new RegExp(`(?:${CAP_WORD}|${CONNECTOR})(?:\\s+(?:${CAP_WORD}|${CONNECTOR}))*`, "g");

const LEADING_NOISE = new Set(`
The This These Those He She It They We I You His Her Its Their Our Your A An In On At By For From With As Although
Because Before After During When While However Also According Born There Here That These Those But And Or If Then
Who Whom Whose What When Where Why How
`.trim().split(/\s+/));

const EDGE_CONNECTORS = new Set(["of", "the", "and", "de", "van", "von", "da", "del", "la", "le", "for", "in", "on", "at", "&"]);

// Capitalisation heuristic for named entities. It is deliberately simple and deterministic;
// errors are part of the method's measured behaviour rather than hidden.
export function extractEntities(text) {
  const out = new Set();
  const s = String(text).replace(/[’]/g, "'");
  for (const match of s.matchAll(PHRASE_RE)) {
    let words = match[0].trim().split(/\s+/);
    while (words.length && EDGE_CONNECTORS.has(words[0].toLowerCase())) words.shift();
    while (words.length && EDGE_CONNECTORS.has(words[words.length - 1].toLowerCase())) words.pop();
    while (words.length && LEADING_NOISE.has(words[0])) words.shift();
    if (!words.length) continue;
    // Stop at a leading sentence-initial noise word absorbed into a real phrase.
    const consumed = words.length;
    if (consumed === 1) {
      const w = words[0].toLowerCase();
      if (w.length < 2 || ["he", "she", "it", "they", "we", "i", "you", "his", "her", "its", "their", "this", "that", "there"].includes(w)) continue;
    }
    const ent = normalizeEntity(words.join(" "));
    if (ent.length >= 2) out.add(ent);
  }
  return out;
}
