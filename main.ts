// main.ts — the entry program for the Kampung Cup bounty entry.
// Node 22, standard library only. It takes the finished game in ./game and
// the four real screenshots in ./screenshots, copies both into the output
// directory, and writes dossier.json there with the vendored make.fun
// library. It is fully deterministic: the same input files always produce
// the same output bytes, because it never reads the clock, the environment
// (beyond MAKEFUN_OUTPUT_DIR), or any random source while writing.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function readNames(path: string, shown: string, problems: string[]): string[] {
  try {
    return readdirSync(path, { withFileTypes: true }).map((entry) => entry.name);
  } catch {
    problems.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

// Walk the output tree and collect every refusal buildDossier would raise,
// one line each, instead of stopping at the first like buildDossier does.
function collectRefusals(dir: string, root: 'game' | 'app', limits: DossierCaps): string[] {
  const problems: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');
  const capFor = (kind: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (limits as unknown as Record<string, number | undefined>)[`${root}_${kind}`];

  const walk = (path: string, shown: string): { files: number; bytes: number } => {
    let files = 0;
    let bytes = 0;
    for (const name of readNames(path, shown, problems)) {
      const child = join(path, name);
      const childShown = `${shown}${name}`;
      const pathCap = capFor('path_max_bytes');
      if (pathCap !== undefined && Buffer.byteLength(childShown, 'utf8') > pathCap) {
        problems.push(`dossier cap: ${childShown} is a path of ${fmt(Buffer.byteLength(childShown, 'utf8'))} bytes, over the ${fmt(pathCap)} allowed (game_path_max_bytes)`);
      }
      if (isDir(child)) {
        files += 1;
        const sub = walk(child, `${childShown}/`);
        files += sub.files;
        bytes += sub.bytes;
      } else {
        files += 1;
        try {
          bytes += lstatSync(child).size;
        } catch {
          problems.push(`dossier: ${childShown} cannot be read`);
        }
      }
    }
    return { files, bytes };
  };

  const totals = walk(join(dir, root), `${root}/`);
  const maxFiles = capFor('max_files');
  if (maxFiles !== undefined && totals.files > maxFiles) {
    problems.push(`dossier cap: ${root}/ holds ${fmt(totals.files)} files and directories, over the ${fmt(maxFiles)} allowed (game_max_files)`);
  }
  const maxBytes = capFor('max_bytes');
  if (maxBytes !== undefined && totals.bytes > maxBytes) {
    problems.push(`dossier cap: ${root}/ holds ${fmt(totals.bytes)} bytes, over the ${fmt(maxBytes)} allowed (game_max_bytes)`);
  }

  const shotsDir = join(dir, 'screenshots');
  if (isDir(shotsDir)) {
    const shots = readNames(shotsDir, 'screenshots/', problems).filter((name) => !isDir(join(shotsDir, name)));
    const maxShots = limits.screenshots?.max ?? 8;
    if (shots.length > maxShots) {
      problems.push(`dossier cap: screenshots/ holds ${shots.length} images, over the ${maxShots} allowed (screenshots.max)`);
    }
    const maxShotBytes = limits.screenshots?.max_bytes ?? 262144;
    for (const name of shots) {
      let size = 0;
      try {
        size = lstatSync(join(shotsDir, name)).size;
      } catch {
        problems.push(`dossier: screenshots/${name} cannot be read`);
      }
      if (size > maxShotBytes) {
        problems.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes, over the ${fmt(maxShotBytes)} allowed (screenshots.max_bytes)`);
      }
    }
  }
  return problems;
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = collectRefusals(outputDir, 'game', caps);
  if (problems.length === 0) problems.push(`dossier: ${err.message}`);
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
