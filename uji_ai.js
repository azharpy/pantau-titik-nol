// node uji_ai.js: bobot terbaca utuh, lima teratas berjauhan, grid tetap di dalam 50 ha
const fs = require('fs'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/ai.js', 'utf8').replace('/*__AI__*/', fs.readFileSync(__dirname + '/ai_bobot.json', 'utf8'));
const {aiW, aiNilai, aiTeratas, aiGrid, aiCiri, AIB} = new Function('document', src + '\nreturn {aiW, aiNilai, aiTeratas, aiGrid, aiCiri, AIB};')(undefined);
assert.equal(aiW.length, 768); assert.equal(aiW.reduce((a, b) => a + b, 0), JSON.parse(fs.readFileSync(__dirname + '/ai_bobot.json')).jumlah);
assert(Math.abs(aiNilai(new Float32Array(768)) - 1 / (1 + Math.exp(-AIB.bias))) < 1e-9);
const t = aiTeratas([{dx: 0, dy: 0, s: .9}, {dx: 24, dy: 0, s: .8}, {dx: 48, dy: 0, s: .7}, {dx: 200, dy: 0, s: .1}]); assert.deepEqual(t.map(p => p.s), [.9, .7, .1]);
const g = aiGrid(24); assert(g.length > 840 && g.length < 900 && g.every(p => Math.hypot(p.dx, p.dy) <= 399));
const a = new Float32Array(257 * 2); a[0] = 3; for (let i = 1; i < 257; i++) a[i * 2 + 1] = 1; assert.deepEqual([...aiCiri(a, 2)], [3, 0, 0, 1]);
console.log('uji_ai OK', g.length, 'potongan per petak');
