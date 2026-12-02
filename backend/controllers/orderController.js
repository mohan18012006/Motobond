const { createHash } = require('node:crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');

const orderStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

async function getOrders(req, res, next) {
  try {
    const orders = await Order.find({
      customerName: { $exists: true },
      products: { $type: 'array' },
    })
      .populate('products.productId', 'name sku price stock')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

async function getOrderById(req, res, next) {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      customerName: { $exists: true },
      products: { $type: 'array' },
    }).populate('products.productId', 'name sku price stock');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

async function createOrder(req, res, next) {
  const decrementedProducts = [];
  let savedOrder;
  let idempotencyKey;
  let requestHash;
  try {
    const body = req.body || {};
    idempotencyKey = typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim() : '';
    const products = Array.isArray(body.products) ? body.products : [];
    if (!body.customerName?.trim() || !body.phone?.trim() || !body.email?.trim()
      || !body.address?.trim() || products.length === 0 || !idempotencyKey || idempotencyKey.length > 128) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, email, address, idempotency key, and at least one product are required',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
      return res.status(400).json({ success: false, message: 'Enter a valid email address' });
    }

    const quantities = new Map();
    for (const item of products) {
      const quantity = Number(item.quantity);
      if (!item.productId || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: 'Each order item must have a product and a positive whole-number quantity',
        });
      }
      quantities.set(String(item.productId), (quantities.get(String(item.productId)) || 0) + quantity);
    }

    const requestDetails = {
      customerName: body.customerName.trim(),
      phone: body.phone.trim(),
      email: body.email.trim().toLowerCase(),
      address: body.address.trim(),
      products: [...quantities.entries()].sort(([first], [second]) => first.localeCompare(second)),
    };
    requestHash = createHash('sha256').update(JSON.stringify(requestDetails)).digest('hex');
    const previousOrder = await Order.findOne({ idempotencyKey }).select('+requestHash');
    if (previousOrder) {
      if (previousOrder.requestHash !== requestHash) {
        return res.status(409).json({
          success: false,
          message: 'This checkout key has already been used for a different order',
        });
      }
      return res.status(200).json({ success: true, data: previousOrder });
    }

    const existingProducts = await Product.find({ _id: { $in: [...quantities.keys()] } });
    if (existingProducts.length !== quantities.size) {
      return res.status(400).json({
        success: false,
        message: 'One or more products in the order do not exist',
      });
    }

    const productsById = new Map(existingProducts.map((product) => [String(product._id), product]));
    const orderProducts = [];
    for (const [productId, quantity] of quantities) {
      const product = productsById.get(productId);
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true, runValidators: true },
      );
      if (!updatedProduct) {
        if (decrementedProducts.length > 0) {
          await Product.bulkWrite(
            decrementedProducts.map(({ id, amount }) => ({
              updateOne: { filter: { _id: id }, update: { $inc: { stock: amount } } },
            })),
          );
          decrementedProducts.length = 0;
        }
        return res.status(409).json({
          success: false,
          message: `${product.name} does not have enough stock available`,
        });
      }
      decrementedProducts.push({ id: productId, amount: quantity });
      orderProducts.push({
        productId: product._id,
        quantity,
        productName: product.name,
        unitPrice: product.price,
      });
    }

    const totalAmount = orderProducts.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
    savedOrder = await Order.create({
      idempotencyKey,
      requestHash,
      customerName: body.customerName,
      phone: body.phone,
      email: body.email,
      address: body.address,
      products: orderProducts,
      totalAmount,
    });
    await StockHistory.insertMany(orderProducts.map((item) => ({
      productId: item.productId,
      orderId: savedOrder._id,
      actionType: 'order placed',
      quantity: item.quantity,
    })));

    res.status(201).json({ success: true, data: savedOrder });
  } catch (error) {
    if (savedOrder) {
      try {
        await StockHistory.deleteMany({ orderId: savedOrder._id });
        await Order.deleteOne({ _id: savedOrder._id });
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    if (decrementedProducts.length > 0) {
      try {
        await Product.bulkWrite(
          decrementedProducts.map(({ id, amount }) => ({
            updateOne: { filter: { _id: id }, update: { $inc: { stock: amount } } },
          })),
        );
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    if (error.code === 11000 && idempotencyKey) {
      try {
        const existingOrder = await Order.findOne({ idempotencyKey }).select('+requestHash');
        if (existingOrder) {
          if (existingOrder.requestHash !== requestHash) {
            return res.status(409).json({
              success: false,
              message: 'This checkout key has already been used for a different order',
            });
          }
          return res.status(200).json({ success: true, data: existingOrder });
        }
      } catch (lookupError) {
        return next(lookupError);
      }
    }
    next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!orderStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status' });
    }

    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, orderStatus: { $ne: 'Cancelled' }, customerName: { $exists: true } },
      { orderStatus: status },
      { new: true, runValidators: true },
    );
    if (!order) {
      const existingOrder = await Order.findOne({ _id: req.params.id, customerName: { $exists: true } });
      if (!existingOrder) return res.status(404).json({ success: false, message: 'Order not found' });
      return res.status(400).json({ success: false, message: 'Cancelled orders cannot be reopened' });
    }

    if (status === 'Cancelled') {
      await Product.bulkWrite(order.products.map(({ productId, quantity }) => ({
        updateOne: {
          filter: { _id: productId },
          update: { $inc: { stock: quantity } },
        },
      })));
      await StockHistory.insertMany(order.products.map(({ productId, quantity }) => ({
        productId,
        orderId: order._id,
        actionType: 'order cancelled',
        quantity,
      })));
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

module.exports = { getOrders, getOrderById, createOrder, updateOrderStatus };
