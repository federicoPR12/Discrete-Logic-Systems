// Local stand-in for Google Calendar, Twilio and Resend, used only for tests.
// Control: POST /__control {calendarDown, busy:[{start,end}], smsDown, emailDown}
//          GET  /__log  -> everything the API sent (events, sms, emails)
import http from 'node:http';

const state = { calendarDown: false, busy: [], smsDown: false, emailDown: false };
const log = { events: [], sms: [], emails: [], deleted: [], patched: [] };

function read(req) {
  return new Promise((r) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => r(b)); });
}
function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(data === undefined ? '' : JSON.stringify(data));
}

http.createServer(async (req, res) => {
  const body = await read(req);
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/__control') { Object.assign(state, JSON.parse(body || '{}')); return send(res, 200, state); }
  if (u.pathname === '/__reset') { Object.assign(state, { calendarDown: false, busy: [], smsDown: false, emailDown: false }); for (const k in log) log[k] = []; return send(res, 200, {}); }
  if (u.pathname === '/__log') return send(res, 200, log);
  if (u.pathname === '/token') return send(res, 200, { access_token: 'test-token', expires_in: 3600 });

  if (u.pathname.startsWith('/calendar/')) {
    if (state.calendarDown) return send(res, 503, { error: 'backendError' });
    if (u.pathname === '/calendar/v3/freeBusy') {
      const { items } = JSON.parse(body);
      return send(res, 200, { calendars: { [items[0].id]: { busy: state.busy.concat(log.events.filter((e) => !e.deleted).map((e) => ({ start: e.start.dateTime, end: e.end.dateTime }))) } } });
    }
    const m = u.pathname.match(/\/events(?:\/(.+))?$/);
    if (m && req.method === 'POST') { const ev = JSON.parse(body); ev.id = 'ev' + (log.events.length + 1); log.events.push(ev); return send(res, 200, ev); }
    if (m && req.method === 'PATCH') { const ev = log.events.find((e) => e.id === m[1]); Object.assign(ev, JSON.parse(body)); log.patched.push(m[1]); return send(res, 200, ev); }
    if (m && req.method === 'DELETE') { const ev = log.events.find((e) => e.id === m[1]); if (ev) ev.deleted = true; log.deleted.push(m[1]); return send(res, 204); }
  }
  if (u.pathname.includes('/Messages.json')) {
    if (state.smsDown) return send(res, 500, {});
    const p = new URLSearchParams(body);
    log.sms.push({ to: p.get('To'), from: p.get('From'), body: p.get('Body') });
    return send(res, 201, { sid: 'SM1' });
  }
  if (u.pathname === '/emails') {
    if (state.emailDown) return send(res, 500, {});
    log.emails.push(JSON.parse(body));
    return send(res, 200, { id: 'em1' });
  }
  send(res, 404, {});
}).listen(9999, () => console.log('mock services on :9999'));
