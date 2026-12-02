const express = require('express');
const {
  getVendors,
  getVendorById,
  createVendor,
  updateVendor,
  deleteVendor,
} = require('../controllers/vendorController');
const requireEmployee = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireEmployee);
router.route('/').get(getVendors).post(createVendor);
router.route('/:id').get(getVendorById).put(updateVendor).patch(updateVendor).delete(deleteVendor);

module.exports = router;
