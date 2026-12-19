import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { isValidTimeZone } from './time.js';

export const COMPANY_TYPES = ['law_firm', 'professional_services', 'business', 'individual', 'other'];

// Returns { ok: true, value } or { ok: false, errors: { field: code } }.
export function validateBooking(body) {
  const errors = {};
  const value = {};

  const name = typeof body.name === 'string' ? body.name.normalize('NFC').trim().replace(/\s+/g, ' ') : '';
  if (!name) errors.name = 'required';
  else if (name.length > 100) errors.name = 'too_long';
  else if (!/\p{L}/u.test(name) || /[\p{Cc}<>{}\\]/u.test(name)) errors.name = 'invalid';
  else value.name = name;

  const phoneRaw = typeof body.phone === 'string' ? body.phone.trim() : '';
  if (!phoneRaw) errors.phone = 'required';
  else if (phoneRaw.length > 32 || /[^\d+\-().\s]/.test(phoneRaw)) errors.phone = 'invalid';
  else if (!phoneRaw.startsWith('+')) errors.phone = 'country_code';
  else {
    const p = parsePhoneNumberFromString(phoneRaw);
    if (!p || !p.isValid()) errors.phone = 'invalid';
    else value.phone = p.number; // E.164
  }

  if (!COMPANY_TYPES.includes(body.companyType)) errors.companyType = 'required';
  else value.companyType = body.companyType;

  const start = typeof body.slot === 'string' ? Date.parse(body.slot) : NaN;
  if (!Number.isFinite(start)) errors.slot = 'required';
  else value.start = start;

  value.lang = body.lang === 'es' ? 'es' : 'en';
  value.tz = isValidTimeZone(body.tz) ? body.tz : 'America/New_York';

  // Honeypot field that people never see; bots tend to fill it.
  if (typeof body.website === 'string' && body.website.length > 0) errors.form = 'rejected';

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export function validToken(t) {
  return typeof t === 'string' && /^[A-Za-z0-9_-]{43}$/.test(t);
}
