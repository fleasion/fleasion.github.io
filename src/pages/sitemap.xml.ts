import { packs } from '../lib/packs';

const pages = ['/', '/download/', '/packs/', '/packs/submit/', '/whats-new/', '/libfleasion/', '/faq/', ...packs.map((p) => `/packs/${p.id}/`)];

export function GET() {
  const urls = pages.map((p) => `<url><loc>https://fleasion.github.io${p}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml' },
  });
}
