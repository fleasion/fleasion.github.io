// Turns a "Submit a pack" issue into a gallery entry. Runs in two passes:
//   MODE=check   (issue opened or edited) checks everything and reports back; writes no pack files.
//   MODE=publish (a contributor added the "approved" label) checks again, then writes
//                src/data/packs/<id>.json and src/assets/packs/<id>.webp.
// Reads the issue from env (ISSUE_BODY, ISSUE_NUMBER, ISSUE_AUTHOR, APPROVER).
// On failure it writes the reasons to pack-result.md and exits 1, so the workflow can comment them.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const KINDS = ['Textures', 'Sky', 'Skins', 'Sounds', 'Removal', 'Models', 'Animations', 'Modpack'];
const CONFIG_HOSTS = ['raw.githubusercontent.com', 'github.com', 'gist.githubusercontent.com', 'gist.github.com'];
const IMAGE_HOSTS = ['github.com', 'user-images.githubusercontent.com', 'private-user-images.githubusercontent.com', 'raw.githubusercontent.com'];
const MAX_CONFIG = 5 * 1024 * 1024;
const MAX_IMAGE = 8 * 1024 * 1024;
const PACKS = 'src/data/packs';
const SHOTS = 'src/assets/packs';

const body = process.env.ISSUE_BODY ?? '';
const issue = Number(process.env.ISSUE_NUMBER ?? 0);
const author = process.env.ISSUE_AUTHOR ?? '';
const publish = process.env.MODE === 'publish';
const approver = process.env.APPROVER ?? '';
const problems = [];

// Issue forms render as "### Label\n\nvalue" blocks
const fields = {};
for (const part of body.split(/^### /m).slice(1)) {
  const [label, ...rest] = part.split('\n');
  const value = rest.join('\n').trim();
  fields[label.trim()] = value === '_No response_' ? '' : value;
}
const get = (label) => fields[label] ?? '';

const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const plain = (s, max) => s.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

async function fetchLimited(url, max) {
  const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'fleasion-site-pack-bot' } });
  if (!res.ok) throw new Error(`the link answered ${res.status}`);
  const len = Number(res.headers.get('content-length') ?? 0);
  if (len > max) throw new Error(`the file is over ${Math.round(max / 1048576)} MB`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > max) throw new Error(`the file is over ${Math.round(max / 1048576)} MB`);
  return buf;
}

function hostOk(raw, hosts) {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && hosts.includes(u.hostname) ? u : null;
  } catch { return null; }
}

// github.com/<o>/<r>/blob/<ref>/<path> -> raw.githubusercontent.com/<o>/<r>/<ref>/<path>
function toRaw(u) {
  if (u.hostname === 'github.com') {
    const m = u.pathname.match(/^\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/);
    if (!m) return null;
    return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`;
  }
  if (u.hostname === 'gist.github.com') return null;
  return u.href;
}

const name = plain(get('Pack name'), 60);
const game = plain(get('Game'), 40);
const description = plain(get('Short description'), 300);
const creator = plain(get('Creator name to show (optional)'), 40) || author;
const kinds = KINDS.filter((k) => new RegExp(`- \\[x\\] ${k}\\b`, 'i').test(get('What does it change?')));
const rules = (get('Rules').match(/- \[x\]/gi) ?? []).length;
const placeMatch = get('Game link or place ID (optional)').match(/(\d{6,})/);
const sourceRaw = get('Source or repository link (optional)');
const source = sourceRaw && hostOk(sourceRaw, ['github.com', 'gist.github.com']) ? sourceRaw : undefined;

if (name.length < 3) problems.push('Give the pack a name of at least 3 characters.');
if (game.length < 2) problems.push('Say which game it is for.');
if (description.length < 10) problems.push('Add a short description.');
if (!kinds.length) problems.push('Tick at least one box under "What does it change?".');
if (rules < 3) problems.push('Tick all three boxes under "Rules".');
if (sourceRaw && !source) problems.push('The source link must be a GitHub link.');

let config;
const cfgUrl = hostOk(get('Config link').split(/\s/)[0], CONFIG_HOSTS);
if (!cfgUrl) problems.push('The config link must be an https link to a .json file on GitHub or a GitHub gist.');
else {
  config = toRaw(cfgUrl);
  if (!config) problems.push('Link to the file itself (a GitHub "blob" or "raw" link), not a folder or gist page.');
  else {
    try {
      const text = (await fetchLimited(config, MAX_CONFIG)).toString('utf8');
      const json = JSON.parse(text.replace(/^﻿/, ''));
      if (typeof json !== 'object' || json === null) throw new Error('it is not a JSON object or list');
    } catch (e) {
      problems.push(`Couldn't read the config as JSON: ${e.message}.`);
    }
  }
}

