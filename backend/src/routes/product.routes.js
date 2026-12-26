// Routes: menentukan URL dan method.
import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import { validate } from '../middleware/validate.js';
import { idSchema, productSchema, querySchema } from '../validators/product.validator.js';

const router = Router();

router.get('/', validate(querySchema, 'query'), productController.getAll);
router.get('/:id', validate(idSchema, 'params'), productController.getById);

// TODO: tambahkan middleware login + role ADMIN dari Rifqy pada tiga route di bawah
router.post('/', validate(productSchema), productController.create);
router.put('/:id', validate(idSchema, 'params'), validate(productSchema), productController.update);
router.delete('/:id', validate(idSchema, 'params'), productController.remove);

export default router;
