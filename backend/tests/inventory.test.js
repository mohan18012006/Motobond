const assert = require('node:assert/strict');
const test = require('node:test');
const Inventory = require('../models/Inventory');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const Vendor = require('../models/Vendor');
const {
  addInventory,
  cutTape,
} = require('../controllers/inventoryController');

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

test('each inventory roll gets its own generated ID', () => {
  const firstRoll = new Inventory();
  const secondRoll = new Inventory();

  assert.match(firstRoll.rollId, /^ROLL-[A-F0-9]{12}$/);
  assert.notEqual(firstRoll.rollId, secondRoll.rollId);
});

test('a cut larger than the remaining length is rejected and not logged', async () => {
  const originalFindOneAndUpdate = Inventory.findOneAndUpdate;
  const originalFindById = Inventory.findById;
  const originalCreateHistory = StockHistory.create;
  let historyWasCreated = false;

  Inventory.findOneAndUpdate = async () => null;
  Inventory.findById = async () => ({ _id: 'roll-id', remainingLength: 4 });
  StockHistory.create = async () => {
    historyWasCreated = true;
  };

  try {
    const response = createResponse();
    await cutTape(
      { params: { id: 'roll-id' }, body: { quantity: 5 } },
      response,
      (error) => {
        throw error;
      },
    );

    assert.equal(response.statusCode, 400);
    assert.match(response.body.message, /exceeds the remaining roll length/);
    assert.equal(historyWasCreated, false);
  } finally {
    Inventory.findOneAndUpdate = originalFindOneAndUpdate;
    Inventory.findById = originalFindById;
    StockHistory.create = originalCreateHistory;
  }
});

test('adding a roll records its full starting length in stock history', async () => {
  const originalProductFind = Product.findById;
  const originalVendorFind = Vendor.findById;
  const originalInventoryCreate = Inventory.create;
  const originalHistoryCreate = StockHistory.create;
  let savedRoll;
  let savedHistory;

  Product.findById = async () => ({ rollLength: 20 });
  Vendor.findById = async () => ({ _id: 'vendor-id' });
  Inventory.create = async (roll) => {
    savedRoll = roll;
    return roll;
  };
  StockHistory.create = async (history) => {
    savedHistory = history;
  };

  try {
    const response = createResponse();
    await addInventory(
      { body: { productId: 'product-id', vendor: 'vendor-id' } },
      response,
      (error) => {
        throw error;
      },
    );

    assert.equal(response.statusCode, 201);
    assert.equal(savedRoll.originalLength, 20);
    assert.equal(savedRoll.remainingLength, 20);
    assert.equal(savedHistory.actionType, 'stock added');
    assert.equal(savedHistory.quantity, 20);
  } finally {
    Product.findById = originalProductFind;
    Vendor.findById = originalVendorFind;
    Inventory.create = originalInventoryCreate;
    StockHistory.create = originalHistoryCreate;
  }
});

test('a successful cut updates the roll and records its quantity', async () => {
  const originalFindOneAndUpdate = Inventory.findOneAndUpdate;
  const originalCreateHistory = StockHistory.create;
  let updateQuery;
  let updateOperation;
  let savedHistory;
  const updatedRoll = { productId: 'product-id', remainingLength: 7 };

  Inventory.findOneAndUpdate = async (query, update) => {
    updateQuery = query;
    updateOperation = update;
    return updatedRoll;
  };
  StockHistory.create = async (history) => {
    savedHistory = history;
  };

  try {
    const response = createResponse();
    await cutTape(
      { params: { id: 'roll-id' }, body: { quantity: 3 } },
      response,
      (error) => {
        throw error;
      },
    );

    assert.equal(response.body.data, updatedRoll);
    assert.deepEqual(updateQuery, {
      _id: 'roll-id',
      remainingLength: { $gte: 3 },
    });
    assert.deepEqual(updateOperation, { $inc: { remainingLength: -3 } });
    assert.equal(savedHistory.actionType, 'tape cut');
    assert.equal(savedHistory.quantity, 3);
  } finally {
    Inventory.findOneAndUpdate = originalFindOneAndUpdate;
    StockHistory.create = originalCreateHistory;
  }
});
