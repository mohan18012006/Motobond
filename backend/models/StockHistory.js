const mongoose = require('mongoose');

const stockHistorySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    actionType: {
      type: String,
      enum: ['stock added', 'tape cut', 'order placed', 'order cancelled'],
      required: true,
    },
    quantity: { type: Number, required: true, min: 0.01 },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

module.exports = mongoose.model('StockHistory', stockHistorySchema);
