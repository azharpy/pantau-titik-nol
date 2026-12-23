// ---------- mesin simulasi: padanan e7c_rancangan_akhir.py ----------
const JR = Math.sqrt(50e4 / Math.PI);          // radius sapuan 50 ha, 399 m
function norm(r){ return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }
function pois(r, l){ if (l > 40) return Math.max(0, Math.round(l + Math.sqrt(l) * norm(r))); const e = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(); } while (p > e); return k - 1; }
function geografi(r){ // 60 klaster titik nol acak, dipakai untuk 300 ulangan
  const c = [], w = []; for (let i = 0; i < 60; i++){ const a = [1500 + r() * (L - 3000), 1500 + r() * (L - 3000)]; c.push(a); for (let k = Math.max(1, pois(r, 25)); k > 0; k--) w.push([a[0] + 150 * norm(r), a[1] + 150 * norm(r)]); }
  return {clusters:c, wells:w};
}
function pencari(w){ // jarak ke titik nol terdekat lewat kisi 1 km
  const n = Math.ceil(L / 1000) + 2, g = Array.from({length:n * n}, () => []), k = (v) => Math.min(n - 1, Math.max(0, Math.floor(v / 1000) + 1));
  w.forEach((p) => g[k(p[1]) * n + k(p[0])].push(p));
  return (x, y) => { let b = 1e18; const cx = k(x), cy = k(y); for (let s = 0; s < n; s++){ for (let j = cy - s; j <= cy + s; j++) for (let i = cx - s; i <= cx + s; i++){ if (Math.max(Math.abs(i - cx), Math.abs(j - cy)) !== s || i < 0 || j < 0 || i >= n || j >= n) continue; for (const p of g[j * n + i]){ const q = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (q < b) b = q; } } if (b < (Math.max(0, s - .01) * 1000) ** 2) break; } return Math.sqrt(b); };
}
const HASIL = .16, PEKA = .8, TOLAK = .95, JEDA = 3;   // alarm per tapak (terukur); peka baca citra (terukur 0,78 per tapak pada uji E8, 0,62 untuk tapak terpencil); jeda citra (asumsi)
function tahun(r, P, G, rinci){
  const dmin = pencari(G.wells), {clusters} = G, ng = 20 / P.m, rk = P.m > 1 ? Math.sqrt(P.m / .8 / Math.PI) * 100 : 0;
  const sebar = (c, R) => { const a = 2 * Math.PI * r(), d = R * Math.sqrt(r()); return [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)]; }, kl = () => clusters[Math.floor(r() * 60)];
  const T = [], C = [], log = [];
  for (let g = 0; g < ng; g++){ const c = r() < .7 ? sebar(kl(), 2000) : [r() * L, r() * L], m = 1 + Math.floor(r() * 12), lihat = r() < PEKA;
    for (let k = 0; k < P.m; k++){ const [x, y] = sebar(c, rk); T.push({i:T.length, x, y, m, lihat, jenis:'sumur', temu:null, acak:null}); if (r() < HASIL) C.push({x:x + 30 * norm(r), y:y + 30 * norm(r), m:m + Math.floor(r() * 3), truth:'ilegal', area_ha:.05 + .15 * r() ** 2}); } }
  for (let i = 0; i < 8; i++){ const [x, y] = sebar(kl(), 3000); T.push({i:T.length, x, y, m:1 + Math.floor(r() * 12), jenis:'suling', temu:null, acak:null}); }
  for (const c of clusters) if (r() < .3){ let b = null, q = 1e18; for (const w of G.wells){ const d = (w[0] - c[0]) ** 2 + (w[1] - c[1]) ** 2; if (d < q){ q = d; b = w; } } C.push({x:b[0] + 30 * norm(r), y:b[1] + 30 * norm(r), m:1 + Math.floor(r() * 12), truth:'legal'}); }
  const B = UKUR.latar[Math.floor(r() * UKUR.latar.length)], tukar = r() < .5, bx = r() < .5, by = r() < .5;   // letak alarm nyata, diputar dan dicerminkan
  for (let k = 0; k < B.length; k += 3){ let x = B[k] * 10, y = B[k + 1] * 10; if (tukar) [x, y] = [y, x]; C.push({x:bx ? L - x : x, y:by ? L - y : y, m:1 + Math.floor(r() * 12), truth:'palsu', area_ha:B[k + 2] / 100}); }
  const petak = Array.from({length:16}, () => r() < P.f), q2 = (a, x, y) => (a.x - x) ** 2 + (a.y - y) ** 2 <= JR * JR, k5 = (v) => Math.min(3, Math.max(0, Math.floor(v / 5000)));
  // baca: 1 dicoret, -1 tampak tapak sumur di luar registri, 0 tidak terbaca
  C.forEach((c) => { c.kanal = 'lahan'; c.dmin = dmin(c.x, c.y); c.prio = c.dmin <= P.b ? 4 : c.dmin <= 2000 ? 2 : 3; c.visit = null; c.res = null; c.tutup = 99; c.baca = 0; c.mb = c.m + JEDA;
    if (petak[k5(c.y) * 4 + k5(c.x)]) c.baca = T.some((t) => t.lihat && t.m <= c.m && q2(t, c.x, c.y)) ? -1 : r() < TOLAK ? 1 : 0; });
  C.sort((a, b) => a.m - b.m);
  if (rinci) C.forEach((c, i) => { c.id = 'K-' + String(i + 1).padStart(3, '0'); c.dVH = -3 - 2.5 * r(); c.dNDVI = -.25 - .35 * r(); c.area_ha = c.area_ha || .05 + .3 * r() ** 2; });
  const sorties = [], M = [], patrol = [], Lp = Math.round(12 * P.spm * P.aud); let sudah = 0;
  const sapu = (x, y, m, k) => { const h = T.filter((t) => t.m <= m && t[k] === null && q2(t, x, y)); h.forEach((t) => { t[k] = m; }); return h; };
  for (let m = 1; m <= 12; m++){
    const na = Math.round(Lp * m / 12) - sudah; sudah += na; let n = na;
    for (const c of urutkan(C, m)){ if (n >= P.spm) break; if (c.tutup <= m) continue; n++;
      const h = sapu(c.x, c.y, m, 'temu'); c.visit = m; c.res = h.length ? 'ilegal' : c.truth === 'legal' ? 'legal' : 'palsu'; c.hit = h; for (const o of C) if (o.m <= m && o.tutup > m && q2(o, c.x, c.y)) o.tutup = m;
      sorties.push({m, x:c.x, y:c.y, id:c.id, res:c.res, n:h.length, audit:false, yakin:c.baca < 0 && c.mb <= m}); }
    for (let i = 0; i < na; i++){ const j = Math.floor(r() * 60), h = sapu(clusters[j][0], clusters[j][1], m, 'temu'); sorties.push({m, x:clusters[j][0], y:clusters[j][1], id:'Klaster ' + (j + 1), res:h.length ? 'ilegal' : 'audit', n:h.length, audit:true}); }
    for (let i = 0; i < P.spm;){ const x = r() * L, y = r() * L; if (dmin(x, y) > 2000) continue; i++; patrol.push([x, y]); sapu(x, y, m, 'acak'); }
    const hit = (k) => T.filter((t) => t[k] !== null).length;
    M.push({m, found:hit('temu'), rfound:hit('acak'), tot:T.filter((t) => t.m <= m).length, used:sorties.length});
  }
  return {C, T, sorties, M, patrol, log};
}
// antrean bulan m: kandidat yang belum tersapu dan tidak dicoret; tampak tapak sumur lebih dulu, lalu prioritas, lalu jarak
const bacaan = (c, m) => c.mb <= m ? c.baca : 0;
function urutkan(C, m){ return C.filter((c) => c.m <= m && c.tutup > m && bacaan(c, m) < 1).sort((a, b) => bacaan(a, m) - bacaan(b, m) || a.prio - b.prio || a.dmin - b.dmin); }

// ringkasan alur sampai bulan m untuk bagian "Cara kerja": nasib setiap alarm dan hasil sortinya
function alur(R, m){
  const v = R.C.filter((c) => c.m <= m), l = v.filter((c) => c.prio < 4), s = R.sorties.filter((x) => x.m <= m), n = R.M[m - 1] || {found:0, rfound:0};
  return {alarm:v.length, luar:l.length, lolos:l.filter((c) => bacaan(c, m) < 1).length, coret:v.filter((c) => bacaan(c, m) === 1 && c.tutup > m).length, sapu:v.filter((c) => c.tutup <= m).length, tunggu:urutkan(R.C, m).length, sorti:s.length, audit:s.filter((x) => x.audit).length, temu:n.found, acak:n.rfound};
}
