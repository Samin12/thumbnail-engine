#!/usr/bin/env node

import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  existsSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { execSync } from "node:child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PKG_ROOT = join(__dirname, "..");
const TARGET = process.cwd();

// ── Helpers ──────────────────────────────────────────────

function copyFile(src, dest, label) {
  const srcPath = join(PKG_ROOT, src);
  const destPath = join(TARGET, dest);
  if (!existsSync(srcPath)) {
    console.log(`  SKIP  ${label} (not found in package)`);
    return false;
  }
  mkdirSync(dirname(destPath), { recursive: true });
  copyFileSync(srcPath, destPath);
  console.log(`  OK    ${label}`);
  return true;
}

function copyIfMissing(src, dest, label) {
  const destPath = join(TARGET, dest);
  if (existsSync(destPath)) {
    console.log(`  SKIP  ${label} (already exists)`);
    return false;
  }
  return copyFile(src, dest, label);
}

function tryExec(cmd) {
  try {
    execSync(cmd, { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

// ── Main ─────────────────────────────────────────────────

console.log("");
console.log("  Thumbnail Engine");
console.log("  ================");
console.log("  YouTube thumbnail skill for Claude Code (Higgsfield MCP)");
console.log("");

// 1. Install skill files
console.log("  Installing skill files...");
console.log("");

const SKILL = ".claude/skills/youtube-thumbnail";

copyFile(`${SKILL}/SKILL.md`, `${SKILL}/SKILL.md`, "SKILL.md");
copyFile(
  `${SKILL}/scripts/generate_thumbnail.py`,
  `${SKILL}/scripts/generate_thumbnail.py`,
  "scripts/generate_thumbnail.py"
);
copyFile(
  `${SKILL}/scripts/search_examples.py`,
  `${SKILL}/scripts/search_examples.py`,
  "scripts/search_examples.py"
);
copyFile(
  `${SKILL}/scripts/combine_thumbnails.py`,
  `${SKILL}/scripts/combine_thumbnails.py`,
  "scripts/combine_thumbnails.py"
);
copyFile(
  `${SKILL}/assets/headshots/README.md`,
  `${SKILL}/assets/headshots/README.md`,
  "assets/headshots/README.md"
);

// 2. Copy template files (don't overwrite existing)
console.log("");
console.log("  Setting up project files...");
console.log("");

copyIfMissing(".env.example", ".env.example", ".env.example");
copyIfMissing("CLAUDE.md.example", "CLAUDE.md.example", "CLAUDE.md.example");
copyIfMissing("requirements.txt", "requirements.txt", "requirements.txt");

// 3. Install Python dependencies
console.log("");
console.log("  Installing Python dependencies...");

const packages =
  '"Pillow>=10.0.0" "pillow-avif-plugin>=1.4.0" "google-genai>=1.0.0"';

if (tryExec(`pip3 install ${packages}`)) {
  console.log("  OK    Python packages installed");
} else if (tryExec(`pip install ${packages}`)) {
  console.log("  OK    Python packages installed");
} else {
  console.log("  SKIP  Auto-install failed. Run manually:");
  console.log("        pip install -r requirements.txt");
}

// 4. Next steps
console.log("");
console.log("  =========================================");
console.log("  Done! Three things left to do:");
console.log("  =========================================");
console.log("");
console.log("  1. Connect the Higgsfield MCP server to Claude Code:");
console.log("     # https://higgsfield.ai — this is the image engine");
console.log("     # (optional fallback: add GEMINI_API_KEY to .env)");
console.log("");
console.log("  2. Customize for your channel:");
console.log("     cp CLAUDE.md.example CLAUDE.md");
console.log("     # Edit with your name and style preferences");
console.log("");
console.log("  3. Add your headshot photo:");
console.log(
  "     # Drop a PNG or JPG into .claude/skills/youtube-thumbnail/assets/headshots/"
);
console.log("");
console.log("  Then open Claude Code here and type:");
console.log("     /youtube-thumbnail");
console.log("");
