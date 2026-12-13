// UnoCSS config: Wind4 utilities, Iconify icons, and the colours from Fleasion's Glass style.
import { defineConfig, presetIcons, presetWind4, transformerVariantGroup } from 'unocss';

const c = {
  well: '#08090e',
  page: '#0b0c12',
  surface: '#101118',
  raised: '#171822',
  popup: '#1c1d26',
  fg: '#f5f7fb',
  muted: '#a2a8bb',
  faint: '#6d7386',
  ice: '#8ab4ff',
  'ice-deep': '#308cc6',
  'on-ice': '#0c0d12',
  amber: '#ffbe45',
  signal: '#ff5a68',
  mint: '#4fe0a6',
  violet: '#c7a2ff',
};
const line = 'rgb(245 247 251 / 0.08)';
const lineStrong = 'rgb(245 247 251 / 0.16)';
const font = {
  display: "'Archivo Variable', 'Archivo', system-ui, sans-serif",
  sans: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace",
};

// Element defaults that utilities can't express well: type scale, links, code and Markdown from GitHub
const base = `
:root { color-scheme: dark; }
html { scroll-padding-top: 96px; -webkit-text-size-adjust: 100%; }
body { background: ${c.page}; color: ${c.fg}; font: 16px/1.6 ${font.sans}; overflow-x: clip; -webkit-font-smoothing: antialiased; }
* { min-width: 0; }
a { color: ${c.ice}; text-decoration: underline; text-underline-offset: 3px; }
a:hover { color: #b3ceff; }
:focus-visible { outline: 2px solid ${c.ice}; outline-offset: 3px; border-radius: 6px; }
::selection { background: rgb(138 180 255 / 0.35); }
h1, h2, h3 { font-family: ${font.display}; font-stretch: 112%; margin: 0 0 0.45em; line-height: 1.05; letter-spacing: -0.01em; }
h1 { font-size: clamp(38px, 6vw, 72px); font-weight: 800; }
h2 { font-size: clamp(28px, 3.6vw, 44px); font-weight: 800; }
h3 { font-size: 19px; font-weight: 700; font-stretch: 105%; line-height: 1.25; }
p { margin: 0 0 1em; }
code { font-family: ${font.mono}; font-size: 0.92em; background: ${c.raised}; border: 1px solid ${line}; padding: 1px 6px; border-radius: 6px; overflow-wrap: anywhere; }
pre { font-family: ${font.mono}; font-size: 14px; line-height: 1.6; background: ${c.well}; border: 1px solid ${line}; border-radius: 14px; padding: 18px 20px; overflow-x: auto; margin: 0; }
pre code { background: none; border: 0; padding: 0; }
.prose { max-width: 72ch; color: ${c.muted}; }
.prose h2 { font-size: 24px; margin-top: 1.6em; }
.prose h3 { font-size: 17px; margin-top: 1.4em; color: ${c.fg}; }
.prose strong { color: ${c.fg}; }
.prose a { overflow-wrap: anywhere; }
.prose ul, .prose ol { padding-left: 1.2em; list-style: disc; }
.prose ol { list-style: decimal; }
.prose li { margin: 0.3em 0; }
@keyframes fill { to { width: 100%; } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}`;

