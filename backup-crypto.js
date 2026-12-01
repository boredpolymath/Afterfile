'use strict';

// Versioned, authenticated encryption for portable backups using browser Web Crypto.
const backupCrypto = (() => {
  const iterations = 600000;
  const encode = bytes => btoa(Array.from(bytes, value => String.fromCharCode(value)).join(''));
  const decode = text => Uint8Array.from(atob(text), character => character.charCodeAt(0));
  async function key(password, salt) {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password),
      'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2', hash:'SHA-256', salt, iterations},
      material, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
  }
  return {
    async encrypt(plan, password) {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt({name:'AES-GCM', iv},
        await key(password, salt), new TextEncoder().encode(JSON.stringify(plan)));
      return {encryptedBackupVersion:1, algorithm:'AES-256-GCM', kdf:'PBKDF2-SHA-256',
        iterations, salt:encode(salt), iv:encode(iv), ciphertext:encode(new Uint8Array(encrypted))};
    },
    async decrypt(envelope, password) {
      if (envelope.encryptedBackupVersion !== 1 || envelope.algorithm !== 'AES-256-GCM' ||
          envelope.kdf !== 'PBKDF2-SHA-256' || envelope.iterations !== iterations ||
          typeof envelope.ciphertext !== 'string' || envelope.ciphertext.length > 28000000) {
        throw Error('Unsupported encrypted backup.');
      }
      const salt = decode(envelope.salt);
      const iv = decode(envelope.iv);
      if (salt.length !== 16 || iv.length !== 12) throw Error('Invalid encrypted backup.');
      try {
        const plaintext = await crypto.subtle.decrypt({name:'AES-GCM', iv},
          await key(password, salt), decode(envelope.ciphertext));
        return JSON.parse(new TextDecoder().decode(plaintext));
      } catch {
        throw Error('Unable to unlock backup. Check the password and file.');
      }
    }
  };
})();
