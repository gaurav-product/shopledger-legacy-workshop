var assert = require('node:assert/strict');
var fs = require('fs');
var test = require('node:test');
var store = require('../lib/store');

test('store writes through a temporary file before replacing the database', function () {
  var originalWrite = fs.writeFileSync;
  var originalRename = fs.renameSync;
  var writes = [];
  var renames = [];

  try {
    fs.writeFileSync = function (file, content) { writes.push({ file: file, content: content }); };
    fs.renameSync = function (from, to) { renames.push({ from: from, to: to }); };

    store.write({});

    assert.equal(writes.length, 1);
    assert.match(writes[0].file, /db\.json\.\d+\.tmp$/);
    assert.equal(renames.length, 1);
    assert.equal(renames[0].from, writes[0].file);
    assert.match(renames[0].to, /data[\\/]db\.json$/);
  } finally {
    fs.writeFileSync = originalWrite;
    fs.renameSync = originalRename;
  }
});
