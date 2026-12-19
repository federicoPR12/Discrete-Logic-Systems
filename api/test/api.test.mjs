// Run with the mock services and `wrangler dev` running (see README).
import assert from 'node:assert/strict';

const API = 'http://localhost:8787';
const MOCK = 'http://127.0.0.1:9999';
const ORIGIN = 'http://localhost:8080';
let ipN = 1;

async function call(path, body, { origin = ORIGIN, ip } = {}) {
  const headers = { origin, 'cf-connecting-ip': ip || `10.0.0.${ipN++}` };
  if (body) headers['content-type'] = 'application/json';
  const res = await fetch(API + path, { method: body ? 'POST' : 'GET', headers, body: body ? JSON.stringify(body) : undefined });
  return { status: res.status, data: await res.json().catch(() => null) };
}
const control = (s) => fetch(MOCK + '/__control', { method: 'POST', body: JSON.stringify(s) });
const mockLog = async () => (await fetch(MOCK + '/__log')).json();
const visitor = (slot, extra = {}) => ({ name: 'José Ñúñez-O’Brien', phone: '+34 612 34 56 78', companyType: 'individual', slot, lang: 'es', tz: 'Europe/Madrid', website: '', ...extra });

const results = [];
async function test(name, fn) {
  try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.message]); }
}

await fetch(MOCK + '/__reset');
const avail = (await call('/api/availability')).data;

await test('availability is live and only lists open start times', async () => {
  assert.equal(avail.mode, 'live');
  assert.ok(avail.slots.length > 20);
  assert.deepEqual(Object.keys(avail).sort(), ['businessTz', 'callMinutes', 'mode', 'slots']);
});

const slotA = avail.slots[0];
let token;
await test('booking succeeds, creates calendar event, texts and emails owner', async () => {
  const r = await call('/api/book', visitor(slotA));
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.equal(r.data.status, 'confirmed');
  assert.equal(r.data.start, slotA);
  token = r.data.token;
  const log = await mockLog();
  assert.equal(log.events.length, 1);
  assert.match(log.events[0].description, /\+34612345678/);
  assert.equal(log.sms.length, 1);
  assert.equal(log.sms[0].to, process.env.OWNER_SMS_TO);
  assert.match(log.sms[0].body, /José Ñúñez-O’Brien/);
  assert.equal(log.emails.length, 1);
  assert.deepEqual(log.emails[0].to, ['federico@discretelogicsystems.com']);
});

await test('booked slot disappears from public availability', async () => {
  const a = (await call('/api/availability')).data;
  assert.ok(!a.slots.includes(slotA));
});

await test('same slot cannot be booked twice', async () => {
  const r = await call('/api/book', visitor(slotA, { name: 'Ana' }));
  assert.equal(r.status, 409);
});

await test('two simultaneous requests for one slot: exactly one wins', async () => {
  const slot = avail.slots[3];
  const rs = await Promise.all(Array.from({ length: 6 }, (_, i) => call('/api/book', visitor(slot, { name: 'Racer ' + i }))));
  assert.equal(rs.filter((r) => r.status === 201).length, 1);
  assert.equal(rs.filter((r) => r.status === 409).length, 5);
});

await test('slot busy on Google Calendar is refused', async () => {
  const slot = avail.slots[5];
  await control({ busy: [{ start: slot, end: new Date(Date.parse(slot) + 15 * 60e3).toISOString() }] });
  const a = (await call('/api/availability')).data;
  // availability cache may still list it for up to 60 s; booking re-checks the calendar fresh
  const r = await call('/api/book', visitor(slot));
  assert.equal(r.status, 409);
  await control({ busy: [] });
  assert.ok(a);
});

await test('invalid phone numbers are rejected with field codes', async () => {
  const bad = [['+1 555 000', 'invalid'], ['3055550100', 'country_code'], ['', 'required'], ['+1 (305) abc', 'invalid']];
  for (const [phone, code] of bad) {
    const r = await call('/api/book', visitor(avail.slots[7], { phone }));
    assert.equal(r.status, 400);
    assert.equal(r.data.fields.phone, code, phone);
  }
});

