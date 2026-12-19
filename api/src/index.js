// Booking API for discretelogicsystems.com.
// Privacy: request bodies, names and phone numbers are never logged. Only
// short error codes are written to the console.
import { candidateSlots, isCandidate, settings } from './time.js';
import { calendarConfigured, busyIntervals, createEvent, moveEvent, deleteEvent } from './google.js';
import { notifyConfigured, notifyOwner } from './notify.js';
import { validateBooking, validToken } from './validate.js';

export { Scheduler } from './scheduler.js';

const MAX_BODY = 4096;
let busyCache = null; // { at, from, to, busy }

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
}

function json(data, status, origin) {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'strict-transport-security': 'max-age=31536000; includeSubDomains',
  };
  if (origin) { headers['access-control-allow-origin'] = origin; headers.vary = 'Origin'; }
  return new Response(JSON.stringify(data), { status, headers });
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function readJson(request) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) return null;
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch { return null; }
}

function overlaps(start, end, busy) {
  return busy.some((b) => start < b.end && end > b.start);
}

async function calendarBusy(env, from, to, { fresh = false } = {}) {
  const now = Date.now();
  if (!fresh && busyCache && now - busyCache.at < 60e3 && busyCache.from <= from && busyCache.to >= to) return busyCache.busy;
  const busy = await busyIntervals(env, from, to);
  busyCache = { at: now, from, to, busy };
  return busy;
}

function scheduler(env) {
  return env.SCHEDULER.get(env.SCHEDULER.idFromName('main'));
}

function baseMode(env) {
  if (calendarConfigured(env)) return 'live';
  if (notifyConfigured(env)) return 'request';
  return 'preview';
}

function iso(ms) { return new Date(ms).toISOString(); }

async function availability(env) {
  const s = settings(env);
  const cands = candidateSlots(env);
  if (!cands.length) return { mode: baseMode(env), slots: [], callMinutes: s.call, businessTz: s.tz };
  const from = cands[0];
  const to = cands[cands.length - 1] + s.call * 60e3;
  const taken = new Set(await scheduler(env).taken(from, to));
  let free = cands.filter((t) => !taken.has(t));
  let mode = baseMode(env);
  if (mode === 'live') {
    try {
      const busy = await calendarBusy(env, from, to);
      free = free.filter((t) => !overlaps(t, t + s.call * 60e3, busy));
    } catch (e) {
      console.error('availability', e.message);
      mode = notifyConfigured(env) ? 'request' : 'unavailable';
    }
  }
  // Public response: open start times only. Nothing about existing bookings.
  return { mode, slots: mode === 'unavailable' ? [] : free.map(iso), callMinutes: s.call, businessTz: s.tz };
}

async function book(env, body) {
  const v = validateBooking(body);
  if (!v.ok) return [400, { error: 'invalid', fields: v.errors }];
  const b = v.value;
  const s = settings(env);
  if (!isCandidate(env, b.start)) return [409, { error: 'slot_unavailable' }];
  b.end = b.start + s.call * 60e3;

  const mode = baseMode(env);
  if (mode === 'preview') return [503, { error: 'not_configured' }];

  const id = crypto.randomUUID();
  const sched = scheduler(env);
  if (!(await sched.reserve(b.start, id))) return [409, { error: 'slot_unavailable' }];

  let status = 'pending';
  let eventId = null;
  if (mode === 'live') {
    try {
      const busy = await calendarBusy(env, b.start, b.end, { fresh: true });
      if (overlaps(b.start, b.end, busy)) {
        await sched.release(b.start, id);
        return [409, { error: 'slot_unavailable' }];
      }
      eventId = await createEvent(env, b);
      status = 'confirmed';
    } catch (e) {
      console.error('book_calendar', e.message);
    }
  }
  if (status === 'pending' && !notifyConfigured(env)) {
    await sched.release(b.start, id);
    return [503, { error: 'calendar_unavailable' }];
  }

  const token = newToken();
  const booking = { id, ...b, status, eventId, createdAt: Date.now() };
  await sched.save(booking, await sha256Hex(token));

  const sent = await notifyOwner(env, status, booking);
  if (status === 'pending' && !sent.sms && !sent.email) {
    // Nobody would ever see this request, so don't tell the visitor it was received.
    await sched.cancel(id);
    return [503, { error: 'delivery_failed' }];
  }
  return [201, { status, start: iso(b.start), end: iso(b.end), token, callMinutes: s.call }];
}

