// Lanterndeep — hand-in program for make.fun's roguelike deckbuilder bounty.
//
// Running `node main.ts` copies the static game (game/) and its screenshots
// (screenshots/) from this repository into the output directory and writes
// dossier.json there with the kit library's buildDossier, so the dossier the
// judge reads is exactly the one the gate rebuilds. The output directory is
// /output in the grader; MAKEFUN_OUTPUT_DIR stands in for it locally.
//
// The copy is byte-for-byte and order-stable: files are walked in sorted
// order, no timestamps or random names are introduced, and every written
// file is chmodded 0644 (directories 0755) so the grader, which reads the
// output as another user, can always open what this program wrote. Running
// it twice over the same repository therefore writes identical bytes.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The gate's caps, as the kit states them: a 160 KiB dossier text, at most
// four screenshots of at most 256 KiB each, and a game tree of at most 993
// entries and 48 MiB with paths of at most 1,000 UTF-8 bytes.
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
} as const;

function ensureDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  chmodSync(dir, 0o755);
}

/** Every regular file under `dir`, as repo-relative POSIX paths, sorted. */
function listFiles(dir: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const name of readdirSync(at).sort()) {
      const full = join(at, name);
      const st = statSync(full);
      if (st.isDirectory()) walk(full);
      else if (st.isFile()) found.push(relative(repoRoot, full).split(sep).join('/'));
    }
  };
  walk(dir);
  return found.sort();
}

/** Copy one repository file into the output tree, world-readable. */
function copyOut(relPath: string): number {
  const from = join(repoRoot, relPath);
  const to = join(outputDir, relPath);
  ensureDir(dirname(to));
  copyFileSync(from, to);
  chmodSync(to, 0o644);
  return statSync(to).size;
}

/**
 * Fail loudly, before copying anything, if the hand-in would break the
 * gate's shape: a playable game/index.html and 3–4 screenshots, each at
 * most 256 KiB, named with plain filename characters.
 */
function verifyHandIn(): string[] {
  const indexHtml = join(repoRoot, 'game', 'index.html');
  if (!existsSync(indexHtml)) {
    throw new Error('Lanterndeep hand-in: game/index.html is missing');
  }
  const indexBytes = statSync(indexHtml).size;
  if (indexBytes > 1024 * 1024) {
    throw new Error(`Lanterndeep hand-in: game/index.html is ${indexBytes} bytes, over the 1 MiB cap`);
  }
  const shots = listFiles(join(repoRoot, 'screenshots'));
  if (shots.length < 3 || shots.length > CAPS.screenshots.max) {
    throw new Error(`Lanterndeep hand-in: screenshots/ holds ${shots.length} files, the gate wants 3 or 4`);
  }
  for (const shot of shots) {
    const name = shot.split('/').pop() ?? shot;
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.(png|jpe?g)$/i.test(name)) {
      throw new Error(`Lanterndeep hand-in: screenshot name ${name} is not a plain .png/.jpg name`);
    }
    const bytes = statSync(join(repoRoot, shot)).size;
    if (bytes > CAPS.screenshots.max_bytes) {
      throw new Error(`Lanterndeep hand-in: ${shot} is ${bytes} bytes, over the 256 KiB cap`);
    }
  }
  return shots;
}

function main(): void {
  for (const part of ['game', 'screenshots']) {
    if (!existsSync(join(repoRoot, part))) {
      throw new Error(`Lanterndeep hand-in: ${part}/ is missing from the repository`);
    }
  }
  const shots = verifyHandIn();
  ensureDir(outputDir);

  let copied = 0;
  let bytes = 0;
  for (const part of ['game', 'screenshots']) {
    for (const relPath of listFiles(join(repoRoot, part))) {
      bytes += copyOut(relPath);
      copied += 1;
    }
  }

  const dossier = buildDossier(repoRoot, CAPS);
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);

  console.log(
    `Lanterndeep: copied ${copied} files (${bytes} bytes, ${shots.length} screenshots) ` +
      `and wrote dossier.json (${dossier.length} bytes) to ${outputDir}`,
  );
  console.log('Play it: serve game/ with any static server and open index.html in desktop Chrome.');
}

main();
