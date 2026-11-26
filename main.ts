// Hearth & Ledger — hand-in program for the make.fun household budget site.
//
// This program runs on Node 22 with the standard library only. It takes the
// site in app/ and the screenshots in screenshots/ from beside this file,
// copies them into the output directory, and writes dossier.json there with
// the kit's vendored buildDossier helper. The grader runs it twice and the
// two runs must produce identical bytes, so there is no clock, random, or
// network input anywhere in this file.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from an empty output directory so a stale file from an earlier run
// can never leak into the submission.
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });

mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

// The caps match the gate's own limits: at most 4 screenshots of 256 KiB,
// at most 993 files / 16 MiB under app/, and the dossier text capped at
// 160 KiB so the judge's view stays readable.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
