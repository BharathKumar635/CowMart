import express from 'express';
import Product from '../models/Product.js';
import { createCatalogController } from '../controllers/catalogController.js';

const router = express.Router();
const controller = createCatalogController(Product, 'Product');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
