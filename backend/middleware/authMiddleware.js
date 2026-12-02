const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const getJwtSecret = require('../config/jwt');

async function requireEmployee(req, res, next) {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Employee login is required' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
      return res.status(401).json({ success: false, message: 'Invalid employee session' });
    }

    const employee = await Employee.findById(payload.sub);
    if (!employee) {
      return res.status(401).json({ success: false, message: 'Invalid employee session' });
    }
    req.employee = employee;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired employee session' });
    }
    next(error);
  }
}

module.exports = requireEmployee;
