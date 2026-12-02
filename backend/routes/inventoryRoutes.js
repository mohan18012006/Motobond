const express = require('express');
const {
  getInventory,
  addInventory,
  cutTape,
} = require('../controllers/inventoryController');
const requireEmployee = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireEmployee);
router.route('/').get(getInventory).post(addInventory);
router.patch('/:id/cut', cutTape);

module.exports = router;
