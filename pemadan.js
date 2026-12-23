// Tier 1-2 untuk data nyata: CSV titik nol + CSV alarm bukaan -> antrean sorti. Aturannya sama dengan rancangan akhir makalah.
const ALIAS = {kode:['kode','id','nama','no'], la:['lintang','lat','latitude','y'], lo:['bujur','lon','lng','long','longitude','x'], ha:['luas_ha','luas','ha'], baca:['baca_citra','baca','hasil_baca']};
// hasil baca citra resolusi tinggi: 'sumur' naik ke urutan teratas, 'bukan' dicoret, kosong berarti belum terbaca
const bacaKe = (s) => ({sumur:-1, 'tampak sumur':-1, bukan:1, kebun:1, jalan:1, tambang:1, bangunan:1})[String(s ?? '').trim().toLowerCase()] || 0;
// Excel berbahasa Indonesia menyimpan CSV dengan titik koma dan koma desimal
const angka = (s) => { s = String(s ?? '').trim(); return s === '' ? NaN : Number(s.includes('.') ? s : s.replace(',', '.')); };
function bacaTitik(teks){
  const t = teks.replace(/^\uFEFF/, '').trim(), kepala = t.split(/\r?\n/, 1)[0], pisah = [';', '\t', ','].find((s) => kepala.includes(s)) || ',';
  const baris = d3.dsvFormat(pisah).parse(t), K = {};
  for (const k in ALIAS) K[k] = baris.columns.find((c) => ALIAS[k].includes(c.trim().toLowerCase()));
  if (!K.la || !K.lo) throw new Error('Kolom lintang dan bujur tidak ditemukan. Baris pertama harus berisi nama kolom, misalnya kode,lintang,bujur.');
  const titik = []; let buang = 0;
  baris.forEach((r, i) => { const la = angka(r[K.la]), lo = angka(r[K.lo]);
    if (la >= -11.5 && la <= 6.5 && lo >= 94 && lo <= 142) titik.push({kode:(K.kode && r[K.kode].trim()) || 'baris ' + (i + 2), la, lo, ha:K.ha ? angka(r[K.ha]) : NaN, baca:K.baca ? bacaKe(r[K.baca]) : 0}); else buang++; });
  return {titik, buang};
}
const jarakM = (a, c) => Math.hypot((a.la - c.la) * 110574, (a.lo - c.lo) * 111320 * Math.cos(a.la * Math.PI / 180));
// timur dan selatan (m): pergeseran koordinat registri hasil kalibrasi, 0 bila tidak bergeser
function padankan(reg, alarm, b = 200, timur = 0, selatan = 0){
  if (!reg.length) throw new Error('Daftar titik nol kosong atau semua koordinatnya di luar Indonesia. Periksa apakah lintang dan bujur tertukar.');
  const R = reg.map((r) => ({kode:r.kode, la:r.la - selatan / 110574, lo:r.lo + timur / (111320 * Math.cos(r.la * Math.PI / 180))}));
  const semua = alarm.map((a) => { let d = Infinity, dekat = null; for (const r of R){ const x = jarakM(a, r); if (x < d){ d = x; dekat = r.kode; } }
    const saring = a.ha < 0.05 || a.ha > 1 ? 'luas di luar 0,05–1 ha' : a.baca > 0 ? 'dicoret saat dibaca pada citra resolusi tinggi' : '';
    return {...a, d, dekat, saring, pri:d <= b ? 4 : d <= 2000 ? 2 : 3}; });
  return {antre:semua.filter((a) => !a.saring).sort((p, q) => (p.baca || 0) - (q.baca || 0) || p.pri - q.pri || p.d - q.d), saring:semua.filter((a) => a.saring)};
}
if (typeof module !== 'undefined') module.exports = {bacaTitik, padankan, jarakM};
