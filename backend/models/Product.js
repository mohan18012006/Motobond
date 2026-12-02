const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true, uppercase: true, unique: true },
    category: { type: String, required: true, trim: true, default: 'Other Automotive Products' },
    price: { type: Number, required: true, min: 0 },
    rollLength: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true, default: '' },
    imageUrl: { type: String, trim: true, default: '' },
    stock: { type: Number, required: true, min: 0, default: 0, validate: Number.isInteger },
    compatibleCarBrand: { type: String, trim: true, default: '' },
    compatibleCarModel: { type: String, trim: true, default: '' },
    compatibleYear: { type: String, trim: true, default: '' },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Product', productSchema);
