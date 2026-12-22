// Shared crypto helpers used by index.html (students) and admin.html (teacher).
// Each student's record is encrypted with a key derived from CIN + CNE (PBKDF2 → AES-GCM).
// data.json only contains opaque IDs and encrypted blobs: no names, no CIN, no grades in clear.
const NotesCrypto = (() => {
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  // "ab 123456 " -> "AB123456"
  const norm = (s) => String(s ?? '').normalize('NFKC').toUpperCase().replace(/\s+/g, '');

  const b64 = (buf) => {
    const b = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  };
  const unb64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
  const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');

  async function derive(cin, cne, saltB64, iterations) {
    const base = await crypto.subtle.importKey(
      'raw', enc.encode(norm(cin) + '|' + norm(cne)), 'PBKDF2', false, ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: unb64(saltB64), iterations, hash: 'SHA-256' }, base, 512
    );
    const key = await crypto.subtle.importKey(
      'raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']
    );
    const id = hex(bits.slice(32, 48));
    return { id, key };
  }

  async function encrypt(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
    const out = new Uint8Array(12 + ct.byteLength);
    out.set(iv);
    out.set(new Uint8Array(ct), 12);
    return b64(out);
  }

  async function decrypt(key, data) {
    const raw = unb64(data);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12));
    return JSON.parse(dec.decode(pt));
  }

  const randomSalt = () => b64(crypto.getRandomValues(new Uint8Array(16)));

  return { norm, derive, encrypt, decrypt, randomSalt };
})();

if (typeof module !== 'undefined') module.exports = NotesCrypto;
