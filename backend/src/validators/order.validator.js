// Aturan data untuk checkout.
// Contoh body: { "items": [ { "productId": 1, "qty": 2 }, { "productId": 3, "qty": 1 } ] }
import Joi from 'joi';

const item = Joi.object({
  productId: Joi.number().integer().min(1).required().messages({
    'any.required': 'productId wajib diisi',
    'number.base': 'productId harus berupa angka',
    'number.integer': 'productId harus bilangan bulat',
    'number.min': 'productId tidak valid',
  }),
  qty: Joi.number().integer().min(1).max(100).required().messages({
    'any.required': 'Jumlah wajib diisi',
    'number.base': 'Jumlah harus berupa angka',
    'number.integer': 'Jumlah harus bilangan bulat',
    'number.min': 'Jumlah minimal 1',
    'number.max': 'Jumlah maksimal 100 per produk',
  }),
});

export const checkoutSchema = Joi.object({
  items: Joi.array().items(item).min(1).max(20).unique('productId').required().messages({
    'any.required': 'Pilih minimal satu produk',
    'array.base': 'items harus berupa daftar',
    'array.min': 'Pilih minimal satu produk',
    'array.max': 'Maksimal 20 produk dalam satu pesanan',
    'array.unique': 'Produk yang sama tidak boleh muncul dua kali',
  }),
}).required();
