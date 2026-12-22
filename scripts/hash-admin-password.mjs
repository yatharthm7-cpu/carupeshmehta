#!/usr/bin/env node
// Makes the value for ADMIN_PASSWORD_HASH.
// Usage:  node scripts/hash-admin-password.mjs
// Type the password when asked (it is read from the keyboard, not the command line,
// so it never lands in your shell history). Paste the printed line into the server's .env as
// ADMIN_PASSWORD_HASH, then delete ADMIN_PASSWORD there.
import crypto from 'node:crypto';
import readline from 'node:readline';

const N = 32768;
const r = 8;
const p = 1;

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
const originalWrite = rl._writeToOutput?.bind(rl);
let muted = false;
rl._writeToOutput = (s) => {
  if (!muted) originalWrite?.(s);
};

process.stdout.write('Admin password (input hidden): ');
muted = true;
rl.question('', (password) => {
  muted = false;
  rl.close();
  process.stdout.write('\n');
  if (password.length < 12) {
    console.error('Please use at least 12 characters.');
    process.exit(1);
  }
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 32, { N, r, p, maxmem: 128 * 1024 * 1024 });
  console.log(`\nADMIN_PASSWORD_HASH=scrypt$${N}$${r}$${p}$${salt.toString('base64url')}$${hash.toString('base64url')}`);
});
