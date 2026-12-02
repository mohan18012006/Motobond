const assert = require('node:assert/strict');
const test = require('node:test');
const Order = require('../models/Order');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const { createOrder, updateOrderStatus } = require('../controllers/orderController');

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('orders combine duplicate product lines and reserve stock before saving', async () => {
  const originalFind = Product.find;
  const originalFindOneAndUpdate = Product.findOneAndUpdate;
  const originalFindOrder = Order.findOne;
  const originalCreateOrder = Order.create;
  const originalInsertHistory = StockHistory.insertMany;
  let stockFilter;
  let stockUpdate;
  let savedOrder;
  const product = { _id: 'product-id', name: 'Tyre', price: 2500, stock: 10 };
  let savedHistory;

  Product.find = async () => [product];
  Order.findOne = () => ({ select: async () => null });
  Product.findOneAndUpdate = async (filter, update) => {
    stockFilter = filter;
    stockUpdate = update;
    return product;
  };
  Order.create = async (order) => {
    savedOrder = order;
    return { _id: 'order-id', ...order };
  };
  StockHistory.insertMany = async (history) => {
    savedHistory = history;
  };

  try {
    const response = createResponse();
    await createOrder(
      {
        body: {
          customerName: 'Customer',
          phone: '1234567890',
          email: 'customer@example.com',
          address: '1 Test Street',
          idempotencyKey: 'checkout-request-1',
          products: [
            { productId: 'product-id', quantity: 2 },
            { productId: 'product-id', quantity: 3 },
          ],
        },
      },
      response,
      (error) => { throw error; },
    );

    assert.deepEqual(stockFilter, { _id: 'product-id', stock: { $gte: 5 } });
    assert.deepEqual(stockUpdate, { $inc: { stock: -5 } });
    assert.equal(savedOrder.products.length, 1);
    assert.equal(savedOrder.products[0].quantity, 5);
    assert.equal(savedOrder.products[0].unitPrice, 2500);
    assert.equal(savedOrder.totalAmount, 12500);
    assert.equal(savedOrder.address, '1 Test Street');
    assert.equal(savedHistory[0].actionType, 'order placed');
    assert.equal(savedHistory[0].quantity, 5);
    assert.equal(response.statusCode, 201);
  } finally {
    Product.find = originalFind;
    Product.findOneAndUpdate = originalFindOneAndUpdate;
    Order.findOne = originalFindOrder;
    Order.create = originalCreateOrder;
    StockHistory.insertMany = originalInsertHistory;
  }
});

test('an order exceeding available stock is rejected without saving', async () => {
  const originalFind = Product.find;
  const originalFindOneAndUpdate = Product.findOneAndUpdate;
  const originalFindOrder = Order.findOne;
  const originalCreateOrder = Order.create;
  const originalInsertHistory = StockHistory.insertMany;
  let orderWasSaved = false;
  Product.find = async () => [{ _id: 'product-id', name: 'Tyre', price: 2500 }];
  Order.findOne = () => ({ select: async () => null });
  Product.findOneAndUpdate = async () => null;
  Order.create = async () => {
    orderWasSaved = true;
  };

  try {
    const response = createResponse();
    await createOrder(
      {
        body: {
          customerName: 'Customer',
          phone: '1234567890',
          email: 'customer@example.com',
          address: '1 Test Street',
          idempotencyKey: 'checkout-request-2',
          products: [{ productId: 'product-id', quantity: 1 }],
        },
      },
      response,
      (error) => { throw error; },
    );

    assert.equal(response.statusCode, 409);
    assert.match(response.body.message, /not have enough stock/);
    assert.equal(orderWasSaved, false);
  } finally {
    Product.find = originalFind;
    Product.findOneAndUpdate = originalFindOneAndUpdate;
    Order.findOne = originalFindOrder;
    Order.create = originalCreateOrder;
    StockHistory.insertMany = originalInsertHistory;
  }
});

