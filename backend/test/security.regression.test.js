// Tes regresi keamanan: memastikan celah yang sudah ditutup tidak terbuka lagi.
// Jalankan: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'secret-khusus-tes';
const { requireAuth, requireRole } = await import('../src/middleware/auth.js');
const { validate } = await import('../src/middleware/validate.js');
const { registerSchema } = await import('../src/validators/auth.validator.js');
const { checkoutSchema } = await import('../src/validators/order.validator.js');

function jalankan(middleware, req) {
  let hasil;
  middleware(req, {}, (err) => (hasil = err ?? null));
  return hasil;
}

test('REGRESI: register tidak bisa menyelundupkan role ADMIN', () => {
  const req = { body: { nama: 'Penyusup', email: 'x@petalia.test', password: 'Rahasia123!', role: 'ADMIN' } };
  assert.equal(jalankan(validate(registerSchema), req), null);
  assert.equal('role' in req.body, false, 'field role harus dibuang oleh validasi');
});

test('REGRESI: token yang role-nya diubah (tanda tangan palsu) ditolak', () => {
  // Penyerang mengambil token customer, mengganti role jadi ADMIN, lalu menandatangani dengan secret tebakan.
  const palsu = jwt.sign({ sub: 2, role: 'ADMIN' }, 'secret-tebakan-penyerang');
  const err = jalankan(requireAuth, { headers: { authorization: `Bearer ${palsu}` } });
  assert.equal(err.status, 401);
  assert.equal(err.code, 'TOKEN_TIDAK_VALID');
});

test('REGRESI: token tanpa tanda tangan (alg "none") ditolak', () => {
  const kepala = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const isi = Buffer.from(JSON.stringify({ sub: 2, role: 'ADMIN' })).toString('base64url');
  const err = jalankan(requireAuth, { headers: { authorization: `Bearer ${kepala}.${isi}.` } });
  assert.equal(err.status, 401);
});

test('REGRESI: customer tidak bisa mengakses fitur admin', () => {
  const token = jwt.sign({ sub: 2, role: 'CUSTOMER' }, process.env.JWT_SECRET);
  const req = { headers: { authorization: `Bearer ${token}` } };
  assert.equal(jalankan(requireAuth, req), null);
  assert.equal(jalankan(requireRole('ADMIN'), req).status, 403);
});

test('REGRESI: checkout tidak menerima total/harga dari klien', () => {
  const req = { body: { items: [{ productId: 1, qty: 1, harga: 1 }], total: 1, userId: 99 } };
  // Field asing di level atas dibuang; field asing di dalam item ditolak.
  const err = jalankan(validate(checkoutSchema), req);
  assert.ok(err === null ? !('total' in req.body) && !('userId' in req.body) : err.status === 400);
});

test('REGRESI: password terlalu pendek ditolak saat register', () => {
  const err = jalankan(validate(registerSchema), { body: { nama: 'Ab', email: 'a@petalia.test', password: '123' } });
  assert.equal(err.status, 400);
});
