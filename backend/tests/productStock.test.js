const assert = require('node:assert/strict');
const test = require('node:test');
const Product = require('../models/Product');
const { updateProductStock } = require('../controllers/productController');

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

test('receiving stock adds to the product quantity', async () => {
  const originalUpdate = Product.findByIdAndUpdate;
  let savedUpdate;
  const updatedProduct = { _id: 'product-id', stock: 15 };
  Product.findByIdAndUpdate = async (_id, update) => {
    savedUpdate = update;
    return updatedProduct;
  };

  try {
    const response = createResponse();
    await updateProductStock(
      { params: { id: 'product-id' }, body: { quantity: 5, operation: 'add' } },
      response,
      (error) => { throw error; },
    );

    assert.deepEqual(savedUpdate, { $inc: { stock: 5 } });
    assert.equal(response.body.data, updatedProduct);
  } finally {
    Product.findByIdAndUpdate = originalUpdate;
  }
});

test('stock cannot be set to a negative or fractional quantity', async () => {
  const originalUpdate = Product.findByIdAndUpdate;
  let updateWasCalled = false;
  Product.findByIdAndUpdate = async () => {
    updateWasCalled = true;
  };

  try {
    const response = createResponse();
    await updateProductStock(
      { params: { id: 'product-id' }, body: { quantity: 1.5 } },
      response,
      (error) => { throw error; },
    );

    assert.equal(response.statusCode, 400);
    assert.equal(updateWasCalled, false);
  } finally {
    Product.findByIdAndUpdate = originalUpdate;
  }
});
