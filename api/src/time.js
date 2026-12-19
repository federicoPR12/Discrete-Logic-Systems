// Time-zone helpers. Business hours are defined in the business time zone;
// everything stored and returned is UTC ISO-8601.

const dtfCache = new Map();
function dtf(tz) {
  if (!dtfCache.has(tz)) {
    dtfCache.set(tz, new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short',
    }));
  }
  return dtfCache.get(tz);
}

const WEEKDAY = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

// Wall-clock parts of a UTC instant in a time zone.
export function partsIn(ms, tz) {
  const p = {};
  for (const { type, value } of dtf(tz).formatToParts(new Date(ms))) p[type] = value;
  return {
    y: +p.year, m: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second,
    wd: WEEKDAY[p.weekday],
  };
}

function offsetMs(ms, tz) {
  const p = partsIn(ms, tz);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - (ms - (ms % 1000));
}

// UTC instant for a wall-clock time in a time zone (handles DST changes).
export function zonedToUtc(y, m, d, h, mi, tz) {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  let utc = guess - offsetMs(guess, tz);
  const second = guess - offsetMs(utc, tz);
  if (second !== utc) utc = second;
  return utc;
}

export function isValidTimeZone(tz) {
  if (typeof tz !== 'string' || tz.length > 64) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; }
}

function hm(str) {
  const [h, mi] = String(str).split(':').map(Number);
  return h * 60 + mi;
}

export function settings(env) {
  return {
    tz: env.BUSINESS_TZ || 'America/New_York',
    days: String(env.BUSINESS_DAYS || '1,2,3,4,5').split(',').map(Number),
    open: hm(env.OPEN_TIME || '09:00'),
    close: hm(env.CLOSE_TIME || '17:00'),
    slot: Number(env.SLOT_MINUTES || 30),
    call: Number(env.CALL_MINUTES || 15),
    notice: Number(env.MIN_NOTICE_HOURS || 12),
    horizon: Number(env.HORIZON_DAYS || 21),
    retention: Number(env.RETENTION_DAYS || 90),
  };
}

// Every slot start (UTC ms) inside business hours between now+notice and the horizon.
export function candidateSlots(env, now = Date.now()) {
  const s = settings(env);
  const earliest = now + s.notice * 3600e3;
  const latest = now + s.horizon * 86400e3;
  const out = [];
  const start = partsIn(now, s.tz);
  for (let i = 0; i <= s.horizon + 1; i++) {
    const base = Date.UTC(start.y, start.m - 1, start.d + i, 12);
    const day = new Date(base);
    const y = day.getUTCFullYear(), m = day.getUTCMonth() + 1, d = day.getUTCDate();
    const noon = zonedToUtc(y, m, d, 12, 0, s.tz);
    if (!s.days.includes(partsIn(noon, s.tz).wd)) continue;
    for (let t = s.open; t + s.call <= s.close; t += s.slot) {
      const utc = zonedToUtc(y, m, d, Math.floor(t / 60), t % 60, s.tz);
      if (utc >= earliest && utc <= latest) out.push(utc);
    }
  }
  return out;
}

export function isCandidate(env, ms, now = Date.now()) {
  return candidateSlots(env, now).includes(ms);
}

export function formatForOwner(ms, tz) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz, weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(new Date(ms));
}
