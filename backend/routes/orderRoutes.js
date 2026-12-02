const express = require('express');
const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const requireEmployee = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', requireEmployee, getOrders);
router.post('/', createOrder);
router.get('/:id', getOrderById);
router.put('/:id/status', requireEmployee, updateOrderStatus);

module.exports = router;
