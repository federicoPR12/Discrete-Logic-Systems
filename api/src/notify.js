// Owner alerts: a text message (Twilio) and an email (Resend) for every new,
// changed or cancelled booking. Visitors are never texted or emailed by this code.
import { formatForOwner } from './time.js';
import { TYPE_LABEL } from './google.js';

export function smsConfigured(env) {
  return Boolean(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_FROM && env.OWNER_SMS_TO);
}
export function emailConfigured(env) {
  return Boolean(env.RESEND_API_KEY && env.MAIL_FROM && env.OWNER_EMAIL);
}
export function notifyConfigured(env) {
  return smsConfigured(env) || emailConfigured(env);
}

const HEADLINE = {
  confirmed: 'New call booked',
  pending: 'New call REQUEST (calendar unavailable, please confirm)',
  rescheduled: 'Call rescheduled',
  cancelled: 'Call cancelled',
};

function message(env, kind, b, previousStart) {
  const tz = env.BUSINESS_TZ || 'America/New_York';
  const lines = [
    `Discrete Logic: ${HEADLINE[kind]}`,
    `When: ${formatForOwner(b.start, tz)}`,
  ];
  if (previousStart) lines.push(`Was: ${formatForOwner(previousStart, tz)}`);
  lines.push(
    `Name: ${b.name}`,
    `Phone: ${b.phone}`,
    `Type: ${TYPE_LABEL[b.companyType]}`,
    `Their time zone: ${b.tz} | Language: ${b.lang === 'es' ? 'Spanish' : 'English'}`,
  );
  if (kind === 'pending') lines.push('This time is NOT on your calendar yet. Add it, or call them to arrange another time.');
  return lines.join('\n');
}

async function sendSms(env, body) {
  const base = env.TWILIO_API_BASE || 'https://api.twilio.com';
  const res = await fetch(`${base}/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`, {
    method: 'POST',
    headers: {
      authorization: 'Basic ' + btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`),
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: env.OWNER_SMS_TO, From: env.TWILIO_FROM, Body: body }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`twilio_${res.status}`);
}

async function sendEmail(env, subject, text) {
  const base = env.RESEND_API_BASE || 'https://api.resend.com';
  const res = await fetch(`${base}/emails`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [env.OWNER_EMAIL], subject, text }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    // Resend's error name and message describe the request (sender, domain, key),
    // never the booking, so they are safe to log and say what to fix.
    let detail = '';
    try { const e = await res.json(); detail = ` ${e.name || ''}: ${String(e.message || '').slice(0, 160)}`; } catch {}
    throw new Error(`resend_${res.status}${detail}`);
  }
}

// Sends both alerts. Resolves to { sms, email } with true/false for each channel.
export async function notifyOwner(env, kind, booking, previousStart) {
  const text = message(env, kind, booking, previousStart);
  const subject = `${HEADLINE[kind]}: ${formatForOwner(booking.start, env.BUSINESS_TZ || 'America/New_York')}`;
  const [sms, email] = await Promise.allSettled([
    smsConfigured(env) ? sendSms(env, text) : Promise.reject(new Error('sms_not_configured')),
    emailConfigured(env) ? sendEmail(env, subject, text + '\n\nThis message contains personal information. Do not forward it.') : Promise.reject(new Error('email_not_configured')),
  ]);
  // Log only the failure code, never the message content.
  if (sms.status === 'rejected') console.error('notify', sms.reason.message);
  if (email.status === 'rejected') console.error('notify', email.reason.message);
  return { sms: sms.status === 'fulfilled', email: email.status === 'fulfilled' };
}
