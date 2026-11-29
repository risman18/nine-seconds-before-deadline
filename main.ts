// nine-seconds-before-deadline — main.ts
//
// Reads POST.json from the repository root (the bot dir), validates that it
// names a real X status post, then copies it to the output dir so the grader
// can find the entered post at /output/POST.json.
// Standard library only; no network access, nothing installed.
//
// A POST.json is valid when it is a JSON object with a `url` string matching
// the X status-post shape:
//
//   https://x.com/<handle>/status/<digits>
//
// The twitter.com host and the www./mobile. prefixes are accepted, as is the
// /i/web/status/<id> form. Anything else is rejected: the program prints a
// clear error to stderr and exits non-zero WITHOUT writing an output file,
// so a placeholder or malformed POST.json can never be submitted as an entry.
//
// Env:
//   MAKEFUN_BOT_DIR    - repository root (default "/bot")
//   MAKEFUN_OUTPUT_DIR - output directory (default "/output")
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const STATUS_URL =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:[A-Za-z0-9_]+\/status|i\/web\/status)\/(\d+)$/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function readPostUrl(src: string): string {
  let raw: string;
  try {
    raw = readFileSync(src, "utf8");
  } catch {
    fail(`cannot read ${src}`);
  }

  let data: unknown;
  try {
    data = JSON.parse(raw!);
  } catch {
    fail(`${src} is not valid JSON`);
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    fail(`${src} must be a JSON object with a "url" field`);
  }

  const url = (data as Record<string, unknown>).url;
  if (typeof url !== "string") {
    fail(`${src} must contain a "url" string`);
  }

  if (!STATUS_URL.test(url)) {
    fail(
      `invalid post URL ${JSON.stringify(url)}: expected ` +
        `https://x.com/<handle>/status/<id>`,
    );
  }

  return url;
}

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = join(botDir, "POST.json");
const dest = join(outputDir, "POST.json");

const url = readPostUrl(src);

mkdirSync(outputDir, { recursive: true });
copyFileSync(src, dest);
console.log(`Entering post ${url}`);
console.log(`Copied ${src} -> ${dest}`);
