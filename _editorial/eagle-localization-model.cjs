'use strict';
const assert = require('node:assert/strict');
// Restricted illustrative grammar, independent of historical Eagle.
const maps = {en: 'print', sq: 'shfaq'};
function parse(source, lang) {
  const match = /^(\p{L}+) (0|[1-9][0-9]*|"(?:[^"\\])*")$/u.exec(source);
  if (!match || match[1] !== maps[lang]) throw new Error('syntax');
  const operand = match[2];
  return ['PRINT', operand.startsWith('"') ? ['TEXT',operand.slice(1,-1)] : ['INTEGER', BigInt(operand).toString()]];
}
const a='\u00eb', b='e\u0308';
assert.deepEqual(parse('print 12','en'),parse('shfaq 12','sq'));
assert.notDeepEqual(parse('print 12','en'),parse('shfaq 13','sq'));
assert.equal(a.normalize('NFC'),b.normalize('NFC'));
assert.notEqual(a,b);
assert.notDeepEqual(parse('print "'+a+'"','en'),parse('print "'+b+'"','en'));
assert.deepEqual(parse('print "shfaq"','en'),['PRINT',['TEXT','shfaq']]);
assert.throws(()=>parse('shfaq 12','en'));
console.log('7 illustrative checks passed');