export default defineConfig({
  presets: [
    presetWind4(),
    presetIcons({ scale: 1, extraProperties: { display: 'inline-block', 'vertical-align': 'middle', 'flex-shrink': '0' } }),
  ],
  transformers: [transformerVariantGroup()],
  theme: {
    colors: { ...c, line: { DEFAULT: line, strong: lineStrong } },
    font,
    breakpoint: { xs: '421px', sm: '640px', md: '760px', lg: '960px', xl: '1280px' },
  },
  preflights: [{ layer: 'base', getCSS: () => base }],
  layers: { properties: -200, theme: -150, preflights: -100, base: -50, shortcuts: -10, default: 1 },
  rules: [
    ['glass-bg', { background: 'linear-gradient(180deg, rgb(245 247 251 / 0.055), rgb(245 247 251 / 0.02))', 'box-shadow': 'inset 0 1px 0 rgb(245 247 251 / 0.06)' }],
    ['glow-hero', { background: 'radial-gradient(60% 70% at 85% 10%, rgb(48 140 198 / 0.20), transparent 70%), radial-gradient(50% 60% at 0% 100%, rgb(138 180 255 / 0.08), transparent 70%)' }],
    ['glow-final', { background: 'radial-gradient(50% 80% at 50% 100%, rgb(48 140 198 / 0.18), transparent 70%)' }],
    ['glow-lib', { background: 'radial-gradient(60% 80% at 90% 0%, rgb(199 162 255 / 0.12), transparent 70%), radial-gradient(50% 60% at 0% 100%, rgb(138 180 255 / 0.08), transparent 70%)' }],
    ['glow-ice', { background: 'linear-gradient(180deg, rgb(138 180 255 / 0.12), rgb(138 180 255 / 0.03))' }],
    ['fade-up', { background: 'linear-gradient(transparent, rgb(8 9 14 / 0.92) 45%)' }],
    ['fade-card', { background: 'linear-gradient(180deg, transparent 30%, rgb(11 12 18 / 0.7))' }],
    ['no-scrollbar', { 'scrollbar-width': 'none' }],
  ],
  shortcuts: {
    wrap: 'mx-auto w-full max-w-[1680px] px-[clamp(16px,4vw,72px)]',
    band: 'py-[clamp(56px,8vw,112px)]',
    'band-tight': 'py-[clamp(36px,5vw,64px)]',
    'band-alt': 'bg-surface border-y border-line',
    'band-well': 'bg-well border-y border-line',
    lede: 'text-[clamp(17px,1.6vw,20px)] text-muted max-w-[62ch]',
    sub: 'text-[17px] text-muted max-w-[64ch] mb-2',
    small: 'text-sm text-muted',
    'h-sec': 'text-[clamp(28px,2.8vw,40px)] mb-2.5',
    'nav-link': 'text-muted no-underline hover:text-fg',

    'btn-core': 'inline-flex items-center justify-center gap-2.5 rounded-xl border font-semibold leading-none no-underline cursor-pointer transition-colors aria-disabled:opacity-55',
    'btn-sec': 'border-line-strong bg-fg/4 text-fg hover:(bg-fg/9 text-fg)',
    'btn-pri': 'border-transparent bg-ice text-on-ice hover:(bg-[#a6c6ff] text-on-ice)',
    btn: 'btn-core btn-sec min-h-12 px-5.5 text-base',
    'btn-lg': 'btn-core btn-sec min-h-14 px-6.5 text-[17px]',
    'btn-primary': 'btn-core btn-pri min-h-12 px-5.5 text-base',
    'btn-primary-lg': 'btn-core btn-pri min-h-14 px-6.5 text-[17px]',
    'btn-primary-sm': 'btn-core btn-pri min-h-10.5 px-4 text-[15px]',

    glass: 'glass-bg rounded-[14px] border border-line',
    tile: 'rounded-[14px] border border-line bg-surface',
    chip: 'inline-flex shrink-0 items-center min-h-9 px-3.5 rounded-full border border-line-strong bg-transparent text-muted text-sm font-medium leading-none cursor-pointer no-underline hover:text-fg aria-pressed:(bg-fg text-on-ice border-transparent hover:text-on-ice)',
    tag: 'inline-block text-xs font-semibold px-2.25 py-0.75 rounded-full bg-ice/14 text-ice',
    num: 'grid place-items-center shrink-0 size-7.5 rounded-[9px] bg-raised border border-line-strong text-fg font-semibold text-sm',
    'icon-btn': 'grid place-items-center size-11 rounded-xl text-muted hover:(text-fg bg-fg/6)',
    field: 'w-full min-h-11 px-3 rounded-[10px] border border-line bg-well text-fg text-[15px] focus-visible:(outline-2 outline-ice outline-offset-1)',
    'syn-c': 'text-faint',
    'syn-k': 'text-violet',
    'syn-s': 'text-mint',
  },
});
