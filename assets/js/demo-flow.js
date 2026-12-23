// Copied from the missed-call-intake project (src/flow.js and src/alerts.js) by
// its "npm run demo" command, so the demo behaves exactly like the service.
// Do not edit here.
// The text conversation, with no network or storage. The live service and the
// demo page both run this file, so the demo always behaves like the product.

const T = {
  en: {
    first: (f) => `Hi, this is ${f.smsName}. Sorry we missed your call. Are you a new or existing client? Reply 1 for new, 2 for existing.${f.spanish ? ' Para español, responda 3.' : ''} Reply STOP to opt out.`,
    again: () => 'Sorry, I didn\'t catch that. Reply 1 if you are a new client or 2 if you are an existing client. We passed your message to our staff.',
    question: () => 'Are you a new or existing client? Reply 1 for new, 2 for existing.',
    newClient: (f) => `Thank you. Contacting us does not make you a client of the firm. To tell us about your situation and pick a time to talk, go here: ${f.intakeUrl}`,
    existing: () => 'Thank you. We let our staff know you called. You can reply with your name and a short reason for your call. Please leave out private case details.',
    ack: () => 'Thank you. We passed your message to our staff.',
    stopped: (f) => `You will not get more texts from ${f.smsName}.`,
  },
  es: {
    first: (f) => `Hola, le escribe ${f.smsName}. Disculpe que no pudimos contestar su llamada. ¿Es cliente nuevo o ya es cliente? Responda 1 si es nuevo, 2 si ya es cliente. For English, reply 3. Responda STOP para no recibir más mensajes.`,
    again: () => 'Disculpe, no entendí su respuesta. Responda 1 si es cliente nuevo o 2 si ya es cliente. Pasamos su mensaje a nuestro personal.',
    question: () => '¿Es cliente nuevo o ya es cliente? Responda 1 si es nuevo, 2 si ya es cliente.',
    newClient: (f) => `Gracias. Comunicarse con nosotros no lo convierte en cliente del bufete. Para contarnos su situación y elegir una hora para hablar, entre aquí: ${f.intakeUrlEs || f.intakeUrl}`,
    existing: () => 'Gracias. Avisamos a nuestro personal que usted llamó. Puede responder con su nombre y el motivo breve de su llamada. Por favor, no incluya detalles privados de su caso.',
    ack: () => 'Gracias. Pasamos su mensaje a nuestro personal.',
    stopped: (f) => `No recibirá más mensajes de ${f.smsName}.`,
  },
};

// Never auto-reply more than this many times per conversation (stops bot loops).
export const MAX_REPLIES = 8;

const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').trim();

const STOP = new Set(['stop', 'stopall', 'unsubscribe', 'cancel', 'end', 'quit', 'revoke', 'optout', 'opt out', 'alto', 'parar', 'cancelar', 'no mas']);
const START = new Set(['start', 'unstop']);
const HELP = new Set(['help', 'info']);

// Whole-message match only, so "cancel my appointment" is not an opt-out.
export function keyword(text) {
  const t = plain(text).replace(/[.!¡]/g, '').trim();
  if (STOP.has(t)) return 'STOP';
  if (START.has(t)) return 'START';
  if (HELP.has(t)) return 'HELP';
  return null;
}

const FILLER = new Set(['i', 'im', 'am', 'a', 'an', 'the', 'client', 'customer', 'cliente', 'soy', 'un', 'una', 'hi', 'hello', 'hola', 'please', 'por', 'favor']);
const WORDS = {
  new: ['one', 'uno', 'new', 'nuevo', 'nueva'],
  existing: ['two', 'dos', 'existing', 'current', 'existente', 'actual', 'ya'],
  language: ['three', 'tres', 'espanol', 'spanish', 'english', 'ingles'],
};

// Returns { choice, note }. When unsure it returns no choice: guessing wrong
// would send a person to the wrong place.
export function parseChoice(text) {
  const t = plain(text);
  const m = t.match(/^([123])(?:\s*[.):,-]\s*(.*))?$/s);
  if (m) {
    const at = String(text).search(/[.):,-]/);
    return { choice: ['new', 'existing', 'language'][m[1] - 1], note: m[2] ? String(text).slice(at + 1).trim() : '' };
  }
  const words = t.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w && !FILLER.has(w));
  if (words.length === 1) {
    for (const [choice, list] of Object.entries(WORDS)) if (list.includes(words[0])) return { choice, note: '' };
  }
  return { choice: null, note: '' };
}

export function start(firm) {
  const lang = firm.defaultLang === 'es' ? 'es' : 'en';
  return { state: { stage: 'ask', lang, type: null, retried: false, acked: false, replies: 0 }, text: T[lang].first(firm) };
}

export function stopText(firm, lang) { return T[lang === 'es' ? 'es' : 'en'].stopped(firm); }

