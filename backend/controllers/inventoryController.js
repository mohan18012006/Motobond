const Inventory = require('../models/Inventory');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const Vendor = require('../models/Vendor');

async function getInventory(req, res, next) {
  try {
    const inventory = await Inventory.find({ remainingLength: { $gt: 0 } })
      .populate('productId', 'name sku category')
      .populate('vendor', 'vendorName');
    res.json({ success: true, data: inventory });
  } catch (error) {
    next(error);
  }
}

async function addInventory(req, res, next) {
  try {
    const { productId, vendor, rollId } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const selectedVendor = await Vendor.findById(vendor);
    if (!selectedVendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const originalLength = req.body.originalLength ?? product.rollLength;
    const inventory = await Inventory.create({
      productId,
      vendor,
      rollId: rollId?.trim() || undefined,
      originalLength,
      remainingLength: originalLength,
    });

    await StockHistory.create({
      productId,
      actionType: 'stock added',
      quantity: originalLength,
    });

    res.status(201).json({ success: true, data: inventory });
  } catch (error) {
    next(error);
  }
}

async function cutTape(req, res, next) {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Cut quantity must be greater than zero',
      });
    }

    const inventory = await Inventory.findOneAndUpdate(
      { _id: req.params.id, remainingLength: { $gte: quantity } },
      { $inc: { remainingLength: -quantity } },
      { new: true, runValidators: true },
    );

    if (!inventory) {
      const roll = await Inventory.findById(req.params.id);
      if (!roll) return res.status(404).json({ success: false, message: 'Roll not found' });
      return res.status(400).json({
        success: false,
        message: 'Cut quantity exceeds the remaining roll length',
      });
    }

    await StockHistory.create({
      productId: inventory.productId,
      actionType: 'tape cut',
      quantity,
    });

    res.json({ success: true, data: inventory });
  } catch (error) {
    next(error);
  }
}

module.exports = { getInventory, addInventory, cutTape };
