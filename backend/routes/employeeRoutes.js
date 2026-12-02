const express = require('express');
const {
  registerEmployee,
  loginEmployee,
  getEmployeeProfile,
} = require('../controllers/employeeController');
const requireEmployee = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerEmployee);
router.post('/login', loginEmployee);
router.get('/profile', requireEmployee, getEmployeeProfile);

module.exports = router;
