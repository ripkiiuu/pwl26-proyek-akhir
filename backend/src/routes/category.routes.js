// Routes: menentukan URL dan method.
import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { categorySchema, idSchema } from '../validators/category.validator.js';

const router = Router();
const adminSaja = [requireAuth, requireRole('ADMIN')];

router.get('/', categoryController.getAll);

router.post('/', ...adminSaja, validate(categorySchema), categoryController.create);
router.put('/:id', ...adminSaja, validate(idSchema, 'params'), validate(categorySchema), categoryController.update);
router.delete('/:id', ...adminSaja, validate(idSchema, 'params'), categoryController.remove);

export default router;
