// Boost make.fun's newest posts on X — make.fun entry.
//
// The entry itself is the X posts by @74gennaixdhy (each a quote of, or a
// direct reply to, a different @makefunai pool post, liked from the same
// account), named in POSTS.json at this repository's root.
//
// This program is the entrypoint the grader runs (node22, no network,
// stdlib only). It reads POSTS.json next to itself, validates its shape
// ({"posts": ["https://x.com/<handle>/status/<id>", ...], 1-4 posts}),
// and writes an identical, deterministic copy to
// $MAKEFUN_OUTPUT_DIR/posts.json (mode 0644).
//
// It deliberately performs no network call and no model call: the scored
// work is the X posts themselves, which were made by a human-operated
// browser session on the entrant's own public X account.

import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");

const raw = readFileSync(postsPath, "utf-8");
const data: unknown = JSON.parse(raw);

if (
  typeof data !== "object" ||
  data === null ||
  !Array.isArray((data as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must be an object with a 'posts' array");
}
const posts = (data as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must name 1 to 4 posts");
}
const seen = new Set<string>();
for (const [index, post] of posts.entries()) {
  if (typeof post !== "string" || !/^https:\/\/(x\.com|twitter\.com)\/\S+\/status\/\d+$/.test(post)) {
    throw new Error(`Invalid post URL in POSTS.json at index ${index}: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`Duplicate post URL in POSTS.json at index ${index}: ${post}`);
  }
  seen.add(post);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outPath = join(outputDir, "posts.json");
writeFileSync(outPath, JSON.stringify({ posts }, null, 2) + "\n", "utf-8");
chmodSync(outPath, 0o644);
console.log(`Wrote ${posts.length} post(s) to ${outPath}`);
