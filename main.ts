// Round fourteen, daily Boost X on make.fun (29 Dec 2026 opening).
// Validates POSTS.json before it is submitted.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.env.MAKEFUN_BOT_DIR ?? '.';
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function bad(reason: string): never {
  console.error(`r14: ${reason}`);
  process.exit(1);
}

let doc: { posts?: unknown };
try {
  doc = JSON.parse(readFileSync(join(dir, 'POSTS.json'), 'utf8'));
} catch {
  bad('POSTS.json not readable');
}

const posts = doc.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) bad('need 1..4 posts');

const re = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const ids = new Set<string>(); // ids accepted
const keep: string[] = [];
let who = '';

for (const p of posts) {
  if (typeof p !== 'string') bad('entry not a string');
  const link = p.trim();
  const m = re.exec(link);
  if (!m) bad(`not a status URL: ${link}`);
  if (!who) who = m[1].toLowerCase();
  if (m[1].toLowerCase() !== who) bad('authors differ');
  if (ids.has(m[2])) bad('duplicate id');
  ids.add(m[2]);
  keep.push(link);
}

if (who === 'makefunai') bad('pool account cannot enter');

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'POSTS.json'), JSON.stringify({ posts: keep }, null, 2) + '\n');
console.log(`r14 ok ${keep.length} @${who}`);
