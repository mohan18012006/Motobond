const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStock,
} = require('../controllers/productController');
const requireEmployee = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.post('/', requireEmployee, createProduct);
router.put('/:id/stock', requireEmployee, updateProductStock);
router.get('/:id', getProductById);
router.put('/:id', requireEmployee, updateProduct);
router.patch('/:id', requireEmployee, updateProduct);
router.delete('/:id', requireEmployee, deleteProduct);

module.exports = router;
