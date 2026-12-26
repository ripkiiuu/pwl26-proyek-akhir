// Routes: menentukan URL dan method.
import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { idSchema, productSchema, querySchema } from '../validators/product.validator.js';

const router = Router();
const adminSaja = [requireAuth, requireRole('ADMIN')];

router.get('/', validate(querySchema, 'query'), productController.getAll);
router.get('/:id', validate(idSchema, 'params'), productController.getById);

router.post('/', ...adminSaja, validate(productSchema), productController.create);
router.put('/:id', ...adminSaja, validate(idSchema, 'params'), validate(productSchema), productController.update);
router.delete('/:id', ...adminSaja, validate(idSchema, 'params'), productController.remove);

export default router;
