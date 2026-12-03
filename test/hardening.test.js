var assert = require('node:assert/strict');
var test = require('node:test');
var inventory = require('../lib/inventory');
var ledger = require('../lib/ledger');
var orders = require('../lib/orders');

test('inventory allows the final sellable unit and restores stock on cancellation', function () {
  var products = [{ id: 1, name: 'Rice', stock: 5, reserved: 0 }];
  var items = [{ id: 1, qty: 5 }];

  assert.deepEqual(inventory.check(products, items), { ok: true });
  inventory.reserve(products, items);
  assert.equal(products[0].stock, 0);
  inventory.release(products, items);
  assert.equal(products[0].stock, 5);
  assert.equal(products[0].reserved, 0);
});

test('cancelling an order restores stock and reverses its Khata debit', function () {
  var db = {
    products: [{ id: 1, name: 'Rice', stock: 0, reserved: 0 }],
    customers: [{ id: 1, name: 'Meera', openingBalance: 0, totalBilled: 105, totalSettled: 0 }],
    orders: [{
      id: 1,
      paymentMode: 'khata',
      customerId: 1,
      total: 105,
      status: 'completed',
      items: [{ id: 1, qty: 5 }]
    }]
  };

  var result = orders.cancel(db, 1, 'customer changed mind');
  assert.equal(result.ok, true);
  assert.equal(db.products[0].stock, 5);
  assert.equal(db.customers[0].totalBilled, 0);
});

test('settlements convert numeric strings and reject non-numeric amounts', function () {
  var db = {
    nextSettlementId: 1,
    customers: [{ id: 1, name: 'Meera', openingBalance: 0, totalBilled: 100, totalSettled: 0 }],
    settlements: []
  };

  var result = ledger.recordSettlement(db, 1, '25.50', 'upi', 'part payment');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 25.5);
  assert.equal(db.customers[0].balance, 74.5);
  assert.equal(ledger.recordSettlement(db, 1, 'not-a-number').ok, false);
});

test('date filters use chronological order across month boundaries', function () {
  var db = {
    orders: [
      { id: 1, date: '31/01/2022', customer: 'A' },
      { id: 2, date: '01/02/2022', customer: 'B' }
    ]
  };

  assert.deepEqual(orders.list(db, { from: '2022-02-01' }).map(function (o) { return o.id; }), [2]);
  assert.deepEqual(orders.list(db, { to: '2022-01-31' }).map(function (o) { return o.id; }), [1]);
});
