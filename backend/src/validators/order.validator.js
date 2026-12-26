// Aturan data untuk pesanan.
// checkoutSchema: Rifqy. idSchema & statusSchema: Sri.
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

// Contoh body: { "items": [ { "productId": 1, "qty": 2 }, { "productId": 3, "qty": 1 } ] }
export const checkoutSchema = Joi.object({
  items: Joi.array().items(item).min(1).max(20).unique('productId').required().messages({
    'any.required': 'Pilih minimal satu produk',
    'array.base': 'items harus berupa daftar',
    'array.min': 'Pilih minimal satu produk',
    'array.max': 'Maksimal 20 produk dalam satu pesanan',
    'array.unique': 'Produk yang sama tidak boleh muncul dua kali',
  }),
}).required();

// ID pesanan di URL, contoh: /api/orders/5
export const idSchema = Joi.object({
  id: Joi.number().integer().min(1).required().messages({
    '*': 'ID pesanan harus berupa angka bulat positif',
  }),
});

// Filter daftar pesanan admin, contoh: /api/orders?status=PENDING (boleh dikosongkan)
export const filterSchema = Joi.object({
  status: Joi.string().valid('PENDING', 'SELESAI').messages({
    'any.only': 'Filter status hanya boleh PENDING atau SELESAI',
  }),
});

// Contoh body: { "status": "SELESAI" }
export const statusSchema = Joi.object({
  status: Joi.string().valid('PENDING', 'SELESAI').required().messages({
    'any.required': 'Status wajib diisi',
    'any.only': 'Status hanya boleh PENDING atau SELESAI',
    'string.base': 'Status harus berupa teks',
  }),
}).required();
