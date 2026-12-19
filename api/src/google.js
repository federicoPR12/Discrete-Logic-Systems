// Google Calendar via a service account: either domain-wide delegation
// (set GOOGLE_IMPERSONATE) or a calendar shared with the service account.

let cachedToken = null; // { token, exp }

function b64url(bytes) {
  let s = '';
  const arr = bytes instanceof Uint8Array ? bytes : new TextEncoder().encode(bytes);
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function importKey(pem) {
  const body = pem.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
}

export function calendarConfigured(env) {
  return Boolean(env.GOOGLE_SA_EMAIL && env.GOOGLE_SA_KEY && env.GOOGLE_CALENDAR_ID);
}

async function accessToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.exp - 60 > now) return cachedToken.token;
  const tokenUrl = env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token';
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  // With Google Workspace domain-wide delegation, the service account acts as
  // GOOGLE_IMPERSONATE (the calendar owner), limited to the calendar scopes below.
  const claims = b64url(JSON.stringify({
    iss: env.GOOGLE_SA_EMAIL,
    ...(env.GOOGLE_IMPERSONATE ? { sub: env.GOOGLE_IMPERSONATE } : {}),
    scope: env.GOOGLE_SCOPES || 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600,
  }));
  const key = await importKey(env.GOOGLE_SA_KEY);
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claims}`)));
  const res = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claims}.${b64url(sig)}`,
    }),
  });
  if (!res.ok) throw new Error(`google_token_${res.status}`);
  const data = await res.json();
  cachedToken = { token: data.access_token, exp: now + (data.expires_in || 3600) };
  return cachedToken.token;
}

async function gfetch(env, path, init = {}) {
  const base = env.GOOGLE_API_BASE || 'https://www.googleapis.com';
  const token = await accessToken(env);
  const res = await fetch(base + path, {
    ...init,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...(init.headers || {}) },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok && res.status !== 410) throw new Error(`google_${path.split('/')[3] || 'api'}_${res.status}`);
  return res.status === 204 || res.status === 410 ? null : res.json();
}

// Returns busy intervals [{start, end}] in ms.
export async function busyIntervals(env, fromMs, toMs) {
  const id = env.GOOGLE_CALENDAR_ID;
  const data = await gfetch(env, '/calendar/v3/freeBusy', {
    method: 'POST',
    body: JSON.stringify({ timeMin: new Date(fromMs).toISOString(), timeMax: new Date(toMs).toISOString(), items: [{ id }] }),
  });
  const cal = data?.calendars?.[id];
  if (!cal || (cal.errors && cal.errors.length)) throw new Error('google_freebusy_calendar_error');
  return (cal.busy || []).map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
}

const TYPE_LABEL = {
  law_firm: 'Law firm', professional_services: 'Other professional services firm',
  business: 'Other business', individual: 'Individual / not representing a company', other: 'Other',
};

export async function createEvent(env, b) {
  const id = encodeURIComponent(env.GOOGLE_CALENDAR_ID);
  const event = await gfetch(env, `/calendar/v3/calendars/${id}/events`, {
    method: 'POST',
    body: JSON.stringify({
      summary: `Call: ${b.name} (${TYPE_LABEL[b.companyType]})`,
      description: [
        `Call this number: ${b.phone}`,
        `Name: ${b.name}`,
        `Company type: ${TYPE_LABEL[b.companyType]}`,
        `Visitor's time zone: ${b.tz}`,
        `Language: ${b.lang === 'es' ? 'Spanish' : 'English'}`,
        'Booked through discretelogicsystems.com',
      ].join('\n'),
      start: { dateTime: new Date(b.start).toISOString() },
      end: { dateTime: new Date(b.end).toISOString() },
      visibility: 'private',
      transparency: 'opaque',
    }),
  });
  return event.id;
}

export async function moveEvent(env, eventId, start, end) {
  const id = encodeURIComponent(env.GOOGLE_CALENDAR_ID);
  await gfetch(env, `/calendar/v3/calendars/${id}/events/${encodeURIComponent(eventId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ start: { dateTime: new Date(start).toISOString() }, end: { dateTime: new Date(end).toISOString() } }),
  });
}

export async function deleteEvent(env, eventId) {
  const id = encodeURIComponent(env.GOOGLE_CALENDAR_ID);
  await gfetch(env, `/calendar/v3/calendars/${id}/events/${encodeURIComponent(eventId)}`, { method: 'DELETE' });
}

export { TYPE_LABEL };
