// Unit test aturan validasi (Joi) untuk auth dan checkout.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema, loginSchema } from '../src/validators/auth.validator.js';
import { checkoutSchema } from '../src/validators/order.validator.js';

const opsi = { abortEarly: false, stripUnknown: true };

test('register: data benar lolos, email jadi huruf kecil', () => {
  const { error, value } = registerSchema.validate({ nama: 'Rifqy', email: 'Rifqy@Petalia.TEST', password: 'Rahasia123!' }, opsi);
  assert.equal(error, undefined);
  assert.equal(value.email, 'rifqy@petalia.test');
});

test('register: email demo berakhiran .test diterima', () => {
  assert.equal(loginSchema.validate({ email: 'admin@petalia.test', password: 'x' }).error, undefined);
});

test('register: semua kesalahan dilaporkan sekaligus', () => {
  const { error } = registerSchema.validate({ nama: 'A', email: 'bukan-email', password: '1' }, opsi);
  assert.equal(error.details.length, 3);
});

test('checkout: minimal 1 produk', () => {
  assert.ok(checkoutSchema.validate({ items: [] }, opsi).error);
});

test('checkout: produk yang sama tidak boleh dobel', () => {
  const { error } = checkoutSchema.validate({ items: [{ productId: 1, qty: 1 }, { productId: 1, qty: 2 }] }, opsi);
  assert.ok(error);
});

test('checkout: jumlah harus 1 sampai 100', () => {
  assert.ok(checkoutSchema.validate({ items: [{ productId: 1, qty: 0 }] }, opsi).error);
  assert.ok(checkoutSchema.validate({ items: [{ productId: 1, qty: 101 }] }, opsi).error);
  assert.equal(checkoutSchema.validate({ items: [{ productId: 1, qty: 5 }] }, opsi).error, undefined);
});
