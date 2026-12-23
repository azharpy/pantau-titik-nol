// ---------- 300 tahun acak ----------
let MC = null, mcId = 0;
function mcKosong(){ MC = null; $('mcTeks').textContent = 'Skenario berubah. Tekan tombol untuk menghitung ulang.'; $('mcBesar').textContent = '–'; d3.select('#hist').selectAll('*').remove(); biayaHasil(); }
async function hitungMC(){
  const id = ++mcId, n = 300, a = [], b = []; $('bMc').disabled = true;
  for (let i = 0; i < n; i++){ const r = rng(P.seed + 1e6 + i * 7919), e = tahun(r, P, geografi(r)).M[11]; a.push(e.found); b.push(e.rfound); if (i % 12 === 11){ if (id !== mcId) return; $('mcTeks').textContent = `Menghitung tahun ke-${i + 1} dari ${n}…`; await new Promise((f) => setTimeout(f)); } }
  if (id !== mcId) return; $('bMc').disabled = false;
  const r = rng(7), q = d3.range(1000).map(() => { let x = 0, y = 0; for (let k = 0; k < n; k++){ const j = Math.floor(r() * n); x += a[j]; y += b[j]; } return x / Math.max(1, y); }).sort(d3.ascending);
  MC = {a, b, ma:d3.mean(a), mb:d3.mean(b), rasio:d3.sum(a) / Math.max(1, d3.sum(b)), lo:q[24], hi:q[974], menang:d3.mean(a, (v, i) => v > b[i]), kalah:d3.mean(a, (v, i) => v < b[i])};
  $('mcBesar').textContent = `${fmt(MC.rasio, 1)} kali patroli acak`;
  $('mcTeks').textContent = `Selang kepercayaan 95%: ${fmt(MC.lo, 1)}–${fmt(MC.hi, 1)} kali. Rata-rata setahun cara berjenjang menemukan ${fmt(MC.ma, 1)} dan patroli acak ${fmt(MC.mb, 1)} dari 28 pelanggaran. Cara berjenjang unggul pada ${fmt(100 * MC.menang)}% tahun dan kalah pada ${fmt(100 * MC.kalah)}%.`;
  hist(); biayaHasil();
}
$('bMc').addEventListener('click', hitungMC);
function hist(){
  const el = $('hist'), w = el.clientWidth || 500, h = 230, s = d3.select(el), mx = Math.max(d3.max(MC.a), d3.max(MC.b)), n = d3.range(mx + 1);
  s.selectAll('*').remove(); s.attr('viewBox', `0 0 ${w} ${h}`);
  const ha = n.map((v) => MC.a.filter((x) => x === v).length), hb = n.map((v) => MC.b.filter((x) => x === v).length);
  const x = d3.scaleBand(n, [30, w - 6]).padding(.18), y = d3.scaleLinear([0, d3.max([...ha, ...hb])], [h - 42, 24]);
  y.ticks(4).forEach((t) => { s.append('line').attr('x1', 30).attr('x2', w - 6).attr('y1', y(t)).attr('y2', y(t)).attr('stroke', 'var(--rule)'); s.append('text').attr('x', 24).attr('y', y(t) + 4).attr('text-anchor', 'end').attr('font-size', 13).attr('fill', 'var(--ink2)').text(t); });
  [[hb, 'var(--p4)', 0], [ha, 'var(--p1)', 1]].forEach(([d, c, k]) => s.append('g').selectAll('rect').data(d).join('rect').attr('x', (_, i) => x(i) + k * x.bandwidth() / 2).attr('width', x.bandwidth() / 2).attr('y', (v) => y(v)).attr('height', (v) => h - 42 - y(v)).attr('fill', c));
  n.filter((v) => mx < 16 || v % 2 === 0).forEach((v) => s.append('text').attr('x', x(v) + x.bandwidth() / 2).attr('y', h - 26).attr('text-anchor', 'middle').attr('font-size', 13).attr('fill', 'var(--ink2)').text(v));
  s.append('text').attr('x', (w + 24) / 2).attr('y', h - 6).attr('text-anchor', 'middle').attr('font-size', 13.5).attr('fill', 'var(--ink2)').text('Pelanggaran yang ditemukan dalam setahun');
  [['var(--p1)', 'Berjenjang', 30], ['var(--p4)', 'Patroli acak', 124]].forEach(([c, t, px]) => { s.append('rect').attr('x', px).attr('y', 2).attr('width', 11).attr('height', 11).attr('fill', c); s.append('text').attr('x', px + 16).attr('y', 12).attr('font-size', 14).attr('fill', 'var(--ink)').text(t); });
  s.append('text').attr('x', w - 6).attr('y', 12).attr('text-anchor', 'end').attr('font-size', 13).attr('fill', 'var(--ink2)').text(w < 430 ? 'jumlah tahun' : 'Sumbu tegak: jumlah tahun');
}
// ---------- biaya ----------
const BY = {dron:74500000, umur:3, rawat:20, latih:10000000, data:10000000, orang:3, harian:380000, mobil:1000000, sph:4};
const BYL = [['dron', 'Harga dron termal', 'Rp, katalog elektronik pemerintah, Desember 2026'], ['umur', 'Umur pakai dron', 'tahun, asumsi'], ['rawat', 'Baterai dan perawatan', '% harga dron per tahun, asumsi'], ['latih', 'Pelatihan pilot', 'Rp sekali per umur dron, asumsi'], ['data', 'Komputer dan internet', 'Rp per tahun, asumsi; citra Sentinel gratis'], ['orang', 'Petugas per hari lapangan', 'orang'], ['harian', 'Uang harian', 'Rp per orang, SBM 2026 Sumatera Selatan luar kota'], ['mobil', 'Mobil dan bahan bakar', 'Rp per hari, asumsi'], ['sph', 'Sorti per hari', 'asumsi; waktu terbang maksimum dron ini 45 menit']];
const rp = (v) => v >= 1e6 ? 'Rp' + fmt(v / 1e6, v < 1e7 ? 2 : 1) + ' juta' : 'Rp' + fmt(Math.round(v / 1000) * 1000);
function biaya(){ $('biayaForm').innerHTML = BYL.map(([k, a, b]) => `<label for="by_${k}">${a}<small>${b}</small></label><input id="by_${k}" type="number" min="0" step="any" value="${BY[k]}">`).join(''); $('biayaForm').addEventListener('input', (e) => { const v = +e.target.value; if (v >= 0) { BY[e.target.id.slice(3)] = v; biayaHasil(); } }); biayaHasil(); }
function biayaTahun(){ const n = 12 * P.spm, hari = Math.ceil(n / Math.max(1, BY.sph)), tetap = (BY.dron + BY.latih) / Math.max(1, BY.umur) + BY.dron * BY.rawat / 100 + BY.data, lap = hari * (BY.orang * BY.harian + BY.mobil); return {n, hari, tetap, lap, total:tetap + lap}; }
function biayaHasil(){ const b = biayaTahun(); $('bySorti').textContent = `${rp(b.total / b.n)} per sorti`;
  $('byLedger').innerHTML = [['Biaya setahun', `${b.n} sorti, sekitar ${b.hari} hari lapangan`, rp(b.total)], ['Bagian tetap', 'dron, perawatan, pelatihan, komputer', rp(b.tetap)], ['Bagian lapangan', 'uang harian dan kendaraan', rp(b.lap)], ['Biaya per pelanggaran, berjenjang', MC ? `${fmt(MC.ma, 1)} temuan setahun` : 'hitung 300 tahun dulu', MC ? rp(b.total / Math.max(.1, MC.ma)) : '–'], ['Biaya per pelanggaran, patroli acak', MC ? `${fmt(MC.mb, 1)} temuan setahun` : 'hitung 300 tahun dulu', MC ? rp(b.total / Math.max(.1, MC.mb)) : '–']].map(([a, c, d]) => `<dt>${a}<small>${c}</small></dt><dd>${d}</dd>`).join(''); }