await test('missing name and company type are rejected', async () => {
  const r = await call('/api/book', visitor(avail.slots[7], { name: '  ', companyType: 'x' }));
  assert.equal(r.status, 400);
  assert.equal(r.data.fields.name, 'required');
  assert.equal(r.data.fields.companyType, 'required');
});

await test('times outside business hours or in the past are refused', async () => {
  const r1 = await call('/api/book', visitor('2026-12-21T03:00:00.000Z'));
  const r2 = await call('/api/book', visitor('2020-01-01T15:00:00.000Z'));
  assert.equal(r1.status, 409);
  assert.equal(r2.status, 409);
});

await test('manage link shows the booking without personal details', async () => {
  const r = await call('/api/manage', { token });
  assert.equal(r.status, 200);
  assert.equal(r.data.start, slotA);
  assert.ok(!JSON.stringify(r.data).includes('612'));
  assert.equal((await call('/api/manage', { token: 'x'.repeat(43) })).status, 404);
});

const slotB = avail.slots[10];
await test('reschedule moves the calendar event and alerts owner', async () => {
  const before = (await mockLog()).sms.length;
  const r = await call('/api/reschedule', { token, slot: slotB });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.start, slotB);
  const log = await mockLog();
  assert.equal(log.patched.length, 1);
  assert.equal(log.sms.length, before + 1);
  assert.match(log.sms.at(-1).body, /rescheduled/);
  const a = (await call('/api/availability')).data;
  assert.ok(a.slots.includes(slotA), 'old slot reopened');
});

await test('cancel deletes the calendar event and alerts owner', async () => {
  const r = await call('/api/cancel', { token });
  assert.equal(r.status, 200);
  const log = await mockLog();
  assert.equal(log.deleted.length, 1);
  assert.match(log.sms.at(-1).body, /cancelled/);
  assert.equal((await call('/api/manage', { token })).status, 404);
});

await test('calendar outage: availability switches to request mode', async () => {
  await control({ calendarDown: true });
  await new Promise((r) => setTimeout(r, 61e3)); // let the 60 s free/busy cache expire
  const a = (await call('/api/availability')).data;
  assert.equal(a.mode, 'request');
  assert.ok(a.slots.length > 0);
});

await test('calendar outage: booking becomes a pending request and owner is alerted', async () => {
  const before = (await mockLog()).sms.length;
  const r = await call('/api/book', visitor(avail.slots[12], { lang: 'en', name: 'Pat' }));
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.equal(r.data.status, 'pending');
  const log = await mockLog();
  assert.equal(log.sms.length, before + 1);
  assert.match(log.sms.at(-1).body, /REQUEST/);
});

await test('calendar AND alerts down: visitor is told it failed, nothing is kept', async () => {
  await control({ calendarDown: true, smsDown: true, emailDown: true });
  const slot = avail.slots[14];
  const r = await call('/api/book', visitor(slot));
  assert.equal(r.status, 503);
  assert.equal(r.data.error, 'delivery_failed');
  await control({ calendarDown: false, smsDown: false, emailDown: false });
  const r2 = await call('/api/book', visitor(slot));
  assert.equal(r2.status, 201, 'slot released after failure');
});

await test('one alert channel down still delivers via the other', async () => {
  await control({ smsDown: true });
  const before = (await mockLog()).emails.length;
  const r = await call('/api/book', visitor(avail.slots[16]));
  assert.equal(r.status, 201);
  assert.equal((await mockLog()).emails.length, before + 1);
  await control({ smsDown: false });
});

await test('writes from other websites are refused', async () => {
  const r = await call('/api/book', visitor(avail.slots[18]), { origin: 'https://evil.example' });
  assert.equal(r.status, 403);
});

const LIMIT = Number(process.env.BOOK_RATE_LIMIT || 5);
await test(`rate limit: attempt ${LIMIT + 1} in an hour from one address is refused`, async () => {
  const ip = '10.9.9.' + Math.floor(Math.random() * 200);
  const codes = [];
  for (let i = 0; i <= LIMIT; i++) codes.push((await call('/api/book', visitor('2020-01-01T00:00:00.000Z'), { ip })).status);
  assert.deepEqual(codes, [...Array(LIMIT).fill(409), 429]);
});

for (const r of results) console.log(r.join(' | '));
const failed = results.filter((r) => r[0] === 'FAIL').length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
