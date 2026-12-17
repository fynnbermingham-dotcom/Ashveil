// Saves you can't lose: main slot + rolling backups + export code / file.
import { migrate } from './logic.js';

const KEY = 'ashveil.save', BAK = 'ashveil.bak', BAK_COUNT = 3, BAK_EVERY = 10 * 60 * 1000;
const PREFIX = 'ASHVEIL1:';

function checksum(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
const lean = s => { const c = { ...s }; c.enemy = null; return c; };

export function save(s) {
  s.savedAt = Date.now();
  const json = JSON.stringify(lean(s));
  try {
    localStorage.setItem(KEY, json);
    const last = +(localStorage.getItem(BAK + '.at') || 0);
    if (Date.now() - last > BAK_EVERY) {
      for (let i = BAK_COUNT - 1; i > 0; i--) { const v = localStorage.getItem(BAK + (i - 1)); if (v) localStorage.setItem(BAK + i, v); }
      localStorage.setItem(BAK + '0', json);
      localStorage.setItem(BAK + '.at', String(Date.now()));
    }
    return true;
  } catch (e) { return false; }
}

function parse(json) {
  try { const s = JSON.parse(json); if (s && typeof s === 'object' && s.up && s.stats) return migrate(s); } catch (e) { /* bad slot */ }
  return null;
}

// Tries the main slot, then each backup.
export function load() {
  const slots = [KEY]; for (let i = 0; i < BAK_COUNT; i++) slots.push(BAK + i);
  for (const k of slots) {
    let v = null; try { v = localStorage.getItem(k); } catch (e) { /* storage blocked */ }
    if (!v) continue;
    const s = parse(v);
    if (s) return { state: s, from: k };
  }
  return null;
}

export function wipe() { try { localStorage.removeItem(KEY); for (let i = 0; i < BAK_COUNT; i++) localStorage.removeItem(BAK + i); localStorage.removeItem(BAK + '.at'); } catch (e) { /* ignore */ } }

export function exportCode(s) {
  const json = JSON.stringify(lean({ ...s, savedAt: Date.now() }));
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return PREFIX + b64 + '.' + checksum(b64);
}

export function importCode(code) {
  code = (code || '').trim().replace(/\s+/g, '');
  if (!code.startsWith(PREFIX)) return { error: 'That does not look like an Ashveil save code.' };
  const body = code.slice(PREFIX.length), dot = body.lastIndexOf('.');
  if (dot < 0) return { error: 'The code is incomplete.' };
  const b64 = body.slice(0, dot), sum = body.slice(dot + 1);
  if (checksum(b64) !== sum) return { error: 'The code is damaged or cut off. Copy it again in full.' };
  let json; try { json = decodeURIComponent(escape(atob(b64))); } catch (e) { return { error: 'The code could not be read.' }; }
  const s = parse(json);
  return s ? { state: s } : { error: 'The code could not be read.' };
}

// Ask Safari to keep our storage (best effort).
export async function askPersist() {
  try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) { /* not supported */ }
  return false;
}
