// Loads the static JSON produced by pipeline/build_data.py.
// Everything lives under /data, so the site needs no server.

const BASE = `${import.meta.env.BASE_URL}data`;

let indexPromise = null;
const shardCache = new Map();

export function loadIndex() {
  if (!indexPromise) {
    indexPromise = Promise.all([
      fetch(`${BASE}/index.json`).then((r) => {
        if (!r.ok) throw new Error('Could not load the word list.');
        return r.json();
      }),
      fetch(`${BASE}/meta.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ]).then(([words, meta]) => ({ words, set: new Set(words), meta }));
    indexPromise.catch(() => {
      indexPromise = null;
    });
  }
  return indexPromise;
}

export function prefixOf(word, n = 2) {
  const p = (word + '_'.repeat(n)).slice(0, n);
  return [...p].map((c) => (c >= 'a' && c <= 'z' ? c : '_')).join('');
}

// Busy prefixes are split into longer ones at build time; meta.shards lists
// them all, so pick the longest one that matches.
function shardFor(word, shards) {
  if (!shards?.length) return prefixOf(word);
  for (let n = 6; n >= 2; n--) {
    const p = prefixOf(word, n);
    if (shards.includes(p)) return p;
  }
  return prefixOf(word);
}

export async function loadWord(word) {
  const { meta } = await loadIndex();
  const p = shardFor(word, meta?.shards);
  if (!shardCache.has(p)) {
    shardCache.set(
      p,
      fetch(`${BASE}/words/${p}.json`).then((r) => (r.ok ? r.json() : {})),
    );
  }
  const shard = await shardCache.get(p);
  return shard[word] || null;
}

export function normalize(q) {
  return (q || '')
    .trim()
    .toLowerCase()
    .normalize('NFC')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ');
}

// --- Suggestions -----------------------------------------------------------

function damerau(a, b, max) {
  // Optimal string alignment distance with an early exit above `max`.
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2 = new Array(b.length + 1);
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, prev2[j - 2] + 1);
      }
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j++) prev2[j] = prev[j];
    prev = cur;
  }
  return prev[b.length];
}

/** Words we do have that look like the query: close spellings first, then
 *  words that start the same way or contain it. */
export function suggest(query, words, limit = 8) {
  const q = normalize(query);
  if (!q) return [];
  const max = q.length <= 4 ? 1 : q.length <= 8 ? 2 : 3;
  const scored = [];
  for (const w of words) {
    if (w === q) continue;
    let score = null;
    const d = damerau(q, w, max);
    if (d <= max) score = d;
    else if (q.length >= 3 && w.startsWith(q)) score = max + 0.5 + (w.length - q.length) / 20;
    else if (q.length >= 4 && w.length >= 4 && q.startsWith(w)) score = max + 0.6;
    else if (q.length >= 4 && w.includes(q)) score = max + 1 + (w.length - q.length) / 20;
    if (score !== null) scored.push([score, w]);
  }
  scored.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length || a[1].localeCompare(b[1]));
  return scored.slice(0, limit).map(([, w]) => w);
}

/** Autocomplete: words starting with the typed letters. */
export function completions(query, words, limit = 6) {
  const q = normalize(query);
  if (q.length < 2) return [];
  // binary search the sorted list for the first word >= q
  let lo = 0;
  let hi = words.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (words[mid] < q) lo = mid + 1;
    else hi = mid;
  }
  const out = [];
  for (let i = lo; i < words.length && out.length < limit; i++) {
    if (!words[i].startsWith(q)) break;
    out.push(words[i]);
  }
  return out;
}

export function wiktionaryUrl(word) {
  return `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}#English`;
}
