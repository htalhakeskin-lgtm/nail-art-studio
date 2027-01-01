# Nail Art Studios: galeriden randevuya bir nail art stüdyosu sitesi

> **Canlı demo:** https://nail-art-studio-sigma.vercel.app · **Kaynak kod:** gizli depo
> Konsept / demo projedir. İşletmeci adı, Instagram hesabı ve telefon numarası işletmecinin isteğiyle gerçektir. Adres, hizmet ayrıntıları, galeri görselleri (temsilî, Pexels), yorumlar ve randevular kurgusaldır; site bunu her sayfada bir şeritle belirtir ve arama motorlarına kapalıdır.

## Özet

Kadıköy'de tek kişinin işlettiği bir nail art stüdyosu için mobil öncelikli site ve telefondan kullanılan yönetim paneli.

Ziyaretçi beğendiği işi galeride bulur ya da kendi tasarımını ekrandaki elde boyar, boş bir saat seçip randevu talebini gönderir ve onayı WhatsApp'tan alır. İşletmeci günün ajandasını telefonundan görür, talebi tek dokunuşla onaylar, müşterisinin geçmişini ve son sekiz haftanın gidişatını aynı panelden okur. Fiyatlar sitede gösterilmez; ücret WhatsApp'ta konuşulur.

## Problem → Çözüm

| Problem | Çözüm |
|---|---|
| Sektörün pembe ve pastel dili, müşterilerin bir bölümüne "burası bana göre değil" diyor | "Kobalt Atölye" konsepti: kırık beyaz, mürekkep ve tek vurgu rengi kobalt; "tırnağın cinsiyeti yok" diyen metinler, ojesiz bakım hizmeti, her elden kareler |
| Müşteri tasarımı DM'de tarif etmeye çalışıyor | Her iş numaralı; "Bu tasarımı istiyorum" randevuyu o tasarımla açar. Aradığını bulamayan **Tasarla** aracında her tırnağı ayrı boyar, çizim randevuyla birlikte panele gider |
| "Bu hafta yer var mı?" için mesajlaşma | Canlı "En yakın boş saatler"; dolu günde bekleme listesi, yer açılınca panelde hazır WhatsApp mesajı |
| Çift randevu ve hizmet sürelerinin karışması | Müsaitlik motoru süre, temizlik arası, çalışma saatleri ve izinlerle hesaplar; çakışmayı veritabanı kısıtı da engeller |
| Hangi hizmeti seçeceğini bilmeyen ziyaretçi | Birkaç soruluk **Hizmet bul**, 35 renklik kütüphane ve bakım yazılarından oluşan **Rehber** |
| Sahte görünen yorumlar | Yorum yalnızca tamamlanmış randevunun gizli bağlantısından yazılır; yönetici metni değiştiremez, yalnızca yayımlar ya da gizler |
| İşletmeci için masaüstü odaklı karmaşık paneller | "Bugün" ekranı ve alt sekme çubuğu; müşteri geçmişi ile istatistik ayrıca veri girişi istemez |

## Öne çıkan özellikler

- **Tasarla:** beş tırnağın her biri için renk ve desen; tasarım adreste taşınır, paylaşılır, randevuya eklenir.
- **Galeri ve ilham panosu:** 27 eser; süzgeçler adreste tutulur. Beğenilenler cihazda saklanır, sunucuya gitmez.
- **Online randevu:** hizmet → gün → saat → bilgiler; her adım bir bağlantıdır, JavaScript olmadan da çalışır. Müşteri gizli bağlantısından erteler, iptal eder, takvimine ekler.
- **Bekleme listesi, hediye kartı, grup randevusu:** her biri kısa bir form ve panelde tek akış.
- **Hareket:** sayfa geçişi, bölüm girişleri, boya gibi dolan düğmeler. Cihaz az hareket istiyorsa site sakin açılır ve hareketi açma düğmesi sunar.
- **Panel:** Bugün, randevular, bekleme listesi, talepler, müşteriler, istatistik, müsaitlik, galeri yükleme, hizmetler, renkler, rehber, içerik, yorumlar, duyuru, onay kayıtları, ayarlar.
- **Gizlilik:** çerezsiz, birinci taraf ölçüm; harita karoları dışında üçüncü taraf istek yok.

## Teknik

**Teknolojiler:** Next.js 16 (App Router, Cache Components), React 19, TypeScript (strict), Tailwind CSS 4, shadcn/ui, PostgreSQL (Neon) + Drizzle ORM, Zod, Better Auth, MapLibre GL, Vercel (Blob, Web Analytics), Vitest, Playwright, Lighthouse CI.

