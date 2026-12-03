var PAYMENT_MODES = ['cash', 'upi', 'khata'];
var STATUSES = ['completed', 'pending'];

function contains(list, value) {
  return list.indexOf(value) !== -1;
}

exports.parseQuantity = function (value) {
  var quantity = Number(value);
  if (!isFinite(quantity) || quantity < 1 || Math.floor(quantity) !== quantity) {
    return { valid: false };
  }
  return { valid: true, value: quantity };
};

exports.parseCustomerId = function (value) {
  var customerId = Number(value);
  if (!isFinite(customerId) || customerId < 1 || Math.floor(customerId) !== customerId) {
    return { valid: false };
  }
  return { valid: true, value: customerId };
};

exports.isPaymentMode = function (value) {
  return contains(PAYMENT_MODES, value);
};

exports.isStatus = function (value) {
  return contains(STATUSES, value);
};