// ---------- uji citra nyata ----------
function bukti(){
  $('ujiT').innerHTML = UKUR.uji.map(([a, b, c, k]) => `<li><span class="vk ${k}">${c}</span><h3>${a}</h3><p>${b}</p></li>`).join('');
  const s = d3.select('#langit'), w = $('langit').clientWidth || 480, h = 180; s.selectAll('*').remove(); s.attr('viewBox', `0 0 ${w} ${h}`);
  const x = d3.scaleBand(BUL, [4, w - 4]).padding(.22), y = d3.scaleLinear([0, 40], [h - 24, 18]);
  UKUR.cerah.forEach((v, i) => { const g = i >= 3 && i <= 8; s.append('rect').attr('x', x(BUL[i])).attr('width', x.bandwidth()).attr('y', y(v)).attr('height', h - 24 - y(v)).attr('rx', 2).attr('fill', g ? 'var(--ink)' : 'var(--p4)'); s.append('text').attr('x', x(BUL[i]) + x.bandwidth() / 2).attr('y', y(v) - 5).attr('text-anchor', 'middle').attr('font-size', 13).attr('fill', 'var(--ink)').text(fmt(v) + '%'); s.append('text').attr('x', x(BUL[i]) + x.bandwidth() / 2).attr('y', h - 7).attr('text-anchor', 'middle').attr('font-size', 13).attr('fill', 'var(--ink2)').text(BUL[i]); });
  const p = d3.select('#nyata'), wp = $('nyata').clientWidth || 480, k = wp / 110, hp = 41 * k; p.selectAll('*').remove(); p.attr('viewBox', `0 0 ${wp} ${hp + 24}`);
  const X = (v) => (v - 300) * k, Y = (v) => (9731.2 - v) * k;
  p.append('rect').attr('width', wp).attr('height', hp).attr('fill', 'var(--lahan)');
  const ttk = (d, f, st) => p.append('g').selectAll('circle').data(d).join('circle').attr('cx', (a) => X(a[0])).attr('cy', (a) => Y(a[1])).attr('r', (a) => 2 + Math.sqrt(a[2]) * .75).attr('fill', f).attr('stroke', st).attr('stroke-width', 1).attr('fill-opacity', .75);
  ttk(UKUR.atap, 'none', '#fff'); ttk(UKUR.lain, 'var(--kuning)', 'var(--air)');
  UKUR.desa.forEach(([n, a, b, t]) => p.append('text').attr('x', X(a)).attr('y', Y(b)).attr('font-size', 13).attr('font-weight', 600).attr('text-anchor', t).attr('fill', '#fff').attr('paint-order', 'stroke').attr('stroke', 'var(--luar)').attr('stroke-width', 3).text(n));
  p.append('circle').attr('cx', 8).attr('cy', hp + 14).attr('r', 5).attr('fill', 'var(--kuning)').attr('stroke', 'var(--air)'); p.append('text').attr('x', 18).attr('y', hp + 19).attr('font-size', 13).attr('fill', 'var(--ink)').text('122 tanpa tanda atap'); p.append('circle').attr('cx', 178).attr('cy', hp + 14).attr('r', 5).attr('fill', 'var(--paper)').attr('stroke', 'var(--ink2)'); p.append('text').attr('x', 188).attr('y', hp + 19).attr('font-size', 13).attr('fill', 'var(--ink)').text('107 bertanda atap');
}
// ---------- pakai data sendiri ----------
$('tReg').value = 'kode,lintang,bujur\nTN-001,-4.5000,109.0000\nTN-002,-4.5012,109.0021\nTN-003,-4.5185,109.0304\nTN-004,-4.5201,109.0298';
$('tAlarm').value = 'kode,lintang,bujur,luas_ha,baca_citra\nA-01,-4.5041,109.0033,0.16,\nA-02,-4.5006,109.0008,0.12,\nA-03,-4.5300,109.0350,0.22,sumur\nA-04,-4.5700,109.0800,0.31,\nA-05,-4.5110,109.0150,2.40,\nA-06,-4.5110,109.0172,0.14,kebun\nA-07,-4.5160,109.0410,0.06,';
let PD = null, contoh = true;
function padan(){
  PD = null; $('padanT').innerHTML = '';
  try {
    const r = bacaTitik($('tReg').value), a = bacaTitik($('tAlarm').value), gt = Number($('gT').value) || 0, gs = Number($('gS').value) || 0, h = padankan(r.titik, a.titik, P.b, gt, gs), n = (k) => h.antre.filter((x) => x.pri === k).length, buang = r.buang + a.buang; PD = h;
    $('padanTeks').textContent = `${contoh ? 'Contoh rekaan di Laut Jawa. ' : ''}${fmt(a.titik.length)} alarm dipadankan dengan ${fmt(r.titik.length)} titik nol${gt || gs ? ` yang digeser ${fmt(Math.hypot(gt, gs))} m` : ''}, penyangga ${P.b} m: ${fmt(n(2))} prioritas 2, ${fmt(n(3))} prioritas 3, ${fmt(n(4))} di dalam penyangga (audit atau sorti sisa), ${fmt(h.saring.length)} disaring karena luasnya di luar 0,05–1 ha atau dicoret saat citranya dibaca.${buang ? ` ${fmt(buang)} baris dilewati karena koordinatnya kosong atau di luar Indonesia.` : ''}${h.antre.length > 100 ? ' Tabel memuat 100 teratas; unduhan memuat semuanya.' : ''}`;
    $('padanT').innerHTML = h.antre.slice(0, 100).map((x, i) => `<tr><td class="c">${i + 1}</td><td class="c">${esc(x.kode)}</td><td class="c">${PRN[x.pri]}${x.baca < 0 ? ', tampak sumur' : ''}</td><td>${fmt(x.d)} m</td><td>${esc(x.dekat)}</td><td>${x.ha ? fmt(x.ha, 2) + ' ha' : '–'}</td></tr>`).join('') || '<tr><td colspan="6">Tidak ada alarm yang lolos saringan.</td></tr>';
  } catch (e) { $('padanTeks').textContent = e.message; }
}
$('bPadan').addEventListener('click', padan);
for (const [f, t] of [['fReg', 'tReg'], ['fAlarm', 'tAlarm']]){ $(f).addEventListener('change', async () => { const b = $(f).files[0]; if (!b) return; $(t).value = await b.text(); contoh = false; $('padanTeks').textContent = `${b.name} terbaca. Tekan Susun antrean setelah kedua berkas dipilih.`; }); $(t).addEventListener('input', () => { contoh = false; }); }
$('bPadanCsv').addEventListener('click', () => { if (!PD){ $('padanTeks').textContent = 'Susun antrean dulu sebelum mengunduh.'; return; }
  const k = (v) => String(v).replace(/^[=+\-@]/, "'$&"), d = (v) => String(v).replace('.', ',');   // cegah kode terbaca sebagai rumus; koma desimal untuk Excel Indonesia
  unduh('antrean_sorti.csv', [['urutan', 'kode', 'lintang', 'bujur', 'luas_ha', 'prioritas', 'baca_citra', 'jarak_titik_nol_m', 'titik_nol_terdekat', 'hasil_sapuan'], ...PD.antre.map((x, i) => [i + 1, k(x.kode), d(x.la), d(x.lo), x.ha ? d(x.ha) : '', PRN[x.pri], x.baca < 0 ? 'sumur' : '', Math.round(x.d), k(x.dekat), ''])]); });
