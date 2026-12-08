/* MD5 for fictional local evidence; never used for account authentication. */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  var rotations = [7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
  function md5(value) {
    var bytes = unescape(encodeURIComponent(String(value))), n = bytes.length;
    var words = new Array(((n + 8 >>> 6) + 1) * 16).fill(0);
    for (var i = 0; i < n; i++) words[i >>> 2] |= bytes.charCodeAt(i) << (i % 4 * 8);
    words[n >>> 2] |= 128 << (n % 4 * 8);
    words[words.length - 2] = n * 8;
    words[words.length - 1] = Math.floor(n / 536870912);
    var state = [0x67452301,0xefcdab89,0x98badcfe,0x10325476];
    for (var offset = 0; offset < words.length; offset += 16) {
      var a = state[0], b = state[1], c = state[2], d = state[3];
      for (var j = 0; j < 64; j++) {
        var group = j >>> 4, f, g;
        if (group === 0) { f = b & c | ~b & d; g = j; }
        else if (group === 1) { f = d & b | ~d & c; g = (5 * j + 1) % 16; }
        else if (group === 2) { f = b ^ c ^ d; g = (3 * j + 5) % 16; }
        else { f = c ^ (b | ~d); g = 7 * j % 16; }
        var sum = (a + f + (Math.floor(Math.abs(Math.sin(j + 1)) * 4294967296) | 0) + words[offset + g]) | 0;
        var shift = rotations[group * 4 + j % 4];
        a = d; d = c; c = b; b = b + (sum << shift | sum >>> (32 - shift)) | 0;
      }
      state = [(state[0] + a) | 0,(state[1] + b) | 0,(state[2] + c) | 0,(state[3] + d) | 0];
    }
    return state.map(function (v) { var h = ''; for (var k = 0; k < 4; k++) h += ('0' + (v >>> (8 * k) & 255).toString(16)).slice(-2); return h; }).join('');
  }
  NS.Digest = { md5: md5 };
})();
