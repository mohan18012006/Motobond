const crypto = require('node:crypto');
const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    rollId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      default: () => `ROLL-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
    },
    originalLength: { type: Number, required: true, min: 0.01 },
    remainingLength: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

inventorySchema.index({ productId: 1, remainingLength: 1 });

module.exports = mongoose.model('Inventory', inventorySchema);
