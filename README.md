# CINEradar

İstanbul'daki özel sinema salonu teknolojilerini gerçek saha fotoğrafları, salon özellikleri ve ideal koltuk şemalarıyla tanıtan statik web sitesi.

**Sürüm:** `v2.6.7` · **Tür:** Statik ön yüz (derleme veya paket kurulumu gerektirmez)

## Özellikler

- **Etkileşimli karanlık fener açılış ekranı:** İmleç takipli fener aydınlatması, ışığı sabitleme kontrolü ve salonlara hızlı geçiş çubuğu.
- **5 özel salon incelemesi:** IMAX, 4DX, ScreenX, STARIUM ve Premium Cinema için ayrı detay sayfaları.
- **Gerçek saha galerisi & lightbox:** Her salondan çekilen, EXIF/GPS verileri temizlenmiş fotoğraflar ve harici eklentisiz `<dialog>` büyütme penceresi.
- **Sade koltuk planı şemaları:** Her salon için en iyi, normal ve kötü görüş açılarını gösteren koyu temalı statik SVG oturma düzeni görselleri.
- **İstanbul sinema rehberi:** `sinemalar.html` üzerinde 5 salon formatına göre gruplanmış sinema ve adres listesi (`#imax`, `#4dx`, `#screenx`, `#starium`, `#premium-cinema`).

## Teknolojiler

- **HTML5** (semantik etiketler, erişilebilirlik için `aria-*`, `<dialog>`)
- **CSS3** (CSS değişkenleri, Grid/Flexbox, `mask-image`, `backdrop-filter`)
- **Vanilla JavaScript (ES6+)** (sıfır dış JS/CSS kütüphanesi)
- **SVG** (marka logosu, ikonlar ve koltuk planı şemaları)
- **Google Fonts** (`Sora` ve `Inter`)

## Klasör Yapısı

```text
CINEradar/
├── index.html             # Ana sayfa
├── imax.html              # IMAX detay sayfası
├── 4dx.html               # 4DX detay sayfası
├── screenx.html           # ScreenX detay sayfası
├── starium.html           # STARIUM detay sayfası
├── premium-cinema.html    # Premium Cinema detay sayfası
├── sinemalar.html         # İstanbul sinema rehberi
├── css/
│   └── style.css          # Tüm stiller ve tasarım sistemi
├── js/
│   └── script.js          # Fener efekti, açılır sinema listesi, FAB ve lightbox
├── img/                   # Salon klasörlerine ayrılmış optimize görseller ve SVG'ler
│   ├── cineradar-logo.svg
│   ├── popcorn-fab.png
│   ├── imax-img/
│   ├── 4dx-img/
│   ├── screenx-img/
│   ├── starium-img/
│   └── premium-img/
├── _headers               # Güvenlik başlıkları (Netlify/Cloudflare Pages uyumlu)
├── VERSION                # Proje sürüm numarası (2.6.7)
└── README.md
```

## Yerelde Çalıştırma

Proje klasöründe aşağıdaki komutu çalıştırıp tarayıcıda `http://localhost:8000` adresini açabilirsiniz:

```sh
python3 -m http.server 8000
```

## Güvenlik ve Gizlilik

- Tüm fotoğraflar yayına alınmadan önce EXIF/GPS ve cihaz metaverilerinden temizlenmiştir.
- HTML sayfalarında `Content-Security-Policy` ve `referrer` meta başlıkları tanımlıdır; `_headers` dosyası ek HTTP güvenlik başlıklarını (`X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`) içerir.
- Tamamen statik yapıdadır; kullanıcı verisi, form gönderimi veya üçüncü parti izleme betiği içermez.

## GitHub Pages ile Yayınlama

1. Değişiklikleri GitHub deponuza gönderin.
2. Depoda **Settings → Pages** bölümünü açın.
3. **Source** olarak `Deploy from a branch`, branch olarak `main` ve klasör olarak `/ (root)` seçip kaydedin.
