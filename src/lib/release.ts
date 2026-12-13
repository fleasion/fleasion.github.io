// The upcoming release, from src/data/next-release.json, and the status text from src/data/status.json.
// The release date and version are only ever written in next-release.json; everything else reads them from here.
import status from '../data/status.json';
import next from '../data/next-release.json';

const at = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fmt = (iso: string, year = false) =>
  at(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(year && { year: 'numeric' }), timeZone: 'UTC' });

/** "25 December", or null when no date is set */
export const releaseDay = next.date ? fmt(next.date) : null;
/** "25 December 2026", or null when no date is set */
export const releaseDayLong = next.date ? fmt(next.date, true) : null;
/** "on 25 December", or "soon" when no date is set */
export const when = releaseDay ? `on ${releaseDay}` : 'soon';

// status.json text may use {version} and {when}, e.g. "The fix ships in {version} {when}."
const fill = (s: string) => s.replaceAll('{version}', next.version).replaceAll('{when}', when);

export const state = (['working', 'down', 'update'].includes(status.state) ? status.state : 'working') as 'working' | 'down' | 'update';
export const headline = fill(status.headline);
export const detail = fill(status.detail);
/** Date to count down to in the status bar: only while waiting for an unreleased version */
export const countdown = state !== 'working' && !next.released && next.date ? next.date : null;
export { next };
