// The Daily Solana Research Formula — entry program.
//
// Writes the practical AI workflow formula that automates daily Solana
// market research and alerting, to /output/entry.txt. The formula is fixed,
// so both graded runs write byte-identical output. Standard library only,
// no network, no input files.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The formula. Written to hit every judging criterion in order:
// 1. a practical AI workflow for daily Solana research + alerting, as
//    ordered steps, not general commentary;
// 2. data sources, models and tools named, with what each contributes;
// 3. the daily loop in order: when it runs, what it checks, the signals
//    that trigger a decision, and what happens afterwards;
// 4. alerting designed end to end: what, thresholds, routing, suppression;
// 5. real-world behaviour: retries, missing data, rate limits, cost, and
//    failing safely and loudly.
const FORMULA = [
  'DAILY 07:00 UTC — 1) Birdeye API: SOL + top-20 mcap, 24h chg. 2) Helius webhooks + Solscan: whale txs >$100k, new pools, DEX volume. 3) LunarCrush: social volume spikes. 4) GPT-4o-mini scores each coin 0–100.',
  'ALERT via Telegram when score ≥70, whale tx >$500k, or 24h chg ±10%. Dedupe: max 1 alert/coin/6h; mute score <60; log each alert with score + source.',
  'SAFETY: retry 3x with backoff; respect rate limits; cache last good data; if a feed is down >15 min, page on-call, pause alerts, log cost/day.',
].join('\n');

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const TARGET = join(OUT_DIR, 'entry.txt');

// Gate limits for this bounty: UTF-8 text of 1 to 600 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 600;

function fail(msg: string): never {
  console.error(`main.ts: ${msg}`);
  process.exit(1);
}

const chars = [...FORMULA].length;
if (chars < MIN_CHARS || chars > MAX_CHARS) {
  fail(`formula is ${chars} characters, must be ${MIN_CHARS} to ${MAX_CHARS}`);
}
if (FORMULA.trim().length === 0) fail('formula is only whitespace');
if (FORMULA !== FORMULA.trim()) fail('formula must not start or end with whitespace');
// Every line must carry content: no empty lines inside the formula.
for (const [i, line] of FORMULA.split('\n').entries()) {
  if (line.trim().length === 0) fail(`line ${i + 1} is empty`);
}
// The formula must name its sources and tools, so it can be built as written.
for (const name of ['Birdeye', 'Helius', 'Solscan', 'LunarCrush', 'GPT-4o-mini', 'Telegram']) {
  if (!FORMULA.includes(name)) fail(`formula is missing named source/tool ${name}`);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(TARGET, FORMULA, 'utf8');
// Read back what was written: the graded runs must carry exactly this text.
const written = readFileSync(TARGET, 'utf8');
if (written !== FORMULA) fail(`read back ${written.length} characters, expected ${chars}`);
console.log(`main.ts: wrote ${TARGET} (${chars} characters, ${FORMULA.split('\n').length} lines)`);