async function findBooking(env, body) {
  if (!body || !validToken(body.token)) return null;
  const b = await scheduler(env).byToken(await sha256Hex(body.token));
  return b && b.status !== 'cancelled' ? b : null;
}

async function manage(env, body) {
  const b = await findBooking(env, body);
  if (!b) return [404, { error: 'not_found' }];
  return [200, { status: b.status, start: iso(b.start), end: iso(b.end), lang: b.lang, past: b.start < Date.now() }];
}

async function cancel(env, body) {
  const b = await findBooking(env, body);
  if (!b) return [404, { error: 'not_found' }];
  if (b.start < Date.now()) return [409, { error: 'past' }];
  if (b.eventId && calendarConfigured(env)) {
    try { await deleteEvent(env, b.eventId); } catch (e) { console.error('cancel_calendar', e.message); }
  }
  await scheduler(env).cancel(b.id);
  await notifyOwner(env, 'cancelled', b);
  return [200, { status: 'cancelled' }];
}

async function reschedule(env, body) {
  const b = await findBooking(env, body);
  if (!b) return [404, { error: 'not_found' }];
  if (b.start < Date.now()) return [409, { error: 'past' }];
  const start = typeof body.slot === 'string' ? Date.parse(body.slot) : NaN;
  if (!Number.isFinite(start) || !isCandidate(env, start) || start === b.start) return [409, { error: 'slot_unavailable' }];
  const end = start + settings(env).call * 60e3;
  const sched = scheduler(env);
  if (!(await sched.reserve(start, b.id))) return [409, { error: 'slot_unavailable' }];
  if (b.eventId && calendarConfigured(env)) {
    try {
      const busy = await calendarBusy(env, start, end, { fresh: true });
      if (overlaps(start, end, busy)) { await sched.release(start, b.id); return [409, { error: 'slot_unavailable' }]; }
      await moveEvent(env, b.eventId, start, end);
    } catch (e) {
      console.error('reschedule_calendar', e.message);
      await sched.release(start, b.id);
      return [503, { error: 'calendar_unavailable' }];
    }
  }
  const previous = b.start;
  const moved = await sched.move(b.id, start, end);
  await notifyOwner(env, 'rescheduled', moved, previous);
  return [200, { status: moved.status, start: iso(start), end: iso(end) }];
}

const LIMITS = {
  '/api/availability': [60, 5 * 60e3],
  '/api/book': [5, 60 * 60e3],
  '/api/manage': [20, 60 * 60e3],
  '/api/cancel': [10, 60 * 60e3],
  '/api/reschedule': [10, 60 * 60e3],
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('origin');
    const allowed = allowedOrigins(env);
    const okOrigin = origin && allowed.includes(origin) ? origin : null;

    if (request.method === 'OPTIONS') {
      if (!okOrigin) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          'access-control-allow-origin': okOrigin,
          'access-control-allow-methods': 'GET, POST',
          'access-control-allow-headers': 'content-type',
          'access-control-max-age': '600',
          vary: 'Origin',
        },
      });
    }

    const route = url.pathname;
    if (!LIMITS[route]) return json({ error: 'not_found' }, 404, okOrigin);
    const isGet = route === '/api/availability';
    if (isGet ? request.method !== 'GET' : request.method !== 'POST') return json({ error: 'method' }, 405, okOrigin);
    // Writes are only accepted from the website itself.
    if (!isGet && !okOrigin) return json({ error: 'forbidden' }, 403, null);

    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const ipKey = await sha256Hex(`${env.IP_SALT || 'dls'}:${route}:${ip}`);
    let [limit, windowMs] = LIMITS[route];
    if (route === '/api/book' && env.BOOK_RATE_LIMIT) limit = Number(env.BOOK_RATE_LIMIT);
    if (!(await scheduler(env).hit(ipKey, limit, windowMs))) return json({ error: 'rate_limited' }, 429, okOrigin);

    try {
      if (isGet) return json(await availability(env), 200, okOrigin);
      const body = await readJson(request);
      if (!body) return json({ error: 'bad_request' }, 400, okOrigin);
      const handler = { '/api/book': book, '/api/manage': manage, '/api/cancel': cancel, '/api/reschedule': reschedule }[route];
      const [status, data] = await handler(env, body);
      return json(data, status, okOrigin);
    } catch (e) {
      console.error('unhandled', e && e.message ? e.message.slice(0, 80) : 'error');
      return json({ error: 'server_error' }, 500, okOrigin);
    }
  },
};
