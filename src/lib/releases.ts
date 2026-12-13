// Release data for downloads and the changelog.
// Fetched from GitHub when the site builds, so every rebuild picks up new releases.
// If GitHub can't be reached, the snapshot committed in src/data is used instead.
import snapshot from '../data/releases-snapshot.json';

export type Asset = { name: string; size: number; url: string; downloads: number; digest: string | null };
export type Release = {
  tag: string; name: string; published: string; prerelease: boolean;
  url: string; body: string; assets: Asset[];
};
export type Platform = 'windows' | 'macos' | 'linux';

const API = 'https://api.github.com/repos/fleasion/Fleasion/releases?per_page=100';
let cache: Promise<Release[]> | undefined;

async function load(): Promise<Release[]> {
  try {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    const token = process.env.GITHUB_TOKEN;
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(API, { headers, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const raw = (await res.json()) as any[];
    return raw
      .filter((r) => !r.draft && String(r.tag_name).startsWith('v'))
      .map((r) => ({
        tag: r.tag_name, name: r.name, published: r.published_at, prerelease: r.prerelease,
        url: r.html_url, body: r.body ?? '',
        assets: r.assets.map((a: any) => ({
          name: a.name, size: a.size, url: a.browser_download_url,
          downloads: a.download_count, digest: a.digest ?? null,
        })),
      }));
  } catch (err) {
    console.warn(`[releases] using snapshot: ${(err as Error).message}`);
    return snapshot as Release[];
  }
}

export const releases = () => (cache ??= load());

const isLegacy = (r: Release) => r.tag.includes('legacy') || !r.assets.length;

export async function latest() {
  const all = await releases();
  return all.find((r) => !r.prerelease && !isLegacy(r))!;
}

export async function changelog() {
  return (await releases()).filter((r) => !isLegacy(r));
}

export function platformOf(name: string): Platform | null {
  const n = name.toLowerCase();
  if (n.endsWith('.json') || n.includes('sha256')) return null;
  if (n.includes('windows') || n.endsWith('.exe')) return 'windows';
  if (n.includes('macos')) return 'macos';
  if (n.includes('linux')) return 'linux';
  return null;
}

export function byPlatform(r: Release) {
  const out: Partial<Record<Platform, Asset>> = {};
  for (const a of r.assets) {
    const p = platformOf(a.name);
    if (p && !out[p]) out[p] = a;
  }
  return out;
}

export async function totals() {
  let downloads = 0;
  for (const r of await releases()) for (const a of r.assets) if (platformOf(a.name)) downloads += a.downloads;
  return { downloads };
}

export const mb = (bytes: number) => `${Math.round(bytes / 1048576)} MB`;
export const sha = (a: Asset) => a.digest?.replace(/^sha256:/, '') ?? null;
export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const compact = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n);

export const platformLabel: Record<Platform, string> = { windows: 'Windows', macos: 'macOS', linux: 'Linux' };
export const platformNote: Record<Platform, string> = {
  windows: 'Windows 10 or 11, 64-bit. Single .exe, no install or Python needed.',
  macos: 'macOS 11 or later. Universal build for Apple silicon and Intel.',
  linux: 'For the Sober Flatpak. Needs PortAudio from your package manager.',
};
