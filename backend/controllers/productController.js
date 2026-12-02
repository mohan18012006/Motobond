const Product = require('../models/Product');

async function getProducts(req, res, next) {
  try {
    const products = await Product.find().sort({ name: 1 });
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
}

async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
}

async function updateProductStock(req, res, next) {
  try {
    const body = req.body || {};
    const quantity = Number(body.quantity);
    const operation = body.operation || 'set';
    if (body.quantity === undefined || body.quantity === null || body.quantity === ''
      || !Number.isInteger(quantity) || quantity < 0 || !['set', 'add'].includes(operation)) {
      return res.status(400).json({
        success: false,
        message: 'Stock quantity must be a non-negative whole number',
      });
    }

    const update = operation === 'add'
      ? { $inc: { stock: quantity } }
      : { $set: { stock: quantity } };
    const product = await Product.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStock,
};