**Mühendislik notları:**
- Randevu çakışmasını veritabanı da engelliyor: `[başlangıç, temizlik sonu)` aralığı üzerinde `EXCLUDE USING gist` kısıtı. Aynı anda iki kayıt PostgreSQL'de bazen kilitlenme olarak bittiği için yazma yeniden deneniyor; kaybeden ziyaretçi en yakın boş saatleri görüyor.
- Tasarım kısa bir kodla adreste taşınıyor. Aynı kod sunucuda doğrulanıyor, panelde çiziliyor ve rehber yazılarının kapağını da üretiyor; ayrı görsel dosyası yok.
- Müşteri kartı ve istatistik için tablo ya da grafik kitaplığı yok: ikisi de randevulardan türetiliyor, grafikler sunucuda HTML olarak çiziliyor ve her birinin tablo karşılığı var.
- Yönetim bağlantısı bir parola gibi ele alınıyor: 32 baytlık anahtarın yalnızca SHA-256 özeti saklanıyor.
- Demo kod değişmeden canlıya geçer: `DEMO_MODE` kapanınca dış kanallar gerçek gönderime, `noindex` dizinlemeye döner.

Proje Claude Code ile geliştirildi; ürün kararları, mimari ve kabul ölçütleri bana ait.

## Rakamlarla

| Ölçü | Değer | Kaynak |
|---|---|---|
| Otomatik test | 254 birim + 126 entegrasyon (gerçek PostgreSQL), 680 uçtan uca (mobil + masaüstü) | Yerel ve CI, 2027-01-01 |
| Erişilebilirlik ve taşma | Herkese açık sayfalar × 6 genişlik (360–1536 px), panel sayfaları mobil ve masaüstünde: yatay kaydırma yok, axe'te ciddi / kritik ihlal yok | `responsive.spec.ts`, `panel.spec.ts` |
| Lighthouse (mobil benzetim) | Altı ana sayfada performans ≥ 90, erişilebilirlik ve en iyi uygulamalar ≥ 95 | CI eşikleri, `main` 2027-01-01; SEO puanı demo `noindex` nedeniyle düşük |
| İlk yük JS (gzip) | 200–222 KB (ölçülen 8 sayfa) | Yerel üretim derlemesi, 2027-01-01 |
| İçerik | 27 eser, 35 renk, 17 hizmet, 6 rehber yazısı; site haritasında 67 adres | Demo veritabanı ve `sitemap.xml`, 2027-01-01 |
| Veritabanı | 12 migration | Depo, 2027-01-01 |

## Görseller

| Dosya | Başlık | Açıklama |
|---|---|---|
| `mockup/01-kapak.png` | Her el bir tuval | Masaüstünde ve telefonda ana sayfa: kobalt yüzey, tek baskın fotoğraf. |
| `mockup/02-mobil-uclu.png` | Üç dokunuşta randevu | Eser sayfası → yalnızca boş saatler → randevu kodu ve onay ekranı. |
| `mockup/03-panel.png` | İşletmecinin günü | Masaüstünde son sekiz haftanın istatistikleri; telefonda "Bugün" ekranı ve tek dokunuşla onay. |
| `mockup/04-tasarla.png` | Kendi tasarımını çiz | Her tırnak ayrı boyanır; çizim randevuyla birlikte gider. |
| `screenshot/01-ana-sayfa-mobil.png` | Ana sayfa, telefon | Değer önerisi, randevu düğmesi, alt eylem çubuğu. |
| `screenshot/02-ana-sayfa-masaustu-tam.png` | Ana sayfa, tamamı | En yakın boş saatler, seçki, Tasarla, hizmetler, süreç, hijyen kartı, yorumlar, SSS ve konum. |
| `screenshot/03-galeri-masaustu.png` | Galeri | Numaralı işler ve stil / renk / uzunluk süzgeçleri. |
| `screenshot/04-galeri-eser-mobil.png` | Eser sayfası | Müze etiketi, "Bu tasarımı istiyorum", benzer işler. |
| `screenshot/05-randevu-gun-saat-mobil.png` | Saat seçimi | Yalnızca boş saatler, gün bölümlerine ayrılmış. |
| `screenshot/06-randevu-onay-mobil.png` | Randevu talebi alındı | Randevu kodu, durum, tarih ve adres; takvim ve WhatsApp seçenekleri. |
| `screenshot/07-hizmet-detay-tablet.png` | Hizmet sayfası, tablet | Süre, dayanım, yenileme; fiyat yerine WhatsApp. |
| `screenshot/08-hizmet-detay-masaustu.png` | Hizmet sayfası, masaüstü | Aynı içeriğin geniş ekran düzeni. |
| `screenshot/09-iletisim-mobil.png` | İletişim | WhatsApp, arama, harita, yol tarifi ve mesaj formu. |
| `screenshot/10-panel-bugun-mobil.png` | Panel: Bugün, telefon | Üç gösterge, günün ajandası, onay bekleyenler. |
| `screenshot/11-panel-bugun-masaustu.png` | Panel: Bugün, masaüstü | Aynı ekranın geniş düzeni. |
| `screenshot/12-panel-randevu-detay-masaustu.png` | Randevu ayrıntısı | Onay, referans tasarım, WhatsApp şablonları, müşterinin geçmişine bağlantı. |
| `screenshot/13-panel-galeri-yeni-masaustu.png` | Galeriye iş ekleme | Fotoğraf yükleme, etiketler, müşteri izni. |
| `screenshot/14-panel-talepler-masaustu.png` | Talepler | Mesaj, hediye kartı ve grup randevusu tek kutuda. |
| `screenshot/15-tasarla-masaustu.png` | Tasarla, masaüstü | 35 renk, desenler ve canlı el çizimi. |
| `screenshot/16-tasarla-mobil.png` | Tasarla, telefon | Aynı araç tek elle kullanılacak düzende. |
| `screenshot/17-renkler-masaustu.png` | Renk kütüphanesi | Raftaki renkler; dokununca elde görünür. |
| `screenshot/18-rehber-masaustu.png` | Rehber | Seçim ve bakım yazıları; kapaklar Tasarla aracıyla çizildi. |
| `screenshot/19-hediye-karti-mobil.png` | Hediye kartı | Yazdıkça dolan kart önizlemesi; ödeme alınmaz. |
| `screenshot/20-panel-istatistik-masaustu-tam.png` | İstatistik | Haftalık randevu, yoğun günler, hizmet payı, sonuçlar. |
| `screenshot/21-panel-istatistik-mobil.png` | İstatistik, telefon | Aynı grafikler 390 px'te. |
| `screenshot/22-panel-musteri-mobil.png` | Müşteri | Ziyaret sayısı, notlar, geçmiş, tek dokunuşla yeni randevu. |

