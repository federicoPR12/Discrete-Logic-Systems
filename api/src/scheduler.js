// One Durable Object instance holds every booking. Durable Objects process
// storage operations one at a time, so two visitors can never reserve the same
// slot: the second reserve() sees the first one's hold and fails.
import { DurableObject } from 'cloudflare:workers';

const HOLD_MS = 2 * 60 * 1000;
const DAY = 86400e3;

export class Scheduler extends DurableObject {
  async taken(fromMs, toMs) {
    const now = Date.now();
    const slots = await this.ctx.storage.list({ prefix: 'slot:' });
    const out = [];
    for (const [key, v] of slots) {
      const t = Number(key.slice(5));
      if (t < fromMs || t > toMs) continue;
      if (v.state === 'held' && v.heldUntil < now) continue;
      out.push(t);
    }
    return out;
  }

  // Atomically hold a slot. Returns true if this caller now owns it.
  async reserve(start, holder) {
    const key = `slot:${start}`;
    const cur = await this.ctx.storage.get(key);
    if (cur && !(cur.state === 'held' && cur.heldUntil < Date.now())) return false;
    await this.ctx.storage.put(key, { state: 'held', holder, heldUntil: Date.now() + HOLD_MS });
    await this.ensureAlarm();
    return true;
  }

  async release(start, holder) {
    const key = `slot:${start}`;
    const cur = await this.ctx.storage.get(key);
    if (cur && cur.holder === holder) await this.ctx.storage.delete(key);
  }

  async save(booking, tokenHash) {
    await this.ctx.storage.put({
      [`slot:${booking.start}`]: { state: booking.status, holder: booking.id },
      [`booking:${booking.id}`]: booking,
      [`tok:${tokenHash}`]: booking.id,
    });
    await this.ensureAlarm();
  }

  async byToken(tokenHash) {
    const id = await this.ctx.storage.get(`tok:${tokenHash}`);
    return id ? (await this.ctx.storage.get(`booking:${id}`)) || null : null;
  }

  // Move an existing booking to a slot this booking already holds.
  async move(id, newStart, newEnd) {
    const b = await this.ctx.storage.get(`booking:${id}`);
    if (!b) return null;
    const old = b.start;
    b.start = newStart; b.end = newEnd; b.updatedAt = Date.now();
    await this.ctx.storage.put({ [`booking:${id}`]: b, [`slot:${newStart}`]: { state: b.status, holder: id } });
    await this.ctx.storage.delete(`slot:${old}`);
    return b;
  }

  async cancel(id) {
    const b = await this.ctx.storage.get(`booking:${id}`);
    if (!b) return null;
    b.status = 'cancelled'; b.updatedAt = Date.now();
    await this.ctx.storage.put(`booking:${id}`, b);
    await this.ctx.storage.delete(`slot:${b.start}`);
    return b;
  }

  // Fixed-window rate limit keyed by a salted hash of the visitor's IP.
  async hit(key, limit, windowMs) {
    const k = `rl:${key}`;
    const now = Date.now();
    const cur = (await this.ctx.storage.get(k)) || { count: 0, reset: now + windowMs };
    if (cur.reset < now) { cur.count = 0; cur.reset = now + windowMs; }
    cur.count += 1;
    await this.ctx.storage.put(k, cur);
    await this.ensureAlarm();
    return cur.count <= limit;
  }

  async ensureAlarm() {
    if ((await this.ctx.storage.getAlarm()) == null) await this.ctx.storage.setAlarm(Date.now() + DAY / 4);
  }

  // Retention: delete booking records RETENTION_DAYS after the call, plus
  // expired holds and rate-limit counters.
  async alarm() {
    const now = Date.now();
    const retention = Number(this.env.RETENTION_DAYS || 90) * DAY;
    const all = await this.ctx.storage.list();
    const del = [];
    for (const [k, v] of all) {
      if (k.startsWith('booking:') && v.start + retention < now) {
        del.push(k);
        for (const [k2, v2] of all) if (k2.startsWith('tok:') && v2 === v.id) del.push(k2);
      } else if (k.startsWith('slot:') && (Number(k.slice(5)) < now - DAY || (v.state === 'held' && v.heldUntil < now))) {
        del.push(k);
      } else if (k.startsWith('rl:') && v.reset < now) {
        del.push(k);
      }
    }
    for (let i = 0; i < del.length; i += 128) await this.ctx.storage.delete(del.slice(i, i + 128));
    await this.ctx.storage.setAlarm(now + DAY / 4);
  }
}
