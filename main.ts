// Three passes, in the brief's order, each over the whole text:
// keys first, then emails on what the keys left, then cards on
// what both left. The order is the point — a key inside an email
// breaks the email, and a card glued to an email's last letter
// becomes a card once the email is [EMAIL]. The patterns are the
// brief's own, read as JavaScript reads them: no word boundary
// for keys or emails, ASCII \b and \d for cards, case-sensitive
// key prefixes. The file is read whole as UTF-8 (at most 4 MiB),
// so no multi-byte character is ever cut in half, and every byte
// outside a match — CRs, trailing spaces, a missing final line
// end — comes back exactly as it went in.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const KEYS = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAILS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARDS = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const name = readdirSync(inDir)[0];
const text = readFileSync(join(inDir, name), "utf8");
let clean = text;
if (clean.includes("_")) clean = clean.replace(KEYS, "[KEY]");
if (clean.includes("@")) clean = clean.replace(EMAILS, "[EMAIL]");
if (/[0-9]/.test(clean)) clean = clean.replace(CARDS, "[CARD]");
mkdirSync(outDir, { recursive: true });
const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
writeFileSync(join(outDir, outName), clean, "utf8");
