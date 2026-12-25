# python3 bangun.py: menyatukan sumber.html, gaya.css, mesin.js, pemadan.js, tambahan.js, ai.js, tanya.js, ai_bobot.json, ukur.json, data.json, huruf, dan d3 menjadi satu index.html luring
from pathlib import Path
b = lambda n: Path(__file__).with_name(n).read_text(encoding='utf-8')
s = b('sumber.html')
for k, v in {'/*__HURUF__*/': b('huruf.css'), '/*__GAYA__*/': b('gaya.css'), '/*__MESIN__*/': b('mesin.js'), '/*__PEMADAN__*/': b('pemadan.js'), '/*__TAMBAHAN__*/': b('tambahan.js'), '/*__PENGENAL__*/': b('ai.js'), '/*__TANYA__*/': b('tanya.js'), '/*__AI__*/': b('ai_bobot.json'), '/*__UKUR__*/': b('ukur.json'), '/*__DATA__*/': b('data.json'), '/*__D3__*/': b('d3.min.js')}.items():
    assert s.count(k) == 1, k; s = s.replace(k, v)
Path(__file__).with_name('index.html').write_text(s, encoding='utf-8'); print(len(s))