let image;
const imgLink = get('Preview screenshot').match(/!\[[^\]]*\]\((https:[^)\s]+)\)|<img[^>]+src="(https:[^"]+)"|(https:\/\/\S+)/);
const imgUrl = imgLink && hostOk(imgLink[1] ?? imgLink[2] ?? imgLink[3], IMAGE_HOSTS);
if (!imgUrl) problems.push('Drag a screenshot into the "Preview screenshot" box so GitHub uploads it.');
else {
  try {
    const buf = await fetchLimited(imgUrl.href, MAX_IMAGE);
    const meta = await sharp(buf).metadata();
    if (!['png', 'jpeg', 'webp', 'gif'].includes(meta.format)) throw new Error('use PNG, JPG or WebP');
    if ((meta.width ?? 0) < 640) throw new Error('it needs to be at least 640 pixels wide');
    image = await sharp(buf, { animated: false }).resize(1600, 900, { fit: 'cover' }).webp({ quality: 80 }).toBuffer();
  } catch (e) {
    problems.push(`Couldn't use the screenshot: ${e.message}.`);
  }
}

if (problems.length) {
  const intro = publish ? 'This pack was approved, but it no longer passes the checks:' : 'Thanks for the submission. A few things need fixing first:';
  await writeFile('pack-result.md', `${intro}\n\n${problems.map((p) => `- ${p}`).join('\n')}\n\nEdit this issue and the bot will check it again.`);
  console.error(problems.join('\n'));
  process.exit(1);
}

if (!publish) {
  await writeFile('pack-result.md', `The checks passed: the config is valid JSON and the screenshot works.\n\nNext, a Fleasion contributor reviews the pack. Once they approve it, it goes live in the gallery and this issue is closed. If you edit the issue before then, the bot checks it again.`);
  console.log('checks passed');
  process.exit(0);
}

// Reuse the id this issue made before, so editing the issue updates the same pack
const existing = await Promise.all((await readdir(PACKS)).filter((f) => f.endsWith('.json')).map(async (f) => JSON.parse(await readFile(`${PACKS}/${f}`, 'utf8'))));
let id = existing.find((p) => p.submittedIn === issue)?.id;
if (!id) {
  const base = slug(`${game}-${name}`) || `pack-${issue}`;
  id = base;
  for (let i = 2; existing.some((p) => p.id === id); i++) id = `${base}-${i}`;
}

const pack = {
  id, title: name, game,
  placeId: placeMatch ? Number(placeMatch[1]) : null,
  kind: kinds, creator,
  creatorUrl: author ? `https://github.com/${author}` : undefined,
  source, config, image: `${id}.webp`, description,
  added: new Date().toISOString().slice(0, 10),
  submittedIn: issue,
};
await writeFile(`${SHOTS}/${id}.webp`, image);
await writeFile(`${PACKS}/${id}.json`, JSON.stringify(pack, null, 2) + '\n');
await writeFile('pack-result.md', `Approved${approver ? ` by @${approver}` : ''} and published. The pack will be live in a few minutes at https://fleasion.github.io/packs/${id}/\n\nTo change it later, edit this issue and reopen it. Changes are checked and approved again.`);
console.log(`added ${id}`);
