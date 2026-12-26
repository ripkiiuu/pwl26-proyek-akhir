// Routes pesanan: /api/orders/...
import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { checkoutSchema } from '../validators/order.validator.js';

const router = Router();

// Checkout (transaksi) — Rifqy
router.post('/', requireAuth, requireRole('CUSTOMER'), validate(checkoutSchema), orderController.checkout);

// Bagian Sri, contoh pemakaian middleware:
// router.get('/me', requireAuth, requireRole('CUSTOMER'), orderController.getMine);
// router.get('/', requireAuth, requireRole('ADMIN'), orderController.getAll);
// router.get('/:id', requireAuth, validate(idSchema, 'params'), orderController.getById);
// router.patch('/:id/status', requireAuth, requireRole('ADMIN'), validate(idSchema, 'params'), orderController.updateStatus);

export default router;
