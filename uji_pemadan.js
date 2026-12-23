// node uji_pemadan.js: aturan pemadanan dan pembacaan CSV
global.d3 = require('./d3.min.js'); const {bacaTitik, padankan, jarakM} = require('./pemadan.js'), A = require('assert');
const reg = bacaTitik('kode,lintang,bujur\nT1,-4.5,109\nT2,-4.5,109.01\n').titik, u = (m) => -4.5 + m / 110574;
const csv = `kode,lintang,bujur,luas_ha,baca_citra\ndalam,${u(150)},109,0.15,\nP2jauh,${u(1500)},109,0.05,\nP2dekat,${u(500)},109,0.15,\nP3,${u(9000)},109,0.15,Sumur\nkecil,${u(700)},109.02,0.04,\nbesar,${u(4000)},109,3,\nkebun,${u(4250)},109,0.12,kebun\n`;
const h = padankan(reg, bacaTitik(csv).titik);
A.deepEqual(h.antre.map((a) => a.kode), ['P3', 'P2dekat', 'P2jauh', 'dalam']); A.deepEqual(h.saring.map((a) => a.kode), ['kecil', 'besar', 'kebun']);
A.ok(Math.abs(h.antre[1].d - 500) < 1 && h.antre[1].dekat === 'T1');
A.equal(padankan(reg, bacaTitik(csv).titik, 100).antre.find((a) => a.kode === 'dalam').pri, 2);   // penyangga ikut skenario
const lo = (m) => 109 + m / (111320 * Math.cos(-4.5 * Math.PI / 180)), sah = bacaTitik(`lintang,bujur,luas_ha\n${u(-35)},${lo(215)},0.1\n`).titik;   // tapak sah yang titiknya bergeser 218 m (E10)
A.equal(padankan(reg, sah).antre[0].pri, 2); A.equal(padankan(reg, sah, 200, 215, 35).antre[0].pri, 4); A.ok(padankan(reg, sah, 200, 215, 35).antre[0].d < 1);
const id = bacaTitik('\uFEFFID;Latitude;Longitude;Luas\r\nX;-2,5;103,9;0,15\r\n').titik[0]; A.deepEqual([id.kode, id.la, id.lo, id.ha], ['X', -2.5, 103.9, 0.15]);   // CSV Excel Indonesia
A.equal(bacaTitik('kode,lintang,bujur\nT,103.9,-2.5\nU,,\n').buang, 2); A.throws(() => bacaTitik('a,b\n1,2'), /lintang/); A.throws(() => padankan([], []), /kosong/);
A.equal(padankan(reg, bacaTitik('lintang,bujur\n-4.49,109\n').titik).antre[0].kode, 'baris 2');   // tanpa kolom kode dan luas tetap jalan
const R = Array.from({length:22381}, (_, i) => ({kode:i, la:-2.5 - Math.random() * .4, lo:103.3 + Math.random()})), t = Date.now(); padankan(R, R.slice(0, 500).map((r) => ({...r, ha:.15}))); console.log('OK; 22.381 titik nol x 500 alarm:', Date.now() - t, 'ms');
