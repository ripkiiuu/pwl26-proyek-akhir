// Unit test middleware requireAuth & requireRole (tanpa database).
// Jalankan: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'secret-khusus-tes';
const { requireAuth, requireRole } = await import('../src/middleware/auth.js');

// Menjalankan middleware dengan request palsu, lalu mengembalikan error (atau null) yang dikirim ke next().
function jalankan(middleware, req) {
  let hasil;
  middleware(req, {}, (err) => (hasil = err ?? null));
  return hasil;
}
const denganToken = (token) => ({ headers: { authorization: `Bearer ${token}` } });

test('requireAuth: token valid -> req.user terisi', () => {
  const token = jwt.sign({ sub: 7, role: 'CUSTOMER' }, process.env.JWT_SECRET);
  const req = denganToken(token);
  assert.equal(jalankan(requireAuth, req), null);
  assert.deepEqual(req.user, { id: 7, role: 'CUSTOMER' });
});

test('requireAuth: tanpa header -> 401 TOKEN_DIPERLUKAN', () => {
  const err = jalankan(requireAuth, { headers: {} });
  assert.equal(err.status, 401);
  assert.equal(err.code, 'TOKEN_DIPERLUKAN');
});

test('requireAuth: format header salah (bukan Bearer) -> 401', () => {
  const err = jalankan(requireAuth, { headers: { authorization: 'Basic abc' } });
  assert.equal(err.status, 401);
});

test('requireAuth: token kedaluwarsa -> 401 TOKEN_KEDALUWARSA', () => {
  const token = jwt.sign({ sub: 1, role: 'CUSTOMER', exp: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRET);
  const err = jalankan(requireAuth, denganToken(token));
  assert.equal(err.status, 401);
  assert.equal(err.code, 'TOKEN_KEDALUWARSA');
});

test('requireRole: role sesuai -> lolos', () => {
  assert.equal(jalankan(requireRole('ADMIN'), { user: { id: 1, role: 'ADMIN' } }), null);
});

test('requireRole: role tidak sesuai -> 403 AKSES_DITOLAK', () => {
  const err = jalankan(requireRole('ADMIN'), { user: { id: 2, role: 'CUSTOMER' } });
  assert.equal(err.status, 403);
  assert.equal(err.code, 'AKSES_DITOLAK');
});

test('requireRole: tanpa req.user -> 403 (tidak crash)', () => {
  assert.equal(jalankan(requireRole('ADMIN'), {}).status, 403);
});
