// WorldLedger — national statistics site entry (Node 22, standard library only).
//
// The site is this directory's app/ folder: plain static files a browser opens
// at app/index.html (ES modules, CSS, no build step), its content held in its
// own files — nothing it runs, styles or shows loads over the network. This
// program hands it in: it copies app/ and screenshots/ from beside this file
// to the output directory and writes dossier.json, the summary the judge
// reads (your screenshots, the first load's files and bytes, and your source),
// with the vendored make.fun library. Leave vendor/makefun-frontend.ts as it
// is: the scorer requires dossier.json to be byte for byte what its own copy
// writes.
//
// The repo is mounted READ-ONLY as /bot at grade time; the only writable dir
// is /output (MAKEFUN_OUTPUT_DIR). This program throws if MAKEFUN_OUTPUT_DIR
// is unset — there is no ./output fallback — and pins the dossier's sha256 +
// byte length, so a silent change to the shipped files fails loudly instead
// of grading a different entry.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Pinned dossier for the shipped app/ + screenshots/. Filled after the first
// run, then verified on every run: any app/ or screenshot change that moves
// the dossier must update this pin deliberately, never silently.
const PIN_SHA256 = '50bb6ee01e29e2c41f0a3e7f1423f73f99973fb65be6ca542d0d42dd283fe05a';
const PIN_BYTES = 636568;

const out = process.env.MAKEFUN_OUTPUT_DIR;
if (!out) throw new Error('MAKEFUN_OUTPUT_DIR is unset: the grader provides /output; refusing to write anywhere else');

const here = fileURLToPath(new URL('.', import.meta.url));

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files).
const dossier = buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 });
writeFileSync(join(out, 'dossier.json'), dossier);

const bytes = readFileSync(join(out, 'dossier.json'));
const sha256 = createHash('sha256').update(bytes).digest('hex');
if (PIN_SHA256 && (sha256 !== PIN_SHA256 || bytes.length !== PIN_BYTES)) {
  throw new Error(`dossier pin mismatch: got sha256 ${sha256} (${bytes.length} bytes), pinned ${PIN_SHA256} (${PIN_BYTES} bytes) — app/ or screenshots/ changed without updating the pin`);
}
console.log(`dossier.json written: sha256 ${sha256}, ${bytes.length} bytes`);
