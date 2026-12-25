// Routes: menentukan URL dan method.
import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';
import { validate } from '../middleware/validate.js';
import { categorySchema, idSchema } from '../validators/category.validator.js';

const router = Router();

router.get('/', categoryController.getAll);

// TODO: tambahkan middleware login + role ADMIN dari Rifqy pada tiga route di bawah
router.post('/', validate(categorySchema), categoryController.create);
router.put('/:id', validate(idSchema, 'params'), validate(categorySchema), categoryController.update);
router.delete('/:id', validate(idSchema, 'params'), categoryController.remove);

export default router;
