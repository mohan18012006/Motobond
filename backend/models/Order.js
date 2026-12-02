const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    idempotencyKey: { type: String, trim: true, unique: true, sparse: true },
    requestHash: { type: String, select: false },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    address: { type: String, required: true, trim: true },
    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        quantity: { type: Number, required: true, min: 1 },
        productName: { type: String, required: true, trim: true },
        unitPrice: { type: Number, required: true, min: 0 },
      },
    ],
    totalAmount: { type: Number, required: true, min: 0 },
    orderStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true },
);

orderSchema.path('products').validate(
  (products) => products.length > 0,
  'An order must contain at least one product',
);

orderSchema.set('toJSON', {
  transform(_document, order) {
    delete order.idempotencyKey;
    delete order.requestHash;
    delete order.__v;
    return order;
  },
});

module.exports = mongoose.model('Order', orderSchema);
