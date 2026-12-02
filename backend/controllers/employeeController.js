const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const getJwtSecret = require('../config/jwt');

function createToken(employee) {
  return jwt.sign(
    { role: employee.role },
    getJwtSecret(),
    { subject: employee._id.toString(), expiresIn: '8h' },
  );
}

async function registerEmployee(req, res, next) {
  try {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const employeeId = typeof body.employeeId === 'string' ? body.employeeId.trim().toUpperCase() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name || !employeeId || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, employee ID, email, and password are required',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Enter a valid email address' });
    }
    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({
        success: false,
        message: 'Password must be 8 to 72 bytes long',
      });
    }

    const existingEmployee = await Employee.findOne({
      $or: [{ employeeId }, { email }],
    }).select('_id');
    if (existingEmployee) {
      return res.status(409).json({
        success: false,
        message: 'An employee with that ID or email already exists',
      });
    }

    const employee = await Employee.create({ name, employeeId, email, password });
    res.status(201).json({
      success: true,
      message: 'Employee registered successfully',
      data: { employee: employee.toJSON() },
    });
  } catch (error) {
    next(error);
  }
}

async function loginEmployee(req, res, next) {
  try {
    const body = req.body || {};
    const employeeId = typeof body.employeeId === 'string' ? body.employeeId.trim().toUpperCase() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!employeeId || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID, email, and password are required',
      });
    }

    const employee = await Employee.findOne({ employeeId, email }).select('+password');
    if (!employee || !(await bcrypt.compare(password, employee.password))) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect employee ID, email, or password',
      });
    }

    res.json({
      success: true,
      data: {
        token: createToken(employee),
        employee: employee.toJSON(),
      },
    });
  } catch (error) {
    next(error);
  }
}

function getEmployeeProfile(req, res) {
  res.json({ success: true, data: { employee: req.employee.toJSON() } });
}

module.exports = { registerEmployee, loginEmployee, getEmployeeProfile };
