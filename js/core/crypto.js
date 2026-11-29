// Web Crypto AES-256-GCM + PBKDF2 helpers for the local vault.
const subtle = () => globalThis.crypto.subtle;

// Base64 in chunks: spreading a large Uint8Array into String.fromCharCode(...) can exceed the engine's
// argument limit (JavaScriptCore/Safari ~65k), which would make encrypted saves fail on iPhone.
export function bytesToBase64(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const CHUNK = 0x8000;
  let bin = '';
  for (let i = 0; i < u8.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, u8.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}

export function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export const vaultCrypto = {
  async deriveKey(passphrase, saltBytes) {
    const enc = new TextEncoder();
    const keyMaterial = await subtle().importKey(
      'raw',
      enc.encode(passphrase),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return subtle().deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },

  async encryptPayload(plainObj, passphrase) {
    const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(passphrase, salt);
    const enc = new TextEncoder();
    const cipherBuf = await subtle().encrypt(
      { name: 'AES-GCM', iv },
      key,
      enc.encode(JSON.stringify(plainObj))
    );
    return {
      encrypted: true,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      cipher: bytesToBase64(new Uint8Array(cipherBuf))
    };
  },

  async decryptPayload(envelope, passphrase) {
    const salt = base64ToBytes(envelope.salt);
    const iv = base64ToBytes(envelope.iv);
    const cipher = base64ToBytes(envelope.cipher);
    const key = await this.deriveKey(passphrase, salt);
    const plainBuf = await subtle().decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipher
    );
    const dec = new TextDecoder();
    return JSON.parse(dec.decode(plainBuf));
  }
};
