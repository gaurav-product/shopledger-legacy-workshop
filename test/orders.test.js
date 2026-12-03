var assert = require('node:assert/strict');
var test = require('node:test');
var orders = require('../lib/orders');
var pricing = require('../lib/pricing');

test('new orders retain the checkout pricing snapshot for later invoice reprints', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 1 }];
  var totals = pricing.computeTotals(items, '');
  var db = { nextOrderId: 1, orders: [] };
  var order = orders.add(db, {
    items: items,
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total,
    pricing: totals
  });

  assert.equal(order.pricing.total, 105);
  assert.equal(order.pricing.lines[0].gstPercent, 5);
});
