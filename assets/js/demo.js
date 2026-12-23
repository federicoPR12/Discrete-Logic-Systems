// The demo page. The conversation itself is the service's own code.
import { start, step, stopText, keyword, alertEmail } from './demo-flow.js';

const $ = (id) => document.getElementById(id);
const T = JSON.parse($('demo-strings').textContent);
const CALLER = '+13055550147';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh = () => ({ stage: 'idle', state: null, stopped: false, log: [], mail: [] });
let S = fresh();
let run = 0; // cancels timers from an earlier call

function firm() {
  const name = $('firm').value.trim() || T.fallback;
  return {
    name, smsName: name, spanish: true, defaultLang: T.lang, staffLang: T.lang, retentionDays: 30,
    intakeUrl: 'yourfirm.example/start', intakeUrlEs: 'yourfirm.example/inicio',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
const fill = (t) => t.replace('{firm}', () => firm().name);
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

function email(kind, d = {}) {
  const at = Date.now();
  const m = alertEmail(firm(), kind, { at, phone: CALLER, ...d });
  S.mail.unshift({ kind, at, subject: m.subject, parts: m.text.split('\n\n').slice(1, -1) });
}

function mailCard(m, i, n) {
  const card = el('article', `mail k-${m.kind}${n && i === 0 ? ' fresh' : ''}`);
  const top = el('div', 'mail-top');
  top.append(el('span', 'kind', T.tags[m.kind]), el('span', '', new Date(m.at).toLocaleTimeString(T.lang === 'es' ? 'es-US' : 'en-US', { hour: 'numeric', minute: '2-digit' })));
  card.append(top, el('h3', '', m.subject), ...m.parts.map((p) => el('p', '', p)));
  return card;
}

function nothing() {
  const box = el('div', 'nothing');
  const img = el('img'); img.src = $('demo-strings').dataset.art; img.alt = ''; img.width = 640; img.height = 640;
  box.append(img, el('p', '', T.empty));
  return box;
}

function draw(isNew) {
  const f = firm();
  const letter = (f.name.match(/[\p{L}\p{N}]/u) || ['?'])[0].toUpperCase();
  $('mono').textContent = $('mono2').textContent = letter;
  $('dial-name').textContent = $('texts-name').textContent = f.name;
  const texting = S.stage === 'texts';
  $('dial').hidden = texting; $('texts').hidden = !texting;
  $('dial').className = 'dial' + (S.stage === 'idle' ? '' : ' ringing') + (S.stage === 'calling' ? ' live' : '');
  $('dial-state').textContent = { idle: T.ready, calling: T.calling, missed: T.noAnswer }[S.stage] || '';
  $('voice').textContent = S.stage === 'missed' ? fill(T.voice) : '';
  $('call').textContent = T.call;
  $('again').hidden = S.stage === 'idle';
  $('log').replaceChildren(...S.log.map(([who, text], i) => el('p', who + (isNew && i === S.log.length - 1 ? ' fresh' : ''), text)));
  $('log').scrollTop = $('log').scrollHeight;
  const es = S.state && S.state.lang === 'es';
  const asking = texting && !S.stopped && S.state.stage === 'ask';
  $('picks').replaceChildren(...(asking ? [['1', es ? T.oneEs : T.one], ['2', es ? T.twoEs : T.two], ['3', es ? T.threeEs : T.three]] : []).map(([n, label]) => {
    const b = el('button', '', `${n}  ${label}`); b.type = 'button'; b.onclick = () => send(n); return b;
  }));
  $('inbox').replaceChildren(...(S.mail.length ? S.mail.map((m, i) => mailCard(m, i, isNew)) : [nothing()]));
}

function call() {
  const mine = ++run;
  const after = (ms, fn) => setTimeout(() => { if (mine === run) fn(); }, calm ? ms / 3 : ms);
  S = { ...fresh(), stage: 'calling' };
  draw();
  after(2000, () => { S.stage = 'missed'; draw(); });
  after(5200, () => {
    const first = start(firm());
    S.stage = 'texts'; S.state = first.state;
    S.log.push(['note', T.missedAt], ['them', first.text]);
    email('missed');
    draw(true);
  });
}

function send(text) {
  const body = text.trim();
  if (!body || S.stage !== 'texts') return;
  S.log.push(['me', body]);
  const word = keyword(body);
  if (word === 'STOP') { if (!S.stopped) S.log.push(['them', stopText(firm(), S.state.lang)]); S.stopped = true; }
  else if (word === 'START') { S.stopped = false; S.log.push(['note', T.on]); }
  else if (word === 'HELP') S.log.push(['them', fill(T.help)]);
  else {
    const r = step(firm(), S.state, body);
    S.state = r.state;
    if (r.reply && !S.stopped) S.log.push(['them', r.reply]);
    if (r.alert) email(r.alert.kind, { note: r.alert.note, lang: r.state.lang });
  }
  draw(true);
}

function reset() { run++; S = fresh(); draw(); }

$('call').addEventListener('click', call);
$('again').addEventListener('click', () => { reset(); $('call').focus(); });
$('compose').addEventListener('submit', (e) => { e.preventDefault(); send($('msg').value); $('msg').value = ''; });
$('firm').addEventListener('input', () => { if (S.stage === 'idle') draw(); else reset(); });

// A link can carry a firm's name after the # sign, which browsers never send
// to the server: demo.html#firm=Garcia%20Law
const linked = new URLSearchParams(location.hash.slice(1)).get('firm');
$('firm').value = linked ? linked.slice(0, 48) : T.sampleFirm;
draw();
window.dlsDemo = { get: () => ({ S: S.stage === 'texts' ? S : fresh(), firm: $('firm').value, msg: $('msg').value }), set: (d) => { S = d.S; $('firm').value = d.firm; $('msg').value = d.msg; draw(); } };
