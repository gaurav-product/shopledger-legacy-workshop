var assert = require('node:assert/strict');
var test = require('node:test');
var input = require('../lib/order-input');

test('order input accepts only whole positive quantities', function () {
  assert.deepEqual(input.parseQuantity('2'), { valid: true, value: 2 });
  assert.equal(input.parseQuantity('1.5').valid, false);
  assert.equal(input.parseQuantity('0').valid, false);
  assert.equal(input.parseQuantity('rice').valid, false);
});

test('order input accepts only supported payment modes and statuses', function () {
  assert.equal(input.isPaymentMode('cash'), true);
  assert.equal(input.isPaymentMode('upi'), true);
  assert.equal(input.isPaymentMode('khata'), true);
  assert.equal(input.isPaymentMode('bank-transfer'), false);
  assert.equal(input.isStatus('completed'), true);
  assert.equal(input.isStatus('pending'), true);
  assert.equal(input.isStatus('refunded'), false);
});

test('order input accepts only positive integer customer IDs', function () {
  assert.deepEqual(input.parseCustomerId('5'), { valid: true, value: 5 });
  assert.equal(input.parseCustomerId('5.5').valid, false);
  assert.equal(input.parseCustomerId('0').valid, false);
});