test('repeating an order request with the same idempotency key does not deduct stock again', async () => {
  const originalFind = Product.find;
  const originalFindOneAndUpdate = Product.findOneAndUpdate;
  const originalFindOrder = Order.findOne;
  const originalCreateOrder = Order.create;
  const originalInsertHistory = StockHistory.insertMany;
  let stockDeductionCount = 0;
  let orderCreateCount = 0;
  let historyInsertCount = 0;
  let savedOrder;

  Product.find = async () => [{ _id: 'product-id', name: 'Brake Pads', price: 1500, stock: 50 }];
  Product.findOneAndUpdate = async () => {
    stockDeductionCount += 1;
    return { _id: 'product-id', name: 'Brake Pads', price: 1500, stock: 47 };
  };
  Order.findOne = () => ({ select: async () => savedOrder || null });
  Order.create = async (order) => {
    orderCreateCount += 1;
    savedOrder = { _id: 'order-id', ...order };
    return savedOrder;
  };
  StockHistory.insertMany = async () => { historyInsertCount += 1; };

  const request = {
    body: {
      customerName: 'Customer',
      phone: '1234567890',
      email: 'customer@example.com',
      address: '1 Test Street',
      idempotencyKey: 'same-checkout-request',
      products: [{ productId: 'product-id', quantity: 3 }],
    },
  };

  try {
    const firstResponse = createResponse();
    await createOrder(request, firstResponse, (error) => { throw error; });
    const repeatedResponse = createResponse();
    await createOrder(request, repeatedResponse, (error) => { throw error; });

    assert.equal(firstResponse.statusCode, 201);
    assert.equal(repeatedResponse.statusCode, 200);
    assert.equal(repeatedResponse.body.data._id, 'order-id');
    assert.equal(stockDeductionCount, 1);
    assert.equal(orderCreateCount, 1);
    assert.equal(historyInsertCount, 1);
  } finally {
    Product.find = originalFind;
    Product.findOneAndUpdate = originalFindOneAndUpdate;
    Order.findOne = originalFindOrder;
    Order.create = originalCreateOrder;
    StockHistory.insertMany = originalInsertHistory;
  }
});

test('cancelling an order restores stock only once', async () => {
  const originalFindOneAndUpdateOrder = Order.findOneAndUpdate;
  const originalFindOrder = Order.findOne;
  const originalBulkWrite = Product.bulkWrite;
  const originalInsertHistory = StockHistory.insertMany;
  let statusUpdateCount = 0;
  let stockRestoreCount = 0;
  let historyCount = 0;
  const cancelledOrder = {
    _id: 'order-id',
    orderStatus: 'Cancelled',
    products: [{ productId: 'product-id', quantity: 2 }],
  };

  Order.findOneAndUpdate = async () => {
    statusUpdateCount += 1;
    return statusUpdateCount === 1 ? cancelledOrder : null;
  };
  Order.findOne = async () => cancelledOrder;
  Product.bulkWrite = async () => { stockRestoreCount += 1; };
  StockHistory.insertMany = async () => { historyCount += 1; };

  try {
    const firstResponse = createResponse();
    await updateOrderStatus(
      { params: { id: 'order-id' }, body: { status: 'Cancelled' } },
      firstResponse,
      (error) => { throw error; },
    );
    const secondResponse = createResponse();
    await updateOrderStatus(
      { params: { id: 'order-id' }, body: { status: 'Cancelled' } },
      secondResponse,
      (error) => { throw error; },
    );

    assert.equal(firstResponse.statusCode, 200);
    assert.equal(secondResponse.statusCode, 400);
    assert.equal(stockRestoreCount, 1);
    assert.equal(historyCount, 1);
  } finally {
    Order.findOneAndUpdate = originalFindOneAndUpdateOrder;
    Order.findOne = originalFindOrder;
    Product.bulkWrite = originalBulkWrite;
    StockHistory.insertMany = originalInsertHistory;
  }
});
