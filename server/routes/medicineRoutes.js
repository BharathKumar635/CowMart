import express from 'express';
import Medicine from '../models/Medicine.js';
import { createCatalogController } from '../controllers/catalogController.js';

const router = express.Router();
const controller = createCatalogController(Medicine, 'Medicine');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
