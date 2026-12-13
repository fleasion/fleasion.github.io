// Community packs come from github.com/fleasion/packs, fetched into packs-data/ by scripts/sync-packs.ts.
// New packs arrive through the "Submit a pack" issue form in that repository. Game icons and banners stay here.
import type { ImageMetadata } from 'astro';

export type Pack = {
  id: string;
  title: string;
  game: string;
  placeId?: number | null;
  kind: string[];
  creator: string;
  creatorUrl?: string;
  source?: string;
  config: string;
  originals?: string | null;
  image?: string;
  icon?: string | null;
  description: string;
  license?: string;
  featured?: boolean;
  inApp?: boolean;
  rules?: number;
  hidden?: boolean;
  added: string;
  submittedIn?: number;
};

const files = import.meta.glob<Pack>('../../packs-data/packs/*.json', { eager: true, import: 'default' });
const shots = import.meta.glob<ImageMetadata>('../../packs-data/screenshots/*', { eager: true, import: 'default' });
const icons = import.meta.glob<ImageMetadata>('../assets/games/*', { eager: true, import: 'default' });
const banners = import.meta.glob<ImageMetadata>('../assets/banners/*', { eager: true, import: 'default' });

const pick = (map: Record<string, ImageMetadata>, name?: string | null) =>
  name ? Object.entries(map).find(([p]) => p.split('/').pop()!.replace(/\.[^.]+$/, '') === name.replace(/\.[^.]+$/, ''))?.[1] : undefined;

export const packs: Pack[] = Object.values(files)
  .filter((p) => !p.hidden)
  .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.added.localeCompare(a.added) || a.title.localeCompare(b.title));

export const imageFor = (p: Pack) => pick(shots, p.image);
const slug = (g: string) => g.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const iconFor = (p: Pack) => pick(icons, p.icon ?? slug(p.game));
export const bannerFor = (p: Pack) => pick(banners, slug(p.game));

// Community packs are made by players; presets ship inside Fleasion's PreJsons menu
export const community = packs.filter((p) => !p.inApp);
export const presets = packs.filter((p) => p.inApp).sort((a, b) => a.game.localeCompare(b.game));

// Most played first, then by number of packs
const popular = ['Rivals', 'Phantom Forces', 'Arsenal', 'Jailbreak', 'Da Hood', 'Murder Mystery 2', 'Prison Life'];
const rank = (g: string) => (popular.includes(g) ? popular.indexOf(g) : 99);
export const games = [...new Set(community.map((p) => p.game))].sort((a, b) =>
  rank(a) - rank(b) || community.filter((p) => p.game === b).length - community.filter((p) => p.game === a).length || a.localeCompare(b));
export const kinds = [...new Set(community.flatMap((p) => p.kind))].sort();
export const creators = new Set(community.map((p) => p.creator)).size;
export const swaps = community.reduce((n, p) => n + (p.rules ?? 0), 0);
