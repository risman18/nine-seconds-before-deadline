// nine-seconds-before-deadline — main.ts
//
// Copies POST.json from the repository root (the bot dir) to the output dir.
// Standard library only; no network access, nothing installed.
//
// Env:
//   MAKEFUN_BOT_DIR    - repository root (default "/bot")
//   MAKEFUN_OUTPUT_DIR - output directory (default "/output")
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = join(botDir, "POST.json");
const dest = join(outputDir, "POST.json");

mkdirSync(outputDir, { recursive: true });
copyFileSync(src, dest);
console.log(`Copied ${src} -> ${dest}`);
