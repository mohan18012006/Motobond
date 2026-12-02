const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    employeeId: { type: String, required: true, unique: true, trim: true, uppercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: false, minlength: 8 },
    role: { type: String, required: true, enum: ['employee'], default: 'employee' },
  },
  { timestamps: true },
);

employeeSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

employeeSchema.set('toJSON', {
  transform(_document, employee) {
    delete employee.password;
    delete employee.__v;
    return employee;
  },
});

module.exports = mongoose.model('Employee', employeeSchema);
