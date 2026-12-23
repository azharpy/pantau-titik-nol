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
    for w in (360, 390, 768, 1024, 1130, 1280, 1920):
        g.set_viewport_size({'width': w, 'height': 800}); g.wait_for_timeout(300); x = g.evaluate('document.documentElement.scrollWidth'); assert x <= w, (w, x)
    assert not galat, galat; b.close(); print('uji_tampilan OK')
