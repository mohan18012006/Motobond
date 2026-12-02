const StockHistory = require('../models/StockHistory');

async function getStockHistory(req, res, next) {
  try {
    const history = await StockHistory.find()
      .populate('productId', 'name sku')
      .sort({ date: -1 });
    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
}

async function createStockHistory(req, res, next) {
  try {
    const history = await StockHistory.create(req.body);
    res.status(201).json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
}

module.exports = { getStockHistory, createStockHistory };
