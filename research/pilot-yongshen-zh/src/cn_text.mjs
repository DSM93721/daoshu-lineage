// Chinese text helpers for the T2Retrieval pilot. Deterministic bigrams + ASCII words.
import fs from "node:fs";
const STOP = JSON.parse(fs.readFileSync(new URL("./stopwords.json", import.meta.url), "utf8"));
const STOP_CHARS = new Set([...STOP.stop_chars]);
const STOP_BIGRAMS = new Set(STOP.stop_bigrams);
const STOP_ASCII = new Set(STOP.stop_ascii);
const TOKEN_RE = /[\u3400-\u9fff]+|[a-z0-9]+/g;
const HTML_RE = /<[^>]*>/g;

export function norm(s) {
  return String(s || "").replace(HTML_RE, " ").normalize("NFKC").toLowerCase();
}

export function tokenizeCn(s) {
  const out = [];
  for (const m of norm(s).matchAll(TOKEN_RE)) {
    const x = m[0];
    if (/^[a-z0-9]/.test(x)) {
      if (!STOP_ASCII.has(x)) out.push(x);
    } else if (x.length === 1) {
      if (!STOP_CHARS.has(x)) out.push(x);
    } else {
      for (let i = 0; i < x.length - 1; i++) {
        const b = x.slice(i, i + 2);
        if (STOP_BIGRAMS.has(b) || (STOP_CHARS.has(b[0]) && STOP_CHARS.has(b[1]))) continue;
        out.push(b);
      }
    }
  }
  return out;
}

export function normMatch(s) {
  return norm(s).replace(/[^\u3400-\u9fffa-z0-9]/g, "");
}

export function titleCore(title) {
  return String(title || "").replace(/\s*[（(【\[][^）)】\]]*[）)】\]]\s*$/, "").trim();
}

export function trigrams(s) {
  const out = new Set();
  for (const m of norm(s).matchAll(TOKEN_RE)) {
    const x = m[0];
    if (/^[a-z0-9]/.test(x)) {
      if (x.length >= 3 && !STOP_ASCII.has(x)) out.add(x);
    } else if (x.length >= 3) {
      for (let i = 0; i <= x.length - 3; i++) {
        const tri = x.slice(i, i + 3);
        if ([...tri].some((c) => STOP_CHARS.has(c))) continue;
        if (STOP_BIGRAMS.has(tri.slice(0, 2)) || STOP_BIGRAMS.has(tri.slice(1))) continue;
        out.add(tri);
      }
    } else if (x.length === 2) {
      if (![...x].some((c) => STOP_CHARS.has(c))) out.add(x);
    }
  }
  return out;
}

export function questionTrigrams(question) {
  return trigrams(question);
}
