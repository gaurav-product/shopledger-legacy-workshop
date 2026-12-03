var assert = require('node:assert/strict');
var http = require('node:http');
var test = require('node:test');
var app = require('../server');

function request(options, body) {
  return new Promise(function (resolve, reject) {
    var req = http.request(options, function (res) {
      var chunks = [];
      res.on('data', function (chunk) { chunks.push(chunk); });
      res.on('end', function () {
        resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString() });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

test('server applies baseline security headers and rejects malformed JSON', async function () {
  var server = app.listen(0);
  try {
    var port = server.address().port;
    var home = await request({ port: port, path: '/', method: 'GET' });
    assert.equal(home.status, 200);
    assert.equal(home.headers['x-content-type-options'], 'nosniff');
    assert.equal(home.headers['x-frame-options'], 'DENY');
    assert.equal(home.headers['x-powered-by'], undefined);

    var badJson = await request({
      port: port,
      path: '/api/orders',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, '{');
    assert.equal(badJson.status, 400);
    assert.match(badJson.body, /valid JSON/);
  } finally {
    await new Promise(function (resolve) { server.close(resolve); });
  }
});
