// node google-sheet.test.js
const assert = require('node:assert');
const rows = [];
const sheet = { getLastRow: () => rows.length, appendRow: r => rows.push(r) };
global.SpreadsheetApp = { getActiveSpreadsheet: () => ({ getSheets: () => [sheet] }) };
global.ContentService = { MimeType: {}, createTextOutput: text => ({ setMimeType: () => JSON.parse(text) }) };
const code = require('node:fs').readFileSync(`${__dirname}/google-sheet.gs`, 'utf8');
const doPost = new Function(`${code}; return doPost`)();
const send = (name, coming, count) => doPost({ parameter: { name, coming, count } }).ok;

assert(send('Piet', 'ja', '3'));
assert(send('Anna', 'nee', '2'));
assert(send('=IMPORTXML("x")', 'ja', '1'));
assert.deepEqual(rows.map(r => r.slice(1)), [
  ['Naam', 'Komt', 'Personen'], ['Piet', 'ja', 3], ['Anna', 'nee', 0], ['IMPORTXML("x")', 'ja', 1],
]);
for (const bad of [['', 'ja', '2'], ['  ', 'ja', '2'], ['Piet', 'misschien', '2'], ['Piet', 'ja', '0'], ['Piet', 'ja', '7'], ['Piet', 'ja', 'x'], ['Piet', 'ja'], [undefined, 'ja', '2']])
  assert(!send(...bad), String(bad));
assert.equal(rows.length, 4);
console.log('ok');