// One message from the caller. Returns the new state, the reply to send (or
// null) and what to tell the staff (or null).
export function step(firm, prev, text) {
  const s = { ...prev };
  let reply = null;
  let alert = null;
  const body = String(text || '').trim();

  if (s.stage === 'ask') {
    const { choice, note } = parseChoice(body);
    if (choice === 'language' && firm.spanish) {
      s.lang = s.lang === 'es' ? 'en' : 'es';
      reply = T[s.lang].question(firm);
    } else if (choice === 'new') {
      s.type = 'new'; s.stage = 'open';
      reply = T[s.lang].newClient(firm);
      alert = { kind: 'new', note };
    } else if (choice === 'existing') {
      s.type = 'existing'; s.stage = 'open';
      reply = T[s.lang].existing(firm);
      alert = { kind: 'existing', note };
    } else {
      alert = { kind: 'message', note: body };
      if (!s.retried) { s.retried = true; reply = T[s.lang].again(firm); }
    }
  } else {
    alert = { kind: 'message', note: body };
    if (!s.acked) { s.acked = true; reply = T[s.lang].ack(firm); }
  }

  if (reply && s.replies >= MAX_REPLIES) reply = null;
  if (reply) s.replies += 1;
  return { state: s, reply, alert };
}
const phone = (p) => (/^\+1\d{10}$/.test(p) ? `(${p.slice(2, 5)}) ${p.slice(5, 8)}-${p.slice(8)}` : '');

const SUBJECT = {
  en: {
    missed: (p) => `Missed call: ${p}`, new: (p) => `New client inquiry: ${p}`, existing: (p) => `Existing client called: ${p}`,
    message: (p) => `Text message from ${p}`, voicemail: (p) => `Voicemail from ${p}`, undelivered: (p) => `Please call back: ${p}`,
  },
  es: {
    missed: (p) => `Llamada perdida: ${p}`, new: (p) => `Consulta de cliente nuevo: ${p}`, existing: (p) => `Llamó un cliente actual: ${p}`,
    message: (p) => `Mensaje de texto de ${p}`, voicemail: (p) => `Mensaje de voz de ${p}`, undelivered: (p) => `Por favor, devuelva la llamada: ${p}`,
  },
};
const WHY_NOT = {
  en: {
    hidden: 'The caller\'s number was hidden, so no text could be sent.',
    opted_out: 'This person asked not to get texts, so none was sent. Please call them.',
    recent: 'This person called recently and already got a text, so another was not sent.',
    daily_cap: 'Today\'s text limit was reached, so no text was sent. Please call them, and tell Discrete Logic Systems.',
    forwarding: 'The phone system passed along your own office number instead of the caller\'s. Please tell Discrete Logic Systems so call forwarding can be corrected.',
  },
  es: {
    hidden: 'El número estaba oculto, así que no se pudo enviar un mensaje de texto.',
    opted_out: 'Esta persona pidió no recibir mensajes, así que no se envió ninguno. Por favor, llámela.',
    recent: 'Esta persona llamó hace poco y ya recibió un mensaje, así que no se envió otro.',
    daily_cap: 'Se alcanzó el límite de mensajes de hoy, así que no se envió ninguno. Por favor, llámela y avise a Discrete Logic Systems.',
    forwarding: 'El sistema telefónico envió el número de su oficina en lugar del número de quien llamó. Avise a Discrete Logic Systems para corregir el desvío de llamadas.',
  },
};
const LINES = {
  en: {
    texted: 'We texted them and asked if they are a new or existing client.',
    new: 'They said they are a new client and got the link to your intake page.',
    existing: 'They said they are an existing client. They were told that staff know they called.',
    undelivered: 'Our text did not reach this caller. The number may be a landline. Please call them.',
    voicemail: (d, days) => [`They left a voicemail (${d.seconds} seconds). Listen here: ${d.link}`, `The link works for ${days} days. Do not forward it.`],
    wrote: 'They wrote:', phone: 'Phone', time: 'Time', language: 'Language', hidden: 'Number not shown', names: { en: 'English', es: 'Spanish' },
    footer: 'This email may contain confidential information.',
  },
  es: {
    texted: 'Le enviamos un mensaje de texto para preguntar si es cliente nuevo o actual.',
    new: 'Indicó que es cliente nuevo y recibió el enlace a su página de admisión.',
    existing: 'Indicó que ya es cliente. Se le dijo que el personal sabe que llamó.',
    undelivered: 'Nuestro mensaje no llegó a esta persona. Puede ser un teléfono fijo. Por favor, llámela.',
    voicemail: (d, days) => [`Dejó un mensaje de voz (${d.seconds} segundos). Escúchelo aquí: ${d.link}`, `El enlace funciona durante ${days} días. No lo reenvíe.`],
    wrote: 'Escribió:', phone: 'Teléfono', time: 'Hora', language: 'Idioma', hidden: 'Número oculto', names: { en: 'Inglés', es: 'Español' },
    footer: 'Este correo puede contener información confidencial.',
  },
};

// firm.staffLang chooses the language of staff emails ('en' or 'es').
export function alertEmail(firm, kind, d) {
  const lang = firm.staffLang === 'es' ? 'es' : 'en';
  const t = LINES[lang];
  const p = phone(d.phone) || t.hidden;
  const when = new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { timeZone: firm.timeZone, dateStyle: 'medium', timeStyle: 'short' }).format(d.at);
  const lines = [];
  if (kind === 'missed') lines.push(d.reason ? WHY_NOT[lang][d.reason] : t.texted);
  else if (kind === 'voicemail') lines.push(...t.voicemail(d, firm.retentionDays));
  else if (t[kind] && kind !== 'message') lines.push(t[kind]);
  if (d.note) lines.push(`${t.wrote}\n${d.note}`);
  lines.push(`${t.phone}: ${p}\n${t.time}: ${when}${d.lang ? `\n${t.language}: ${t.names[d.lang]}` : ''}`);
  lines.push(t.footer);
  return { subject: SUBJECT[lang][kind](p), text: `${firm.name}\n\n${lines.join('\n\n')}` };
}
