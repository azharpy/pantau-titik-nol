# python3 uji_tampilan.py: klik semua kendali halaman lewat Chrome dan pastikan hasilnya berubah tanpa galat (perlu playwright)
from pathlib import Path
from playwright.sync_api import sync_playwright
U = Path(__file__).with_name('index.html').as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox'])
    g = b.new_context(viewport={'width': 1440, 'height': 900}, accept_downloads=True, reduced_motion='reduce').new_page()
    galat = []; g.on('pageerror', lambda e: galat.append(str(e))); g.goto(U); g.wait_for_function("document.querySelector('#mcBesar').textContent.includes('kali')")
    T = lambda s: g.inner_text(s)
    assert g.evaluate("innerHeight >= document.querySelector('#bPlay').getBoundingClientRect().bottom"), 'tombol Putar harus terlihat tanpa menggulir'
    # antrean: buka tab, pilih baris, detail ikut berubah
    g.click('#qTitle'); k = g.inner_text('#queue button:nth-child(3) .id').split()[0]; g.click('#queue button:nth-child(3)'); assert T('#detail').startswith(k), k
    g.click('#qTitle')
    with g.expect_download() as d: g.click('#bCsv')
    assert open(d.value.path(), encoding='utf-8-sig').read().startswith('urutan;kode')
    # bulan: angka alur mengikuti bulan yang dipilih
    a = T('#alurT li:nth-child(1) .n'); g.click('#ruler button:nth-child(12)'); assert T('#now') == 'Desember 2027' and T('#alurT li:nth-child(1) .n') != a
    g.click('#bPrev'); assert T('#now') == 'November 2027'; g.click('#bNext')
    # klik peta di layar penuh memilih alarm; gulir biasa menggulir halaman, Ctrl + gulir memperbesar
    v = lambda: g.get_attribute('#map', 'viewBox'); v0 = v(); g.mouse.move(700, 400); g.mouse.wheel(0, 200); g.wait_for_timeout(400); assert v() == v0 and g.evaluate('scrollY') > 0
    g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(300); g.click('#zIn'); assert v() != v0; g.click('#zFit'); assert v() == v0
    # putar setahun penuh pada 4x
    g.select_option('#spd', '4'); g.click('#bPlay'); g.wait_for_timeout(5000); assert T('#playTxt') == 'Jeda'; g.wait_for_function("document.querySelector('#playTxt').textContent === 'Putar'", timeout=90000); assert T('#now') == 'Desember 2027'
    # skenario, ulangan, biaya
    g.click('#sF button:nth-child(4)'); assert 'Tekan' in T('#mcTeks'); g.click('#bMc'); g.wait_for_function("document.querySelector('#mcBesar').textContent.includes('kali')"); s = T('#bySorti'); g.fill('#by_harian', '150000'); assert T('#bySorti') != s
    g.click('#bBase'); g.click('#bPadan'); assert g.locator('#padanT tr').count() == 5; s = T('#padanT'); g.fill('#gT', '215'); g.fill('#gS', '35'); g.click('#bPadan'); assert 'digeser 218 m' in T('#padanTeks') and T('#padanT') != s
    # kotak tanya, dengan layanan AI tiruan: jawaban siap pakai, aliran AI, tombol, cadangan 429, dan teks berbahaya yang tidak boleh menjadi HTML
    import json; sse = lambda *a: ''.join('data: ' + json.dumps({'choices': [{'delta': {'content': x}}]}) + '\n\n' for x in a) + 'data: [DONE]\n\n'; H = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}; mode = ['ok']; minta = []
    def layan(r):
        if r.request.method == 'OPTIONS': return r.fulfill(status=204, headers=H)
        minta.append((r.request.url, r.request.post_data_json)); m = r.request.post_data_json['model']
        if mode[0] == 'mati' or (mode[0] == 'cadangan' and m != 'Qwen3.8-27B'): return r.fulfill(status=429, headers=H, body='{}')
        if mode[0] == 'umum': return r.fulfill(status=200, headers={**H, 'content-type': 'text/event-stream'}, body=sse('[[um', 'um]]') if 'CATATAN' in r.request.post_data_json['messages'][0]['content'] else sse('Can', 'berra.'))
        if mode[0] == 'cadangan': return r.fulfill(status=200, headers={**H, 'content-type': 'text/event-stream'}, body=sse('Tekan ', 'Putar.'))
        r.fulfill(status=200, headers={**H, 'content-type': 'text/event-stream'}, body=sse('Harga ', '**dron** <img src=x onerror="window.bobol=1">', ' ada di Biaya. [[bia', 'ya]] [[hapus]]'))
    g.route('**/chat/completions', layan); g.evaluate('scrollTo(0,0)'); jwb = lambda: g.inner_text('#tqLog article:last-child .jwb'); asal = lambda: g.inner_text('#tqLog article:last-child .asal')
    def tanya(q): g.fill('#tqIn', q); g.keyboard.press('Enter'); g.wait_for_selector('#tqLog[aria-busy=false]'); g.wait_for_timeout(100)
    g.click('.tqMuka'); assert g.evaluate("document.activeElement.id") == 'tqIn'; g.click('#tqSaran button:nth-child(2)'); assert 'inframerah' in jwb() and asal() == 'Dari panduan situs.' and not minta
    g.fill('#tReg', 'kode,lintang,bujur\nRAHASIA-1,-2.5,103.9'); tanya('Berapa harga dron?'); assert jwb() == 'Harga dron <img src=x onerror="window.bobol=1"> ada di Biaya.' and 'Solar Mini' in asal() and not g.evaluate('window.bobol') and g.locator('.jwb img').count() == 0
    k = json.dumps(minta[-1][1]); assert 'RAHASIA' not in k and 'Bulan simulasi: Desember 2027' in k and minta[-1][1]['messages'][-1]['content'] == 'Berapa harga dron?'
    assert g.locator('#tqLog article:last-child .btn').all_inner_texts() == ['Ke biaya']; g.click('#tqLog article:last-child .btn'); g.wait_for_timeout(500); assert abs(g.evaluate("document.querySelector('#biaya').getBoundingClientRect().top") - 52) < 40
    mode[0] = 'umum'; tanya('Apa ibu kota Australia?'); assert jwb() == 'Canberra.' and minta[-1][1]['model'] == 'Qwen3.8-27B' and 'Pertanyaan: Apa ibu kota Australia?' in minta[-1][1]['messages'][0]['content'] and 'CATATAN' in minta[-2][1]['messages'][0]['content']
    mode[0] = 'cadangan'; tanya('Aku baru pertama buka situs ini, mulai dari mana?'); assert 'OVHcloud' in asal() and len(minta[-1][1]['messages'][0]['content']) < 1000 and 'tekan Putar' in minta[-1][1]['messages'][0]['content'] and g.locator('#tqLog article:last-child .btn').all_inner_texts() == ['Putar simulasi', 'Ke skenario']; n = len(minta); tanya('Lagi'); assert len(minta) == n + 1, 'layanan yang baru menolak dilewati dulu'
    mode[0] = 'mati'; tanya('Apa beda P2 dan P3?'); assert 'penyangga' in jwb() and 'tidak bisa dihubungi' in asal(); tanya('Buatkan pantun tentang hutan'); assert 'sekitar satu menit' in jwb()
    g.keyboard.press('Escape'); assert g.locator('#tanya').is_hidden() and g.evaluate("document.activeElement.className") == 'tqMuka'
    g.set_viewport_size({'width': 390, 'height': 800}); g.click('.tqBtn'); g.wait_for_timeout(200); k = g.locator('#tanya').bounding_box(); assert k['width'] == 390 and k['y'] + k['height'] == 800; g.click('#tqSaran button:nth-child(4)'); g.click('#tqLog article:last-child .btn'); assert g.locator('#tanya').is_hidden(), 'di HP panel menutup supaya bagiannya terlihat'
    for w in (360, 390, 768, 1024, 1130, 1280, 1920):
        g.set_viewport_size({'width': w, 'height': 800}); g.wait_for_timeout(300); x = g.evaluate('document.documentElement.scrollWidth'); assert x <= w, (w, x)
    assert not galat, galat; b.close(); print('uji_tampilan OK')
