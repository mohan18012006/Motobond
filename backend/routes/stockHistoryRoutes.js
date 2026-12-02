const express = require('express');
const {
  getStockHistory,
  createStockHistory,
} = require('../controllers/stockHistoryController');
const requireEmployee = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireEmployee);
router.route('/').get(getStockHistory).post(createStockHistory);

module.exports = router;