## LinkedIn

**Paylaşım metni:**

> Nail art sitelerinin çoğu aynı görünüyor: pembe, pastel, ışıltılı.
> Bu projede tersini denedim: kırık beyaz, mürekkep ve tek bir kobalt.
>
> Nail Art Studios, Kadıköy'de tek kişinin işlettiği bir stüdyo için hazırladığım konsept / demo site + yönetim paneli:
>
> • Aradığını galeride bulamayan, ekrandaki elde her tırnağı ayrı boyuyor; çizim randevuyla birlikte gidiyor
> • Randevuda yalnızca gerçekten boş saatler var; dolu günde bekleme listesi
> • Yorumu yalnızca randevusu tamamlanan müşteri yazabiliyor
> • İşletmeci günü telefondan yönetiyor: tek dokunuşla onay, hazır WhatsApp mesajları, müşteri geçmişi, son sekiz haftanın istatistikleri
> • Fiyat yok, çerez yok, üçüncü taraf takip yok
>
> Teknik tarafta en sevdiğim ayrıntı: çift randevuyu yalnızca kod değil, PostgreSQL'deki bir dışlama kısıtı engelliyor. Aynı saate aynı anda iki istek gelse de biri kazanıyor, diğerine en yakın boş saatler gösteriliyor.
>
> 680 uçtan uca test, sayfaları 360 pikselden masaüstüne taşma ve erişilebilirlik için de denetliyor.
>
> Next.js 16, TypeScript, Tailwind, PostgreSQL (Neon), Drizzle, Playwright. Claude Code ile geliştirdim; kararlar ve mimari bana ait.
>
> Demo: https://nail-art-studio-sigma.vercel.app

**Hashtag önerileri:** #NextJS #TypeScript #WebGeliştirme #UXTasarım #Erişilebilirlik #RandevuSistemi

**Carousel sırası:** `01-kapak-dikey` → `04-tasarla` → `02-mobil-uclu` → `17-renkler-masaustu` → `03-panel` → `22-panel-musteri-mobil`

## Diğer metinler

- **Portfolyo kartı (≤ 160 karakter):** Nail art stüdyosu için galeriden randevuya site + telefon paneli: tasarım aracı, canlı boş saatler, WhatsApp köprüsü, istatistik.
- **CV satırı:** Nail Art Studios (konsept): Next.js 16 + PostgreSQL ile randevu sistemli stüdyo sitesi, tasarım aracı ve mobil yönetim paneli; 1.060 otomatik test.
- **GitHub depo açıklaması (İngilizce, ≤ 350 karakter):** Mobile-first site and admin panel for a nail art studio: numbered gallery, interactive nail designer, live availability, conflict-free online booking (PostgreSQL exclusion constraint), waiting list, verified reviews, customer history and statistics. Next.js 16, TypeScript, Tailwind 4, Drizzle, Neon, Playwright.
