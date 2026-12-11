// Dates as plain YYYY-MM-DD strings, compared in UTC so a run gives the same
// answer on every machine. "Today" can be pinned with --today or GTM_TODAY,
// which the practice company and the tests use.

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseDate(s) {
  if (typeof s !== 'string') return null;
  const m = ISO.exec(s.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return null;
  return d;
}

export function fmt(d) {
  return d.toISOString().slice(0, 10);
}

export function today(override) {
  const pinned = override || process.env.GTM_TODAY;
  if (pinned) {
    const d = parseDate(pinned);
    if (!d) throw new Error(`Not a date (YYYY-MM-DD): ${pinned}`);
    return d;
  }
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export function daysBetween(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function addDays(d, n) {
  return new Date(d.getTime() + n * 86400000);
}

// Monday = 1 ... Sunday = 7
export function isoWeekday(d) {
  const w = d.getUTCDay();
  return w === 0 ? 7 : w;
}
