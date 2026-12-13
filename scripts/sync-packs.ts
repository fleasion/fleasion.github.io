// Fetches the community packs from github.com/fleasion/packs into packs-data/ before a build.
// Set PACKS_DIR to a local checkout of that repository to build against it instead.
import { $ } from 'bun';
import { existsSync, mkdirSync, cpSync, rmSync, writeFileSync } from 'node:fs';

const REPO = 'https://github.com/fleasion/packs.git';
const OUT = 'packs-data';

if (process.env.PACKS_DIR) {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT);
  for (const dir of ['packs', 'screenshots']) cpSync(`${process.env.PACKS_DIR}/${dir}`, `${OUT}/${dir}`, { recursive: true });
  console.log(`[packs] copied from ${process.env.PACKS_DIR}`);
} else {
  try {
    if (existsSync(`${OUT}/.git`)) await $`git -C ${OUT} pull --ff-only --quiet`;
    else { rmSync(OUT, { recursive: true, force: true }); await $`git clone --depth 1 --quiet ${REPO} ${OUT}`; }
  } catch (err) {
    if (!existsSync(`${OUT}/packs`)) throw err;
    console.warn('[packs] could not update, using the copy already in packs-data/');
  }
}

// The watcher workflow compares this with the packs repository to know when to rebuild
const commit = existsSync(`${OUT}/.git`) ? (await $`git -C ${OUT} rev-parse HEAD`.text()).trim() : 'local';
writeFileSync('public/packs-version.txt', `${commit}\n`);
console.log(`[packs] ${commit.slice(0, 7)}`);
