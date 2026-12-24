// Backup file + reminder rules. Synthetic data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBackup, buildBackup, backupDue } from '../js/features/backup.js';
import { vaultCrypto, KDF_ITERATIONS } from '../js/core/crypto.js';

const DAY = 86400000;

test('backup: round trip, and only our own encrypted files are accepted', async () => {
  const env = await vaultCrypto.encryptPayload({ a: 1 }, 'synthetic-pass');
  assert.equal(env.iter, KDF_ITERATIONS);
  const parsed = parseBackup(buildBackup(env));
  assert.ok(parsed.ok && parsed.createdAt);
  assert.deepEqual(await vaultCrypto.decryptPayload(parsed.envelope, 'synthetic-pass'), { a: 1 });
  for (const bad of ['', '{}', 'nope', '[]', 'null', JSON.stringify({ kind: 'vault-backup', envelope: { encrypted: false, data: {} } })]) assert.equal(parseBackup(bad).ok, false);
});

test('crypto: same session key, new IV for every save; absurd round counts refused', async () => {
  const a = await vaultCrypto.encryptPayload({ a: 1 }, 'synthetic-pass');
  const b = await vaultCrypto.encryptPayload({ a: 1 }, 'synthetic-pass');
  assert.notEqual(a.iv, b.iv);
  await assert.rejects(vaultCrypto.decryptPayload({ ...a, iter: 1e9 }, 'synthetic-pass'));
  await assert.rejects(vaultCrypto.decryptPayload({ ...a, iter: 1 }, 'synthetic-pass'));
});

test('backup reminder: only with data, every 30 days, "later" = 14 days', () => {
  const now = 1e12;
  assert.equal(backupDue({}, false, now), false);
  assert.equal(backupDue({}, true, now), true);
  assert.equal(backupDue({ lastBackupAt: now - 5 * DAY }, true, now), false);
  assert.equal(backupDue({ lastBackupAt: now - 31 * DAY }, true, now), true);
  assert.equal(backupDue({ backupLaterAt: now - 3 * DAY }, true, now), false);
  assert.equal(backupDue({ backupLaterAt: now - 15 * DAY }, true, now), true);
});
