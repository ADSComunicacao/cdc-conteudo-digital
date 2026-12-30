import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from './auth.ts';

describe('CDC auth helpers', () => {
  it('hashes a password with scrypt and verifies the correct secret', () => {
    const stored = hashPassword('SenhaForte!2026');
    assert.match(stored, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    assert.equal(verifyPassword('SenhaForte!2026', stored), true);
  });

  it('rejects an incorrect password', () => {
    const stored = hashPassword('SenhaForte!2026');
    assert.equal(verifyPassword('senha-errada', stored), false);
    assert.equal(verifyPassword('SenhaForte!2026', 'not-a-valid-hash'), false);
  });

  it('generates a 32-byte session token and stores it as SHA-256', () => {
    const token = generateSessionToken();
    assert.equal(token.length, 64);
    assert.match(token, /^[0-9a-f]{64}$/);
    assert.equal(Buffer.from(token, 'hex').length, 32);

    const hashed = hashSessionToken(token);
    const expected = crypto.createHash('sha256').update(token).digest('hex');
    assert.equal(hashed, expected);
    assert.equal(hashed.length, 64);
    assert.notEqual(hashed, token);
    assert.equal(hashSessionToken(token), hashed);
  });

  it('uses a unique salt for each password hash', () => {
    const a = hashPassword('mesma-senha');
    const b = hashPassword('mesma-senha');
    assert.notEqual(a, b);
    assert.equal(verifyPassword('mesma-senha', a), true);
    assert.equal(verifyPassword('mesma-senha', b), true);
  });
});
