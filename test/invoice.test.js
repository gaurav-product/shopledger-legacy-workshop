var assert = require('node:assert/strict');
var test = require('node:test');
var config = require('../config');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

test('invoice applies the checkout GST slab and capped SAVE10 discount', function () {
  var figures = invoice.computeInvoiceFigures({
    coupon: 'SAVE10',
    items: [{
      id: 5,
      sku: 'OIL-002',
      name: 'Cold-Pressed Groundnut Oil 5L',
      hsn: '1508',
      price: 1120,
      qty: 2
    }]
  });

  assert.equal(figures.subtotal, 2240);
  assert.equal(figures.discount, 150);
  assert.equal(figures.tax, 104.5);
  assert.equal(figures.total, 2194.5);
  assert.equal(figures.rows[0].gstPercent, 5);
});

test('invoice calculates mixed HSN slabs after applying a flat coupon', function () {
  var figures = invoice.computeInvoiceFigures({
    coupon: 'FLAT50',
    items: [{
      id: 7,
      sku: 'DRY-002',
      name: 'Pasteurized Table Butter 500g',
      hsn: '0405',
      price: 260,
      qty: 1
    }, {
      id: 8,
      sku: 'BEV-001',
      name: 'Assam CTC Masala Chai 250g',
      hsn: '0902',
      price: 140,
      qty: 1
    }]
  });

  assert.equal(figures.subtotal, 400);
  assert.equal(figures.discount, 50);
  assert.equal(figures.tax, 49.35);
  assert.equal(figures.total, 399.35);
  assert.deepEqual(figures.rows.map(function (row) { return row.gstPercent; }), [12, 18]);
  assert.deepEqual(figures.rows.map(function (row) { return row.lineTax; }), [27.3, 22.05]);
});

test('invoice applies an uncapped SAVE10 discount before GST', function () {
  var figures = invoice.computeInvoiceFigures({
    coupon: 'SAVE10',
    items: [{
      id: 1,
      sku: 'GRN-001',
      name: 'Indrayani Basmati Rice 5kg',
      hsn: '1006',
      price: 640,
      qty: 1
    }, {
      id: 4,
      sku: 'OIL-001',
      name: 'Cold-Pressed Sunflower Oil 1L',
      hsn: '1512',
      price: 190,
      qty: 2
    }]
  });

  assert.equal(figures.discount, 102);
  assert.equal(figures.tax, 45.9);
  assert.equal(figures.cgst, 22.95);
  assert.equal(figures.sgst, 22.95);
  assert.equal(figures.total, 963.9);
});

test('invoice uses each HSN slab for an order without a coupon', function () {
  var figures = invoice.computeInvoiceFigures({
    coupon: '',
    items: [{
      id: 1,
      sku: 'GRN-001',
      name: 'Indrayani Basmati Rice 5kg',
      hsn: '1006',
      price: 640,
      qty: 1
    }, {
      id: 6,
      sku: 'DRY-001',
      name: 'A2 Gir Cow Ghee 500ml',
      hsn: '0405',
      price: 450,
      qty: 1
    }]
  });

  assert.equal(figures.tax, 86);
  assert.equal(figures.total, 1176);
  assert.deepEqual(figures.rows.map(function (row) { return row.gstPercent; }), [5, 12]);
});

test('invoice preserves the checkout result for an all-18-percent order without a coupon', function () {
  var figures = invoice.computeInvoiceFigures({
    coupon: '',
    items: [{
      id: 8,
      sku: 'BEV-001',
      name: 'Assam CTC Masala Chai 250g',
      hsn: '0902',
      price: 140,
      qty: 1
    }, {
      id: 12,
      sku: 'BEV-003',
      name: 'Kokum Sherbet Concentrate 750ml',
      hsn: '2106',
      price: 180,
      qty: 2
    }]
  });

  assert.equal(figures.tax, 90);
  assert.equal(figures.total, 590);
});

test('invoice reprints the saved checkout calculation after coupon rules change', function () {
  var items = [{
    id: 5,
    sku: 'OIL-002',
    name: 'Cold-Pressed Groundnut Oil 5L',
    hsn: '1508',
    price: 1120,
    qty: 2
  }];
  var saved = pricing.computeTotals(items, 'SAVE10');
  var previousActive = config.coupons.SAVE10.active;

  try {
    config.coupons.SAVE10.active = false;
    var figures = invoice.computeInvoiceFigures({
      coupon: 'SAVE10',
      items: items,
      pricing: saved
    });

    assert.equal(figures.discount, 150);
    assert.equal(figures.tax, 104.5);
    assert.equal(figures.total, 2194.5);
    assert.equal(figures.rows[0].gstPercent, 5);
  } finally {
    config.coupons.SAVE10.active = previousActive;
  }
});

test('invoice warns when recorded GST differs despite a matching total', function () {
  var order = {
    id: 9001,
    total: 105,
    tax: 0,
    items: [{
      id: 1,
      sku: 'GRN-001',
      name: 'Rice',
      hsn: '1006',
      price: 100,
      qty: 1
    }]
  };

  assert.match(invoice.render(order), /Accountant Reconciliation Notice/);
});
