// Routes pesanan: /api/orders/...
import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { checkoutSchema, idSchema, filterSchema, statusSchema } from '../validators/order.validator.js';

const router = Router();

// Checkout (transaksi) — Rifqy
router.post('/', requireAuth, requireRole('CUSTOMER'), validate(checkoutSchema), orderController.checkout);

// Daftar & detail pesanan — Sri
// '/me' harus ditulis SEBELUM '/:id', kalau tidak "me" akan dianggap sebagai id.
router.get('/me', requireAuth, requireRole('CUSTOMER'), orderController.getMine);
router.get('/', requireAuth, requireRole('ADMIN'), validate(filterSchema, 'query'), orderController.getAll);
router.get('/:id', requireAuth, validate(idSchema, 'params'), orderController.getById);
router.patch(
  '/:id/status',
  requireAuth,
  requireRole('ADMIN'),
  validate(idSchema, 'params'),
  validate(statusSchema),
  orderController.updateStatus,
);

export default router;
