// ---------- pengenal tapak sumur (E8): ciri DINOv2 + regresi logistik; bobot dari ai_bobot.json ----------
const AIB = /*__AI__*/;
const aiW = Int8Array.from(atob(AIB.bobot), c => c.charCodeAt(0)), aiR0 = 6378137, aiURL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer';
const aiMx = lo => lo * Math.PI / 180 * aiR0, aiMy = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * aiR0;
// nilai 0-1 untuk satu vektor ciri (768): token CLS, lalu rata-rata 8 x 8 petak tengah
const aiNilai = v => { let z = AIB.bias; for (let d = 0; d < aiW.length; d++) z += aiW[d] * AIB.skala * v[d]; return 1 / (1 + Math.exp(-z)); };
const aiCiri = (a, D) => { const v = new Float32Array(2 * D); for (let d = 0; d < D; d++) v[d] = a[d]; for (let r = 4; r < 12; r++) for (let q = 4; q < 12; q++) for (let d = 0; d < D; d++) v[D + d] += a[(1 + r * 16 + q) * D + d] / 64; return v; };
const aiTeratas = (c, k = 5, jarak = 40) => { const o = []; for (const p of [...c].sort((a, b) => b.s - a.s)){ if (o.length >= k) break; if (o.every(q => Math.hypot(q.dx - p.dx, q.dy - p.dy) >= jarak)) o.push(p); } return o; };
const aiGrid = langkah => { const o = [], n = Math.floor(399 / langkah); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * langkah <= 399) o.push({dx: i * langkah, dy: j * langkah}); return o; };
if (typeof document !== 'undefined'){
let aiM = null, aiJalan = false;
const aiKata = s => { $('aiTeks').textContent = s; };
async function aiCitra(la, lo, m, px, z = 18){
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), h = m / 2 / Math.cos(la * Math.PI / 180), W = 2 * Math.PI * aiR0 / 2 ** z, o = Math.PI * aiR0, x0 = aiMx(lo) - h, y1 = aiMy(la) + h, s = px / 2 / h, js = []; let gagal = 0;
  for (let ty = Math.floor((o - y1) / W); ty <= Math.floor((o - y1 + 2 * h) / W); ty++) for (let tx = Math.floor((x0 + o) / W); tx <= Math.floor((x0 + 2 * h + o) / W); tx++)
    js.push(fetch(`${aiURL}/tile/${z}/${ty}/${tx}`).then(r => r.ok ? r.blob() : Promise.reject()).then(createImageBitmap).then(b => g.drawImage(b, (tx * W - o - x0) * s, (y1 - o + ty * W) * s, W * s + .6, W * s + .6)).catch(() => gagal++));
  await Promise.all(js); if (gagal > js.length / 4) throw Error('Citra tidak dapat diambil. Periksa sambungan internet.'); return c;
}
async function aiTanggal(la, lo){
  const x = aiMx(lo), y = aiMy(la);
  try { const j = await (await fetch(`${aiURL}/identify?geometry=${x},${y}&geometryType=esriGeometryPoint&sr=3857&layers=all:0&tolerance=1&mapExtent=${x-200},${y-200},${x+200},${y+200}&imageDisplay=800,800,96&returnGeometry=false&f=json`)).json(), t = String(j.results[0].attributes['DATE (YYYYMMDD)']);
    return `${+t.slice(6, 8)} ${['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][t.slice(4, 6) - 1]} ${t.slice(0, 4)}`; } catch { return ''; }
}
async function aiMuat(){
  if (aiM) return aiM;
  const T = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2'); const gpu = !!(navigator.gpu && await navigator.gpu.requestAdapter().catch(() => null));
  let ukuran = 0; const progress_callback = p => { if (p.status === 'progress' && p.total > 1e6){ ukuran = p.total; aiKata(`Mengunduh model visi: ${Math.round(p.loaded / 1e6)} dari ${Math.round(ukuran / 1e6)} MB. Hanya sekali; setelah itu tersimpan di peramban.`); } };
  const m = await T.AutoModel.from_pretrained(AIB.model, gpu ? {device: 'webgpu', dtype: 'fp32', progress_callback} : {device: 'wasm', dtype: 'q8', progress_callback});
  return aiM = {T, m, gpu};
}
const aiAlas = (mos) => { const v = $('aiPeta'), Q = v.width, G = v.getContext('2d'); G.drawImage(mos, 0, 0, Q, Q); G.setLineDash([10, 7]); G.lineWidth = 2.5; G.strokeStyle = '#fff'; G.beginPath(); G.arc(Q / 2, Q / 2, 399 * Q / 864, 0, 7); G.stroke(); G.setLineDash([]); return {G, Q, q: Q / 864}; };
// citra contoh tampil sebelum model diunduh; lingkaran putus-putus = petak 50 ha
async function aiPratinjau(){
  try { const mos = await aiCitra(-2.53, 103.96, 864, 900, 17); if (!aiJalan) aiAlas(mos); }
  catch (e){ console.warn(e); if (!aiJalan) aiKata('Contoh citra tidak dapat diambil. Bagian ini memerlukan internet.'); }
}
async function aiBaca(la, lo){
  const {T, m, gpu} = await aiMuat(), S = 224, pp = S / AIB.sisi_m, M = 864, px = Math.round(M * pp);
  aiKata('Mengambil citra petak 50 ha.'); const [mos, tgl] = await Promise.all([aiCitra(la, lo, M, px), aiTanggal(la, lo)]);
  // shortcut: tanpa GPU jarak antarpotongan 40 m, bukan 24 m, agar selesai dalam beberapa menit
  const c = aiGrid(gpu ? 24 : 40), B = gpu ? 24 : 4, k = document.createElement('canvas'); k.width = k.height = S; const g = k.getContext('2d', {willReadFrequently: true}), t0 = performance.now(), {G, Q, q} = aiAlas(mos), u = (gpu ? 24 : 40) * q; $('aiTop').replaceChildren();
  for (let i = 0; i < c.length; i += B){
    const s = c.slice(i, i + B), f = new Float32Array(s.length * 3 * S * S);
    s.forEach((p, b) => { g.drawImage(mos, Math.round(px / 2 + p.dx * pp - S / 2), Math.round(px / 2 - p.dy * pp - S / 2), S, S, 0, 0, S, S); const d = g.getImageData(0, 0, S, S).data;
      for (let q = 0; q < S * S; q++) for (let w = 0; w < 3; w++) f[(b * 3 + w) * S * S + q] = (d[q * 4 + w] / 255 - [.485, .456, .406][w]) / [.229, .224, .225][w]; });
    const h = (await m({pixel_values: new T.Tensor('float32', f, [s.length, 3, S, S])})).last_hidden_state, [, tk, D] = h.dims;
    s.forEach((p, b) => p.s = aiNilai(aiCiri(h.data.subarray(b * tk * D, (b + 1) * tk * D), D)));
    s.forEach((p) => { G.fillStyle = p.s > AIB.ambang ? '#FFCD2EB0' : '#0B1D3366'; G.fillRect(Q / 2 + p.dx * q - u / 2, Q / 2 - p.dy * q - u / 2, u - 1, u - 1); });
    aiKata(`Membaca ${Math.min(i + B, c.length)} dari ${c.length} potongan citra.`); await new Promise(r => setTimeout(r));
  }
  const top = aiTeratas(c), n = c.filter(p => p.s > AIB.ambang).length; aiAlas(mos);
  const kot = $('aiTop');
  top.forEach((p, i) => { const x = Q / 2 + p.dx * q, y = Q / 2 - p.dy * q, ya = p.s > AIB.ambang; for (const [w, u] of [[6, '#0B1D33'], [3, ya ? '#FFCD2E' : '#fff']]){ G.lineWidth = w; G.strokeStyle = u; G.strokeRect(x - 24 * q, y - 24 * q, 48 * q, 48 * q); }
    G.font = '750 26px Archivo, sans-serif'; G.lineWidth = 5; G.strokeStyle = '#0B1D33'; G.strokeText(i + 1, x - 24 * q, y - 24 * q - 6); G.fillStyle = '#fff'; G.fillText(i + 1, x - 24 * q, y - 24 * q - 6);
    const f = document.createElement('figure'), e = document.createElement('canvas'); e.width = e.height = S; e.getContext('2d').drawImage(mos, px / 2 + p.dx * pp - S / 2, px / 2 - p.dy * pp - S / 2, S, S, 0, 0, S, S); const t = document.createElement('figcaption'); t.textContent = `${i + 1}. Nilai ${fmt(p.s, 2)}, ${ya ? 'mirip tapak sumur' : 'di bawah ambang'}`; f.append(e, t); kot.append(f); });
  const ada = top.filter(p => p.s > AIB.ambang).length;
  aiKata(`Selesai dalam ${fmt((performance.now() - t0) / 1000)} detik${tgl ? `, citra ${tgl}` : ''}. ${n ? `${fmt(n)} dari ${fmt(c.length)} potongan melewati ambang; ${ada} dari lima teratas perlu dilihat petugas.` : 'Tidak ada potongan yang melewati ambang; petak ini dapat dicoret.'} Model kadang keliru pada rumah, tepi tambang, dan parit, dan melewatkan sekitar satu dari lima tapak.`);
}
new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)){ o.disconnect(); aiPratinjau(); } }, {rootMargin:'300px'}).observe($('ai'));
$('bAi').addEventListener('click', async () => {
  const la = parseFloat($('aiLa').value.replace(',', '.')), lo = parseFloat($('aiLo').value.replace(',', '.'));
  if (!(la > -11.5 && la < 6.5 && lo > 94 && lo < 142)){ aiKata('Isi lintang dan bujur di wilayah Indonesia, misalnya −2,53 dan 103,96.'); return; }
  if (aiJalan) return; aiJalan = true; $('bAi').disabled = true;
  try { aiKata('Menyiapkan model.'); await aiBaca(la, lo); } catch (e){ aiKata(e.message?.startsWith('Citra') ? e.message : 'Model tidak dapat dimuat. Bagian ini memerlukan internet dan peramban terbaru.'); console.error(e); }
  aiJalan = false; $('bAi').disabled = false;
});
}
