const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema(
  {
    vendorName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    address: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Vendor', vendorSchema);
