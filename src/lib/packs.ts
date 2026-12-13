// Community packs: one JSON file per pack in src/data/packs, images in src/assets.
// New packs arrive through the "Submit a pack" issue form (see .github/).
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
  hidden?: boolean;
  added: string;
  submittedIn?: number;
};

const files = import.meta.glob<Pack>('../data/packs/*.json', { eager: true, import: 'default' });
const shots = import.meta.glob<ImageMetadata>('../assets/packs/*', { eager: true, import: 'default' });
const icons = import.meta.glob<ImageMetadata>('../assets/games/*', { eager: true, import: 'default' });

const pick = (map: Record<string, ImageMetadata>, name?: string | null) =>
  name ? Object.entries(map).find(([p]) => p.split('/').pop()!.replace(/\.[^.]+$/, '') === name.replace(/\.[^.]+$/, ''))?.[1] : undefined;

export const packs: Pack[] = Object.values(files)
  .filter((p) => !p.hidden)
  .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.added.localeCompare(a.added) || a.title.localeCompare(b.title));

export const imageFor = (p: Pack) => pick(shots, p.image);
export const iconFor = (p: Pack) => pick(icons, p.icon ?? p.game.toLowerCase().replace(/[^a-z0-9]+/g, '-'));

// Most played first, then by number of packs
const popular = ['Rivals', 'Phantom Forces', 'Arsenal', 'Jailbreak', 'Da Hood', 'Murder Mystery 2', 'Prison Life'];
const rank = (g: string) => (popular.includes(g) ? popular.indexOf(g) : 99);
export const games = [...new Set(packs.map((p) => p.game))].sort((a, b) =>
  rank(a) - rank(b) || packs.filter((p) => p.game === b).length - packs.filter((p) => p.game === a).length || a.localeCompare(b));
export const kinds = [...new Set(packs.flatMap((p) => p.kind))].sort();
export const creators = new Set(packs.map((p) => p.creator)).size;
