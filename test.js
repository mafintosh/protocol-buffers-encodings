var test = require('brittle')
var encodings = require('./')

test('name', function (t) {
  t.alike(encodings.name(encodings.varint), 'varint')
  t.alike(encodings.name(encodings.float), 'float')
})

test('varint', function (t) {
  runTest(t, encodings.varint, [42, 10, 0, 999999])
})

test('string', function (t) {
  runTest(t, encodings.string, ['a', 'abefest', 'ooo'])
})

test('bytes (node style)', function (t) {
  runTest(t, encodings.bytes, [Buffer.alloc(4096), Buffer.from('hi')], [allocBuffer])
})

test('bytes (browser style)', function (t) {
  runTest(t, encodings.bytes, [new Uint8Array(4096), new Uint8Array([104, 105])], [allocUint8Array])
})

test('bool', function (t) {
  runTest(t, encodings.bool, [true, false])
})

test('int32', function (t) {
  runTest(t, encodings.int32, [-1, 0, 42, 4242424])
})

test('int64', function (t) {
  runTest(t, encodings.int64, [-1, 0, 1, 24242424244])
})

test('sint64', function (t) {
  runTest(t, encodings.sint64, [-14, 0, 144, 4203595524])
})

test('uint64', function (t) {
  runTest(t, encodings.uint64, [1, 0, 144, 424444, 4203595524])
})

test('fixed64 (node style)', function (t) {
  runTest(t, encodings.fixed64, [Buffer.from([0, 0, 0, 0, 0, 0, 0, 1])], [allocBuffer])
})

test('fixed64 (browser style)', function (t) {
  runTest(t, encodings.fixed64, [new Uint8Array([0, 0, 0, 0, 0, 0, 0, 1])], [allocUint8Array])
})

test('double', function (t) {
  runTest(t, encodings.double, [0, 2, 0.5, 0.4])
})

test('float', function (t) {
  runTest(t, encodings.float, [0, 2, 0.5])
})

test('fixed32', function (t) {
  runTest(t, encodings.fixed32, [4, 0, 10000])
})

test('sfixed32', function (t) {
  runTest(t, encodings.sfixed32, [-100, 4, 0, 142425])
})

function runTest(t, enc, vals, allocFunctions = [allocBuffer, allocUint8Array]) {
  if (!Array.isArray(vals)) vals = [vals]

  for (var allocFunction of allocFunctions) {
    for (var val of vals) {
      var buf = allocFunction(enc.encodingLength(val))

      enc.encode(val, buf, 0)

      t.alike(enc.encode.bytes, buf.length)
      t.alike(enc.encodingLength(val), buf.length)
      t.alike(enc.decode(buf, 0), val)
      t.alike(enc.decode.bytes, buf.length)

      var anotherBuf = allocFunction(enc.encodingLength(val) + 1000)

      buf = enc.encode(val, anotherBuf, 10)
      t.alike(buf, anotherBuf)
      t.ok(enc.encode.bytes < anotherBuf.length)
      t.alike(enc.decode(buf, 10, 10 + enc.encodingLength(val)), val)
      t.ok(enc.decode.bytes < anotherBuf.length)
    }
  }
}

test('test browser-style buffer', function (t) {
  var enc = encodings.string
  var val = 'value'
  var buf = new Uint8Array(enc.encodingLength(val))
  enc.encode(val, buf, 0)

  // First elem is the length (5). Others are the encoded 'value'
  var expectedEncodedVal = new Uint8Array([5, 118, 97, 108, 117, 101])
  t.alike(buf, expectedEncodedVal)

  t.alike(enc.encode.bytes, buf.length)
  t.alike(enc.encodingLength(val), buf.length)
  t.alike(enc.decode(buf, 0), val)
  t.alike(enc.decode.bytes, buf.length)

  var anotherBuf = new Uint8Array(enc.encodingLength(val) + 1000)

  buf = enc.encode(val, anotherBuf, 10)
  t.alike(buf, anotherBuf)
  t.ok(enc.encode.bytes < anotherBuf.length)
  t.alike(enc.decode(buf, 10, 10 + enc.encodingLength(val)), val)
  t.ok(enc.decode.bytes < anotherBuf.length)
})

function allocBuffer(length) {
  // Node style
  return Buffer.alloc(length)
}

function allocUint8Array(length) {
  // Browser style
  return new Uint8Array(length)
}
