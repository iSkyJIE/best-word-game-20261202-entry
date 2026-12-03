// Word Stall: the hand-in program (Node 22, standard library only). The game is
// this directory's game/ folder — plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library and no network
// request) — and this program hands it in: it copies game/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary
// the judge reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES, buildDossier, type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse
// an entry the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files in game/ or 48 MiB of game files, in all, or a path under
// game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of listRefusals(out)) console.error(`  ${line}`);
  process.exitCode = 1;
}

/**
 * Every plain reason buildDossier would refuse this output, one line each:
 * game/ must be plain files with an index.html under 1 MiB, screenshots/ must
 * hold 1 to 4 real PNG or JPEG files under 256 KiB each. Read-only walk.
 */
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  const countTree = (path: string): { entries: number; bytes: number; index: number } => {
    let entries = 0;
    let bytes = 0;
    let index = -1;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      let listing;
      try {
        listing = readdirSync(rel === '' ? path : join(path, rel), { withFileTypes: true });
      } catch {
        found.push(`dossier: ${path} cannot be read`);
        return { entries, bytes, index };
      }
      for (const e of listing) {
        const p = rel === '' ? e.name : `${rel}/${e.name}`;
        entries += 1;
        const st = lstatSync(join(path, p));
        if (st.isDirectory()) stack.push(p);
        else if (st.isFile()) {
          bytes += st.size;
          if (p === 'index.html') index = st.size;
        } else found.push(`dossier: game/${p} is a symbolic link or special file`);
        if (Buffer.byteLength(p) > GAME_PATH_MAX_BYTES) found.push(`dossier cap: game/${p} path over ${GAME_PATH_MAX_BYTES} bytes`);
      }
    }
    return { entries, bytes, index };
  };
  let tree;
  try {
    tree = countTree(gameDir);
  } catch {
    found.push('dossier: game/ is missing or not a directory');
    return found;
  }
  if (tree.entries > 993) found.push(`dossier cap: game/ has ${tree.entries} entries (max 993)`);
  if (tree.bytes > 50331648) found.push(`dossier cap: game/ is ${tree.bytes} bytes (max 50331648)`);
  if (tree.index === -1) found.push('dossier: game/index.html is missing');
  else if (tree.index > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${tree.index} bytes (max ${INDEX_HTML_MAX_BYTES})`);
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
    return found;
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
  if (shots.length > DOSSIER_MAX_IMAGES) found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${DOSSIER_MAX_IMAGES})`);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name} has a bad name`);
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > DOSSIER_MAX_BYTES) found.push(`dossier cap: screenshots/${name} is ${size} bytes (max ${DOSSIER_MAX_BYTES})`);
  }
  return found;
}
