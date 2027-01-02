# İlerleme — Nail Art Studios · Bahadır Karasu

> **Son güncelleme:** 2027-01-01 · **Faz:** ikinci tur tamamlandı (D-13…D-16) · **Sıradaki:** yok; canlıya geçiş kullanıcı kararı

## Şu an

- **Etkin dilim:** yok. Son dilim D-16 "Müşteriler, istatistik, kılavuz, portfolyo"
- **İkinci tur (2026-12-30):** Kullanıcı daha unisex bir tema, animasyon ve rakip analiziyle çok daha kapsamlı bir site istedi (tam yetki, bitene kadar durma). Kararlar K-45…K-48, kapsam REQ-023…033; dört dilim, dört PR.
- **İlk tur sonu:** Faz 7 portfolyo: 15 ekran görüntüsü (`pnpm screenshots`; randevu akışı ve panel randevu detayı için adlandırılmış hazırlık adımları), 3 mockup + LinkedIn varyantları, `portfolyo/portfolyo.md` (ölçülmüş rakamlar, 2026-10-23), README kapak ve öne çıkanlar. Çekimde görülen sorun düzeltildi: panel üst menüsü 1440 px'te iki satıra bölünüyordu → menü 1024 px'ten itibaren, seyrek kullanılan Onaylar / Demo kutusu yalnızca "Bugün" listesinde, logo ve kullanıcı adı geniş ekranda tam
- **Faz 8:** "Sisteme taşı" işaretli 57 ders 24 başlıkta toplanıp web-proje `DERSLER.md` tablosuna **Öneri** olarak eklendi (D-012…D-035) ve kalibrasyon tablosuna bu proje yazıldı. Standartlar, iskelet ve şablonlar değiştirilmedi.
- **Bekleyen:** Kullanıcı onayı: hangi önerilerin standartlara / iskelete işleneceği (sistem sürümü + değişiklik kaydı). Canlıya geçiş, yayın kaydındaki listeyle ve kullanıcı onayıyla.
- **2026-11-03** — Kullanıcı web-proje sistemini güncelledi (v1.2: IC-07 / AR-08, alt bilgi imzası) ve bu projede uygulanmasını istedi. `SiteCredit` eklendi (`src/components/layout/site-credit.tsx`): alt bilgi son satırında, demo notunun karşısında, header'daki sahip etiketiyle aynı stilde "Created by Talha Keskin". Projenin yerel `docs/standartlar/` kopyası 2026-10-23 sürümünde kaldı; bu tek değişiklik ayrıca uygulandı, tam `uyarla` yapılmadı.

## Gözetimsiz çalışma notları

- 2026-10-16 — Kullanıcı "tam yetkin var başla" dedi; Faz 0'da soru sorulmadı. Marka adı "Nail Art Studios" (VR-01), tek uzman (VR-02), kurgusal Kadıköy / Moda adresi (VR-03), onay beklemeli randevu (VR-10) varsayıldı. Sistem kuralı gereği plan onayında duruldu.
- 2026-10-22 — Kullanıcı "devam et, tam yetkin var, proje bitene kadar ilerleyebilirsin" dedi: P1 dilimleri (D-10…D-12) ve sonraki fazlar onaylı sayıldı (K-17).
- 2026-10-22 — Kullanıcı görselleri ve renkleri beğenmedi; "pinterestten olabilir" dedi, galeride işlere göre kategori / filtre önerdi, "tam yetkin var". Pinterest lisans ve başkasının işi sorunu nedeniyle kullanılmadı (K-28); kategoriler planda zaten olan galeri dilimine (D-08) taşındı ve dilim öne alındı.
- 2026-10-16 — `kur` komutu plan onayı sayıldı (K-17). P1 bütçe aşımı ayrıca teyit edilmedi; "tam yetki" beyanıyla dahil sayıldı, D-10'dan önce hatırlatılacak. Açık sorular Q-01…Q-06 cevapsız; varsayımlar geçerli.
- 2026-12-30 — Kullanıcı ikinci turu istedi: "unisex tema, animasyon, rakip analizi, çok daha kapsamlı, tam yetki, bitince dur". Varsayımlar: konsept onayı ayrıca sorulmadı (K-45); 8 pembe / taşlı eser silinmedi, taslağa çekildi (panelden geri açılabilir); hediye kartı ödeme değil talep; üretim verisi `db:reset` değil `db:seed` ile yenilenir.

## Faz 3 — Kurulum kaydı

| Adım | Durum | Not |
|---|---|---|
| Next.js 16.4.0 (3 günden eski en yeni) + iskelet kopyası | ✅ | Better Auth 1.7.7, TypeScript 6.0.3, Vitest 5, Playwright 1.64 |
| Paketler | ✅ | + `react-markdown`, `remark-gfm` (K-16), `lucide-react`, `sharp` (plan §10–11) |
| Sistem anlık görüntüsü | ✅ | `docs/standartlar/` (21 dosya), `docs/kalite-kapilari.md` (S2 + demo işaretli), `.claude/rules/`, `AGENTS.md` (138 satır, KURALLAR gömülü), `CLAUDE.md`, PR şablonu, `README.md` |
| Temel tablolar | ✅ | 12 tablo (auth 6 + çekirdek 6), `btree_gist` + `pg_trgm`; yerel PostgreSQL 17 `localhost:5434` |
| Kabuk | ✅ | Başlık, alt bilgi (saatler, iletişim, yasal, demo notu), mobil eylem çubuğu (WhatsApp · Ara · Yol tarifi), içeriğe geç, demo şeridi, 404, hata sayfaları, manifest + ikon seti, robots (demo'da kapalı), sitemap |
| Yasal sayfalar | ✅ | `/kvkk`, `/gizlilik`, `/cerez-politikasi`, `/randevu-kosullari` (`content/yasal/`, "örnek metin" notu) |
| Yönetici girişi | ✅ | `/panel/giris`, oturum kapısı, çıkış, başarısız giriş sınırı (P-15) + işlem geçmişi; `/panel` özet, `/panel/demo-kutusu` |
| Seed + reset | ✅ | Demo yönetici (Bahadır Karasu), 24 talep |
| Doğrulama | ✅ | lint, typecheck, format, 46 birim testi, build, 128 e2e (mobil + masaüstü; taşma, 44 px, 16 px giriş, axe, panel nonce CSP) |
| Git + GitHub + CI | ✅ | Gizli depo + PR #1 (`chore/scaffold`, squash); kancalar (ESLint, Prettier, gitleaks, commitlint, main koruması) çalışıyor; CI static / test / security / e2e yeşil (e2e ~3 dk: 86 geçti, 43 bilerek atlandı) |
| Vercel önizleme | ✅ | Proje bağlandı (bölge `fra1`), Neon (Frankfurt) Marketplace entegrasyonuyla, ortam değişkenleri üretim + önizleme; CLI ile önizleme yayını Ready, migration'lar Neon'a uygulandı, demo verisi yüklendi. Önizleme Vercel girişiyle korumalı. **Git entegrasyonu kurulamadı:** Vercel hesabında GitHub giriş bağlantısı yok (kullanıcı panelden bağlamalı) |

## Dilimler

| No | Dilim | Kapsam (özellik / REQ) | Efor | Öncelik | Durum | 360 px | Test |
|---|---|---|---|---|---|---|---|
| D-01a | Tasarım sistemi + görselli giriş + Hakkında | shadcn/ui (K-22), kontrast birim testi, mobil menü (Sheet), breadcrumb + `BreadcrumbList`, `PhoneLink`, görsel boru hattı (K-21) + `docs/gorsel-kaynaklari.md`, ana sayfa giriş kolajı + "Stüdyo" bölümü, `/hakkinda` (`content_blocks.about`); Z-07, Z-08, Z-18. Kurulumda yapılanlar: token'lar, yazı tipleri, başlık, alt bilgi, mobil eylem çubuğu, demo şeridi, yasal sayfalar (REQ-009), 404 / 500 | M | P0 | ✅ | ✅ 360 / 1024 / 1280 | 81 birim + 106 e2e |
| D-01b | SSS + panel İçerik modülü | `faqs` + seed (12 + 1 gizli), `/sss` (`<details>` akordeon, `FAQPage`), ana sayfa SSS özeti, panel `/panel/icerik`: SSS ekle / düzenle / sırala / gizle (K-24), Hakkında metni düzenleme, işlem geçmişi, `updateTag`; menüye "SSS"; entegrasyon testi altyapısı (K-25); Z-10, Z-31 | M | P0 | ✅ | ✅ 360 / 1280 | 107 Vitest (11 entegrasyon) + 127 e2e |
| R-01 | Görsel revizyon (kullanıcı geri bildirimi) | Pastel token'lar + `--brand` (K-28), Fraunces `SOFT`, kemer / polaroid çerçeve, pastel renk lekeleri, yıldız işareti; 5 yeni Pexels görseli; ikon, manifest, tema rengi; `docs/gorsel-kaynaklari.md` | S | P0 | ✅ | ✅ 360 / 1280 | 27 token çifti |
| D-02 | İletişim + talep kutusu + yerel SEO | `/iletisim`: iletişim kartları, form → `leads` (+ onay kaydı, demo kutusu bildirimi), "şu an açık" (REQ-016), saatler, MapLibre harita (K-31), Google / Apple / Yandex yol tarifi, ulaşım (REQ-017); teşekkür sayfası; panel `/panel/talepler` + detay (durum, not, WhatsApp ile yanıt, kayıtlar); ana sayfaya konum özeti; `NailSalon` JSON-LD (REQ-010); menüye "İletişim" (Z-09, Z-13, Z-15, Z-29; BR-TLP-001, K-32) | M | P0 (+P1 REQ-016, 017) | ✅ | ✅ 360 / 1280 | 153 Vitest (30 entegrasyon) + 211 e2e |
| D-03 | Hizmetler | `services` + seed (16; 1 randevuya kapalı, uzun ad, yenilemesiz), `/hizmetler` (kategori atlama bağlantıları), `/hizmetler/[slug]` (süre, dayanım, yenileme, kime uygun, uygulama, bakım, SSS, `Service` JSON-LD, WhatsApp ile randevu / fiyat), ana sayfa kategori kartları, panel `/panel/hizmetler` (ekle / düzenle / sırala / gizle) + P-08 anahtarı; menüye "Hizmetler" (REQ-004; BR-HZM-001, 002, K-33) | M | P0 | ✅ | ✅ 360 / 1280 | 166 Vitest (38 entegrasyon) + e2e |
| D-04 | Müsaitlik motoru + randevu veri modeli | `staff`, `time_off`, `appointments` + `ex_appointments_staff_overlap` (`0006`, `0007`), `site_settings.booking`; `domain/{time,availability,status,code}.ts`; panel `/panel/musaitlik` (saatler, izin / tatil / blok, P-01…P-07, önizleme); "şu an açık" panel kapalı zamanlarını okur; seed (REQ-001a, REQ-002a, REQ-003a; BR-RND-001…005, 008, 010, 015; K-34, K-35) | M | P0 | ✅ | ✅ 360 | 25 birim + 9 entegrasyon + e2e |
| D-05 | Ziyaretçi randevu akışı | `/randevu` URL ile ilerleyen adımlar (K-36): hizmet, gün şeridi (dolu gün kesikli), sabah / öğleden sonra / akşam saat düğmeleri, bilgiler + özet; `requestAppointment` (honeypot, IP + telefon sınırı, BR-RND-014, 006, 001…005, dışlama kısıtı, onay kaydı, bildirimler), saat dolarsa girilenler korunarak en yakın iki saat; onay ekranı = `/randevu/yonet/[token]` (kod, durum, referans tasarım, "WhatsApp'tan ilet"); galeri ve hizmet sayfasından randevu, alt çubuk / başlık / giriş "Randevu al"; SSS cevabı güncellendi (REQ-001b, REQ-005b, REQ-011, REQ-018; BR-RND-003, 006, 009, 010, 011, 014) | M | P0 | ✅ | ✅ 390 / 1280 | 3 birim + 9 entegrasyon + 6 e2e |
| D-06 | Randevu yönetim bağlantısı | `/randevu/yonet/[token]`: erteleme (BR-RND-012) ve iptal (BR-RND-007, 008), `takvim.ics` + Google Takvim (E-08, E-09), `yenileme.ics` + "aynı hizmetten tekrar randevu" (REQ-012, BR-RND-013), 24 saatten az kalınca WhatsApp / telefon; işletmeye bildirim; `DayStrip` / `TimeGrid` ortak (REQ-002b; K-37) | M | P0 (+P1 REQ-012) | ✅ | ✅ 360 | 8 birim + 7 entegrasyon + 1 e2e |
| D-07 | Panel randevu | "Bugün" ekranı (bugün / onay bekleyen / bu hafta, günün ajandası, tek dokunuş Onayla), `/panel/randevular` gün / hafta + durum, `/panel/randevular/[id]` (BR-RND-008 koşullu geçişler, iptal nedeni, müşteriye onay e-postası → demo kutusu, WhatsApp onay / hatırlatma / değişiklik şablonları, yönetim bağlantısını yenileyip gönderme, geçmiş), `/panel/randevular/yeni` elle randevu (UC-05, onaylı, P-03 hariç aynı kurallar); alt çubuk Bugün · Randevular · Talepler · Galeri · Site (REQ-003b, REQ-005c; BR-RND-008, 011; K-38) | M | P0 | ✅ | ✅ 360 | 3 birim + 9 entegrasyon + 3 e2e |
| D-08 | Galeri (ziyaretçi) — öne alındı (K-30) | `gallery_items` + seed (27, 1 taslak), `/galeri` stil / renk / uzunluk filtresi (K-29), eser etiketi kartı, `/galeri/[slug]` (önceki / sonraki, benzer işler), "Bu tasarımı istiyorum" (WhatsApp + eser no), ana sayfa seçkisi + stil kartları, panel `/panel/galeri` yayımla / seçkiye ekle; menüye "Galeri"; sitemap (REQ-006, 011; BR-GLR-003, 004). Öncesi / sonrası D-09'a (K-30) | M | P0 (+P1 REQ-011) | ✅ | ✅ 360 / 1280 | 130 Vitest (20 entegrasyon) + 184 e2e |
| D-09 | Galeri yönetimi + güvenli yükleme + öncesi / sonrası | `media_assets`, `media_files`, `gallery_items` öncesi sütunları (`0008`); `src/server/media/{image,storage}.ts`, `/media/[file]`; panel "Yeni iş" / düzenle (yükleme alanı, renkler, izin, yayımla, seçki); eser sayfasında öncesi / sonrası kaydırıcısı (V-07); Vercel Blob deposu (REQ-007, REQ-008; BR-GLR-001…004; K-39) | M | P0 | ✅ | ✅ 1280 | 7 birim + 8 entegrasyon + 2 e2e |
| D-10 | Ana sayfa tamamlama | En yakın boş saatler (Suspense, istek başına), öncesi / sonrası bölümü, süreç adımları (REQ-015), hijyen kartı (REQ-013), örnek yorumlar + panel Yorumlar (REQ-014, SCR-107), `testimonials` (`0009`); "Şu an açık" (REQ-016) ve ulaşım (REQ-017) D-02'de konum bölümüyle gelmişti (K-40) | M | P1 | ✅ | ✅ 360 / 1280 | 7 entegrasyon + 4 e2e |
| D-11 | SEO katmanı denetimi + ölçüm | `ImageObject` (eser), `Person` (Hakkında), `Service` (D-03) şemaları (REQ-020); başlık ≤ 60 / açıklama ≤ 160 sığdırma ve tüm site haritası için denetim; Vercel Web Analytics (çerezsiz, birinci taraf) + dönüşüm olayları (REQ-021); onay kayıtları ekranı + CSV (REQ-019, SCR-111); onaysız üçüncü taraf istek ve çerez yok e2e (K-41) | S | P0 (denetim) + P1 | ✅ | ✅ 360 / 1280 | 9 birim + 3 entegrasyon + 20 e2e |
| D-12 | Cila + kalite paketi | CSS hareket (kolaj, kaydırmayla belirme, tutamaç), yazı tipi kırpma, `client` / `forms` girişleri, galeri 12'şerli, Lighthouse CI + bütçeler, panel `error` / `loading`, randevu iskeleti, bölüm hata sınırı, kaydedilmemiş değişiklik uyarısı (REQ-022, K-43) | M | P1 | ✅ | ✅ 360 / 1280 | 3 e2e + Lighthouse CI |
| D-13 | "Kobalt Atölye": tema + hareket + bağımlılıklar | Yeni token'lar, yazı tipi, logo ve ikonlar, tüm herkese açık sayfalar + panel; hareket katmanı (21-hareket); 8 yeni eser, ojesiz bakım hizmeti, "Tırnağın cinsiyeti yok"; standart kopyası ve bağımlılık güncellemesi; tarihe bağlı testler (K-45, K-46, K-48) | L | P1 | ✅ | ✅ 390 / 1440 | `motion`, `interaction`, `gorsel-kalitesi` e2e; renk çiftleri |
| D-14 | Tasarla, renkler, pano, hizmet bul | REQ-023…026; `polish_colors`, `appointments.design` (`0010`) | L | P1 | ✅ | | |
| D-15 | Bekleme listesi, doğrulanmış yorum, hediye / grup, duyuru, rehber, hatırlama | REQ-027…032; `waitlist_entries`, `guides`, ek sütunlar (`0011`) | L | P1 | ✅ | ✅ 390 / 1440 | `waitlist`, `reviews`, `guides` entegrasyon; `engagement` e2e |
| D-16 | Panel müşteriler + istatistik, kılavuz, portfolyo | REQ-033; admin kılavuzu (3b, 3c), 24 ekran görüntüsü + 6 mockup, portfolyo metni, kalite raporu (K-54) | M | P1 | ✅ | ✅ 390 / 1440 | `stats` birim, `customers` entegrasyon, `customers` e2e |

**P1 onaylanmazsa:** D-10 yalnızca P0 parçalarıyla (seçki + öncesi / sonrası bölümü) D-08'e katılır; REQ-011…022 P2'ye iner.

## Etkin dilim planı

**D-16 — Müşteriler, istatistik, kılavuz, portfolyo** (✅ 2027-01-01)
- Kabul kriterleri: REQ-033. Aynı telefon tek kişi; adreste telefon yok; kişi sayfasından açılan elle randevu formu dolu gelir; istatistik yalnızca bitmiş haftaları sayar; her grafiğin tablo karşılığı var.
- Dosyalar: `src/features/insights/`, `src/app/panel/(app)/{musteriler,istatistik}/`, `src/app/panel/(app)/randevular/yeni/page.tsx` (`?musteri=`), `src/app/motion.css` (sütun girişi), `portfolyo/`.
- Testler: `stats.test.ts`, `customers.test.ts` (BR-MST-001), `customers.spec.ts`; yeni yollar `routes.ts`'te.
- Ayrıca: `js-yaml` yüksek düzey açığı (yalnızca eslint zinciri) sürüm sabitlemeyle kapatıldı; Lighthouse raporu CI'da gizli klasör yüzünden yüklenmiyordu, düzeltildi; `designer.spec` kararsızlığı giderildi.

**D-15 — Bekleme listesi, doğrulanmış yorum, hediye / grup, duyuru, rehber, hatırlama** (✅ 2027-01-01)
- Kabul kriterleri: REQ-027…032. Kapalı gün sıraya alınmaz; aynı kişi aynı güne iki kez yazılamaz; yorum yalnızca tamamlanan randevudan gelir ve gizli başlar; taslak yazı sitede ve site haritasında yok; duyuru aralığı dışında görünmez; kutu işaretlenmeden cihaza hiçbir şey yazılmaz.
- Dosyalar: `src/features/{waitlist,guides}/`, `src/features/testimonials/review-*.ts`, `src/features/leads/{request-fields,domain/details}.ts`, `src/features/site/domain/announcement.ts`, `src/app/(site)/{bekleme-listesi,hediye-karti,grup-randevusu,rehber}/`, `src/app/panel/(app)/{bekleme,rehber,ayarlar/duyuru}/`, `drizzle/0011_waitlist_guides_and_reviews.sql`, `scripts/seed.ts`.
- Testler: `waitlist`, `reviews`, `guides`, `lead-actions` (entegrasyon), `announcement`, `details`, `public-name`, `messages`, `reading-time`, `saved-details` (birim), `engagement.spec.ts`; yeni yollar `routes.ts`'te.

**D-14 — Tasarla, renkler, pano, hizmet bul** (✅ 2026-12-30)
- Kabul kriterleri: REQ-023…026. Tasarım adreste taşınır ve bozuk kod hata vermez; renk süzgeci adreste; hizmet bulucu JavaScript olmadan sonuca ulaşır; pano sunucuya hiçbir şey göndermez; çizim randevuda ve panelde görünür.
- Dosyalar: `src/features/{designer,colors,board,finder}/`, `src/app/(site)/{tasarla,renkler,hizmet-bul,ilham-panom}/`, `src/app/panel/(app)/renkler/`, `src/components/sections/{home-designer,board-view}.tsx`, `drizzle/0010_colors_and_design.sql`.
- Testler: `design.test.ts`, `board.test.ts`, `finder.test.ts`, `filters.test.ts`, `polish-colors.test.ts`, `booking-request.test.ts` (BR-TSR-001), `designer.spec.ts`; yeni yollar `routes.ts`'te.
- Bu dilimde bulunan hata: aynı saate eşzamanlı iki kayıt PostgreSQL'de bazen kilitlenme (`40P01`) olarak bitiyordu; kaybeden kullanıcı genel hata görüyordu. `writeSlot` yeniden dener, kullanıcı en yakın boş saatleri görür.

**D-13 — "Kobalt Atölye"** (✅ 2026-12-30)
- Kabul kriterleri: pembe / pastel zemin, degrade ve süs yok; tek vurgu rengi; her sayfada baskın bir görsel ya da başlık; basılan her denetim yanıt verir; azaltılmış harekette site sakin açılır ve açma anahtarı görünür; görseller DPR 2'de keskin ve iki rolde kullanılmıyor; Lighthouse bütçeleri aşılmıyor.
- Dosyalar: `src/app/{globals,motion}.css`, `src/app/layout.tsx`, `src/components/{motion,layout,common,sections,ui}/`, `src/content/*`, tüm `src/app/(site)` sayfaları, `src/app/panel/layout.tsx`, `scripts/seed.ts`, `scripts/images/`.
- Testler: `motion.spec.ts`, `interaction.spec.ts`, `gorsel-kalitesi.spec.ts`, `color.test.ts`, uyarlanan `home`, `gallery`, `site`.

### Görsel inceleme (2026-12-30, 1440 ve 390 px)

| Bulgu | GK | Durum |
|---|---|---|
| Pembe zemin, pastel lekeler, kemer ve polaroid çerçeve, yıldız süsü: konsept klişe | GK-01, GK-08 | Düzeltildi (K-45) |
| Bölümlerin hepsi "başlık + kart ızgarası" | GK-05 | Her bölüme ayrı düzen (plan §6) |
| Galeri görselleri 1064 px'ten büyütülüyordu | GK-04 | 1600 × 2000 yeniden üretildi |
| Aynı fotoğraf giriş, stil kartı ve hizmette | GK-07 | Her görsel tek rol |
| Hizmet kartları dar sütunda sıkışık | GK-05 | Kategori başlığı solda sabit, kartlar 2 sütun |

**D-12 — Cila + kalite paketi** (✅ 2026-10-22)
- Kabul kriterleri: hareket yalnızca `translate` / `opacity`, azaltılmış harekette çalışan animasyon yok, bölümler sonunda tam görünür; Lighthouse CI'da erişilebilirlik ve en iyi uygulama ≥ 0,95, CLS ≤ 0,1, bütçeler (betik, yazı tipi, görsel, üçüncü taraf) aşılmaz; galeri ilk yük görseli ≤ 300 KB; panel ekranı hata verirse menü kalır ve "Tekrar dene" çıkar; değişmiş formdan çıkarken onay sorulur, değişmemişte sorulmaz.
- Dosyalar: `src/app/globals.css`, `src/app/layout.tsx`, `src/components/sections/*`, `src/features/gallery/components/{before-after,gallery-browser}.tsx`, `src/features/gallery/labels.ts`, `src/features/*/{client,forms}.ts`, `eslint.config.mjs`, `src/components/common/{section-boundary,unsaved-changes-guard}.tsx`, `src/app/panel/(app)/{error,loading}.tsx`, `src/app/(site)/randevu/loading.tsx`, `lighthouserc.json`, `.github/workflows/ci.yml`, `playwright.config.ts`.
- Testler: `tests/e2e/motion.spec.ts` (yalnızca izin verilen özellikler, azaltılmış harekette animasyon yok), `tests/e2e/unsaved.spec.ts` (değişmemiş form sormaz, vazgeçince metin kalır, onaylayınca çıkar), `gallery.spec.ts` (12 + daha fazla, odak 13. esere, filtre sayfayı sıfırlar); Lighthouse CI 5 sayfa.
- Elle: 360 / 1280 giriş bölümü hareketle incelendi; Lighthouse ölçümleri K-43'te.

**D-11 — SEO katmanı denetimi + ölçüm** (✅ 2026-10-22)
- Kabul kriterleri: herkese açık her dizinlenebilir sayfada başlık 10–60, açıklama 50–160 karakter, canonical yolu sayfanın kendisi, `og:*`, tek `h1`, demo'da `noindex`; site haritasındaki her sayfanın başlığı ≤ 60; şemalarda kurgusal bilgi ya da `Review` yok, stok fotoğraf işletmeye atfedilmez; ziyaretçi sayfalarında harita karoları dışında üçüncü taraf istek ve hiç çerez yok; analitikte yönetim anahtarı ve sorgu gitmez; onay kayıtları yalnızca `audit.view` ile, CSV indirme yetkisizlere 404.
- Dosyalar: `src/features/gallery/domain/structured-data.ts`, `src/features/site/domain/local-business.ts` (`personData`), `src/lib/{text,seo,analytics,env}.ts`, `src/components/common/site-analytics.tsx`, `src/app/(site)/{layout,hakkinda,galeri/[slug],hizmetler,hizmetler/[slug],iletisim/tesekkurler,randevu/yonet/[token]}`, `src/app/robots.ts`, `src/features/consents/**`, `src/app/panel/(app)/onaylar/{page.tsx,csv/route.ts}`, `scripts/seed.ts`.
- Testler: `structured-data.test.ts`, `local-business.test.ts` (`Person`), `text.test.ts` (kesme, başlık sığdırma), `analytics.test.ts` (adres temizleme, bağlantı → olay), `csv.test.ts`, `tests/integration/consents.test.ts` (sıra, kayda bağlantı, CSV yetkisi ve içeriği), `tests/e2e/seo.spec.ts` (13 sayfa meta, şema türleri, site haritası / robots, site haritası başlıkları, üçüncü taraf + çerez), `tests/e2e/consents.spec.ts`.
- Elle: Vercel projesinde Web Analytics `enabledAt` doğrulandı; CLI sonrası `.env.local` farkı yok.

**D-10 — Ana sayfa tamamlama** (✅ 2026-10-22)
- Kabul kriterleri: 360 px'te ana sayfa en az bir boş saat gösterir ve saat randevuyu "4. Bilgileriniz" adımında açar (plan §16 kabul 1); bölümler plan §6 sırasında; örnek yorumlar etiketli, gizli yorum yok, `Review` / `AggregateRating` yok; yorum ve adım metinleri panelden değişir ve ana sayfaya yansır; yorum yetkisi `content.edit`.
- Tablolar / migration: `testimonials` (`0009_testimonials.sql`); `content_blocks` anahtarları `process`, `hygiene` (migration gerekmez).
- Dosyalar: `src/components/sections/{nearest-slots,home-before-after,home-steps,home-testimonials}.tsx`, `src/app/(site)/page.tsx`, `src/features/testimonials/**`, `src/features/content/{schemas,actions,queries}.ts`, `src/features/content/components/steps-form.tsx`, `src/content/{content-blocks,testimonials}.ts`, `src/app/panel/(app)/{yorumlar/**,icerik/surec,icerik/hijyen,icerik/page.tsx}`, `scripts/seed.ts`.
- Testler: `tests/integration/home-content.test.ts` (yetki, sıra, doğrulama, düzenle / gizle / taşı, notFound, adım bloğu varsayılanı + kayıt + en az iki adım), `tests/e2e/home.spec.ts` (boş saat → randevu, bölüm sırası + etiket + şema yok, panel yorum ekle → ana sayfa → gizle, hijyen notu). Yeni panel rotaları erişilebilirlik / taşma listesinde.
- Elle: 360 ve 1280 px ana sayfa incelendi.

**D-09 — Galeri yönetimi + güvenli yükleme + öncesi / sonrası** (✅ 2026-10-22)
- Kabul kriterleri: tür ilk baytlardan (uzantı ve tarayıcı bildirimi yok sayılır), ≤ P-11, ≥ 600 px; yeniden kodlama, 4:5 kırpma, 3 WebP varyantı, EXIF / GPS yok; yükleme yetkisi `gallery.edit` + P-14 hız sınırı; temsilî olmayan eser izin olmadan yayımlanmaz (eylem + `check`); öncesi fotoğrafı açıklamasıyla birlikte (`check`); kaydırıcı dokunma, fare ve ok tuşlarıyla, `role=slider` + konuşulan değer.
- Tablolar / migration: `media_assets`, `media_files`, `gallery_items.{media_id,before_image_path,before_image_alt,before_media_id}` (`0008_media_and_before_after.sql`).
- Dosyalar: `src/server/media/*`, `src/server/db/schema/media.ts`, `src/app/media/[file]/route.ts`, `src/lib/image-loader.ts`, `src/features/gallery/{editor-actions.ts,schemas.ts,queries.ts}`, `src/features/gallery/components/{image-upload-field,gallery-item-form,before-after}.tsx`, `src/app/panel/(app)/galeri/**`, `src/app/(site)/galeri/[slug]/page.tsx`, `next.config.ts`.
- Testler: `image.test.ts` (tür tanıma, sahte dosya, 4:5 + varyantlar, EXIF silme, küçük görsel), `image-loader.test.ts` (yükleme yolları), `tests/integration/gallery-editor.test.ts` (yetki, varyantlar, sahte dosya, küçük görsel, BR-GLR-003, öncesi ile oluşturma + sıra, eksik alanlar, düzenle + öncesi kaldır), `tests/e2e/gallery-editor.spec.ts` (yükle → izin → yayımla → kaydırıcı klavyeyle; sahte dosya).
- Elle: panel formu 1280 incelendi; Pexels'ta aynı elden öncesi / sonrası serisi arandı, uygun çift yok (K-39).

**D-07 — Panel randevu** (✅ 2026-10-22)
- Kabul kriterleri: geçişler yalnızca BR-RND-008'e göre ve görülen duruma koşullu (çift dokunuş tek değişiklik); onayda e-posta varsa müşteriye bildirim (demo kutusu, tutar yok); iptal saati serbest bırakır ve neden saklanır; elle randevu aynı saat / kapalı zaman / çakışma kurallarıyla, onaylı ve kaynak `admin`; WhatsApp şablonları müşterinin numarasıyla, tutar ve kampanya içermez; bağlantı gönderimi yeni token üretir, eskisi çalışmaz; anonim kullanıcı reddedilir; her değişiklik geçmişte.
- Tablolar / migration: yok.
- Dosyalar: `src/features/booking/{panel-actions,panel-queries}.ts`, `src/features/booking/domain/templates.ts`, `src/features/booking/components/{panel-appointment-list,manual-appointment-form}.tsx`, `src/app/panel/(app)/page.tsx`, `src/app/panel/(app)/randevular/**`, `src/features/panel/components/panel-shell.tsx`, `src/server/channels/templates.ts`.
- Testler: `templates.test.ts`, `tests/integration/booking-panel.test.ts` (anonim ret, onay + e-posta, geçersiz geçişler `it.each`, çift değişiklik, iptal + saat serbest, elle randevu onaylı / BR-RND-003 / 001, bağlantı yenileme), `tests/e2e/panel-appointments.spec.ts` (Bugün, ajanda hafta + durum, elle randevu → şablon → iptal); panel rotaları taşma + axe'de.
- Elle: Bugün ve randevu detayı 360 incelendi.

**D-06 — Randevu yönetim bağlantısı** (✅ 2026-10-22)
- Kabul kriterleri: yalnızca doğru token'la açılır (BR-RND-009); başlangıca P-05 saatten az kala değişiklik yok, WhatsApp / telefon yönlendirmesi (BR-RND-007); erteleme yeni saati BR-RND-001…005'ten geçirir, kendi eski saati boş sayılır, kod korunur, onay beklemeli modda yeniden `pending` (BR-RND-012), çakışmada `23P01` → BR-RND-003; iptal saati serbest bırakır, ikinci iptal ve bitmiş randevu reddedilir (BR-RND-008); her değişiklik işlem geçmişinde ve işletmeye demo kutusunda; `.ics` UTC, kaçışlı, 75 bayt satır katlamalı; yenileme tarihi İstanbul günü + aralık, aralık yoksa gösterilmez (BR-RND-013).
- Tablolar / migration: yok.
- Dosyalar: `src/features/booking/{manage-actions,calendar}.ts`, `src/features/booking/domain/manage.ts`, `src/features/booking/components/{manage-forms,slot-picker}.tsx`, `src/app/(site)/randevu/yonet/[token]/{page.tsx,takvim.ics/route.ts,yenileme.ics/route.ts}`, `src/server/channels/templates.ts`.
- Testler: `manage.test.ts` (BR-RND-007 `it.each`, BR-RND-013, `.ics` biçimi, Google bağlantısı), `tests/integration/booking-manage.test.ts` (iptal + saat serbest, BR-RND-007, 008, 009, erteleme + pending + kod, kendi saatine yakın taşıma, BR-RND-003 / 001), `tests/e2e/booking.spec.ts` UC-03 (randevu al → `.ics` → ertele → iptal).
- Elle: yönetim sayfası 360 (24 saatten az kalan durum) incelendi.

**D-05 — Ziyaretçi randevu akışı** (✅ 2026-10-22)
- Kabul kriterleri: yalnızca boş saatler listelenir, dolu / kapalı gün seçilemez; sunucu saati yeniden denetler (BR-RND-001, 002, 005) ve eşzamanlı iki talepten biri kalır (BR-RND-003); saat dolduysa girilen bilgiler korunur ve en yakın iki saat sunulur; P-07 `request` → `pending`, `instant` → `confirmed` (BR-RND-011); randevuya kapalı / gizli hizmet reddedilir (BR-RND-014); telefon başına 2 gelecek randevu (BR-RND-006) ve günde 3 talep (P-10); yönetim bağlantısı 32 bayt, yalnızca karması saklanır, süresi dolunca ya da yanlış token'da "bulunamadı" (BR-RND-009); onay kaydı ve demo kutusu bildirimleri; mesajlarda tutar yok.
- Tablolar / migration: yok (D-04 tabloları).
- Dosyalar: `src/features/booking/{request-actions,request-schema}.ts`, `src/features/booking/server/token.ts`, `src/features/booking/domain/messages.ts`, `src/features/booking/components/appointment-form.tsx`, `src/app/(site)/randevu/**`, `src/server/channels/templates.ts`, `src/config/limits.ts`, galeri / hizmet sayfası, başlık, alt çubuk, giriş, SSS, sitemap, seed (`refreshUntouchedFaqs`).
- Testler: `messages.test.ts`, `tests/integration/booking-request.test.ts` (pending + kod + karma + kayıt + bildirim, anında onay, referans eser, BR-RND-014, 001 / 005, 003 yarış, 006, honeypot, yönetim bağlantısı + süre), `tests/e2e/booking.spec.ts` (hizmetten randevu, kapalı gün, dolu saat, form denetimi, bilinmeyen bağlantı, galeriden gönderim → onay); yeni rotalar taşma + 44 px + axe'ye eklendi.
- Elle: akış 390 px'te galeriden onaya kadar denendi; onay ekranı 1280 incelendi.

**D-04 — Müsaitlik motoru + randevu veri modeli** (✅ 2026-10-22)
- Kabul kriterleri: aynı uzmanda `[başlangıç, bitiş + tampon)` örtüşen iki randevu veritabanında reddedilir (`23P01`), eşzamanlı iki istekten biri kalır, iptal edilen randevu saati serbest bırakır; motor yalnızca çalışma saatleri içinde, kapanışı aşmayan, kapalı zamana ve başka randevuya (tampon dahil) değmeyen, P-03 / P-04 sınırındaki saatleri P-02 adımıyla verir; gün sınırı ve saatler İstanbul'a göre; panelde saatler, kapalı zamanlar ve kurallar Zod ile iki tarafta denetlenir; yetkisiz rol reddedilir; değişiklikler işlem geçmişinde.
- Tablolar / migration: `staff`, `time_off`, `appointments`, `site_settings.booking` (`0006_booking.sql`), dışlama kısıtı (`0007_appointments_exclusion.sql`, özel SQL).
- Dosyalar: `src/config/booking.ts`, `src/server/db/schema/booking.ts`, `src/features/booking/*`, `src/app/panel/(app)/musaitlik/page.tsx`, `src/components/common/open-now.tsx`, `scripts/seed.ts`.
- Testler: `availability.test.ts` (BR-RND-001, 002, 003, 004 `it.each`, 005, 015 gece yarısı / ay sonu, gün şeridi, en yakın saatler), `status-code.test.ts` (BR-RND-008 `it.each`, BR-RND-010), `tests/integration/availability.test.ts` (dışlama kısıtı, eşzamanlı istek, iptal, bağlamdan saatler, yetki, saatler, tüm gün kapalı zaman, kurallar), `tests/e2e/availability.spec.ts` (önizleme, kapalı zaman ekle / sil, saat denetimi); rota taşma + axe'ye eklendi.
- Elle: panel Müsaitlik 360 incelendi.

**D-03 — Hizmetler** (✅ 2026-10-22)
- Kabul kriterleri: P-08 = `contact` iken sayfada, JSON-LD'de ve WhatsApp metinlerinde tutar yok; panelden açılınca tutar `1.250 ₺` biçiminde görünür, hizmet bazında üzerine yazılabilir; kısa ad benzersiz ve Türkçe ASCII (BR-HZM-002, eylem + `check`); gizli hizmet sitede yok (BR-RND-014 hazırlığı); randevuya kapalı hizmette "WhatsApp'tan danışın"; tutar formda TL yazılır, kuruş saklanır (`lib/money`); yetkisiz rol reddedilir; değişiklikler işlem geçmişinde.
- Tablolar / migration: `services` + `site_settings.pricing` (`0005_services.sql`).
- Dosyalar: `src/config/services.ts`, `src/server/db/schema/services.ts`, `src/features/services/*`, `src/content/services.ts`, `src/components/sections/home-services.tsx`, `src/app/(site)/hizmetler/**`, `src/app/panel/(app)/hizmetler/**`, `src/app/panel/(app)/page.tsx` (bölüm bağlantıları), `scripts/seed.ts`.
- Testler: `price.test.ts` (BR-HZM-001 dört durum, WhatsApp metni, süre aralığı), `tests/integration/service-actions.test.ts` (yetki, kuruş, boş SSS, BR-HZM-002, Türkçe alan hataları, kategori değişimi, gizleme, sıralama, P-08), `tests/e2e/services.spec.ts` (menü + detay, BR-HZM-001 sayfa / JSON-LD / WhatsApp, randevuya kapalı hizmet, panel fiyat aç / kapa, ekle + çift kısa ad); yeni rotalar taşma + 44 px + axe'ye eklendi.
- Elle: hizmetler 1280, hizmet detayı 360 incelendi.

**D-02 — İletişim + talep kutusu + yerel SEO** (✅ 2026-10-22)
- Kabul kriterleri: form aynı Zod şemasıyla tarayıcıda ve sunucuda denetlenir, ilk hatalı alana odaklanır, hatada yazılanlar korunur; ad + (telefon ya da e-posta) zorunlu, seçilen dönüş kanalının bilgisi zorunlu (BR-TLP-001); telefon E.164 saklanır; honeypot + süre denetimi + IP başına saatte 5 (P-10); her talepte onay kaydı (metin sürümü, tuzlu IP karması) ve demo kutusuna işletme bildirimi (e-posta verildiyse ziyaretçiye de); teşekkür sayfası `noindex`, kod yalnızca geçerli biçimdeyse gösterilir; "şu an açık" İstanbul saatine ve tatile göre, istek anında; `NailSalon` verisi sayfadaki ad, adres, telefonla aynı, fiyat ve puan yok; panelde talep açılınca okundu, durum ve not işlem geçmişinde; yetkisiz kullanıcı reddedilir.
- Tablolar / migration: yok (`leads`, `consent_records`, `demo_outbox` iskeletten). `LEAD_STATUSES` istemciye sızmasın diye `src/config/leads.ts`'e taşındı.
- Dosyalar: `src/features/leads/*`, `src/features/site/domain/{open-status,local-business}.ts`, `src/features/site/links.ts` (`directionLinks`), `src/features/legal/queries.ts` (`getFormTexts`), `src/components/common/{open-now,studio-map,spam-guard}.tsx`, `src/components/sections/location-teaser.tsx`, `src/content/location.ts`, `src/app/(site)/iletisim/**`, `src/app/panel/(app)/talepler/**`, `scripts/copy-vendor.mjs`.
- Testler: `open-status.test.ts` (İstanbul günü, açık / kapanış dakikası / bugün / Pazartesi atlama / tatil / hiç açılmayan), `local-business.test.ts` (NAP, saatler, fiyat ve puan yok), `lead-code.test.ts`, `tests/integration/lead-actions.test.ts` (kayıt + kod + onay + bildirim, ardışık kod, BR-TLP-001 iki kural, telefon biçimi, honeypot + hız, P-10, panel yetki / durum / not / notFound), `tests/e2e/contact.spec.ts` (sayfa + NailSalon, form denetimi, gönderim → teşekkür, panel yanıt); yeni rotalar taşma + 44 px + axe'ye eklendi.
- Elle: iletişim 360 / 1280, harita 1280, teşekkür 390 incelendi; form gerçek gönderimle denendi (talep, onay kaydı, demo kutusu satırları doğrulandı).

**D-08 — Galeri** (✅ 2026-10-22)
- Kabul kriterleri: filtreler URL'de ve paylaşılabilir; aynı seçime tekrar dokunmak filtreyi kaldırır; boş sonuçta açıklama + temizle; telefonda stil çipleri yana kayar, renk / uzunluk alttan açılan panelde, masaüstünde satır içi; eser sayfasında etiket, renk örnekleri, süre, WhatsApp mesajında eser no + ad + bağlantı (ek yok); taslak ve bilinmeyen eser "bulunamadı" sayfası + `noindex`; temsilî görselde fotoğrafçı bağlantısı; panelde yetkisiz rol reddedilir, müşteri izni olmayan gerçek iş yayımlanamaz (BR-GLR-003, eylem + `check`), eser no yeniden kullanılmaz (BR-GLR-004, identity).
- Tablolar / migration: `gallery_items` (`0004_gallery_items.sql`: stil / renk / uzunluk / teknik / slug / izin `check`'leri, slug ve no benzersiz, `(is_published, sort_order)` indeksi).
- Dosyalar: `src/config/gallery.ts`, `src/features/gallery/*`, `src/content/gallery.ts`, `src/components/sections/home-gallery.tsx`, `src/app/(site)/galeri/**`, `src/app/panel/(app)/galeri/page.tsx`, `src/lib/format.ts` (`formatDuration`), `scripts/seed.ts`, `public/demo/galeri-*`.
- Testler: `filters.test.ts`, `neighbours.test.ts` (PRJ-02 mesajı), `format.test.ts`, `tests/integration/gallery-actions.test.ts` (yetki, notFound, yayımla / gizle, BR-GLR-003 eylem + veritabanı, BR-GLR-004, sabit kümeler, yalnızca yayındakiler), `tests/e2e/gallery.spec.ts` (filtre, birleşik filtre + boş durum, paylaşılan bağlantı, eser sayfası + WhatsApp, önceki / sonraki, taslak, ana sayfa stil kartı, panel gizle / yayımla); yeni rotalar taşma + 44 px + axe'ye eklendi.
- Elle: galeri 360 / 1280, filtreli galeri 360, eser sayfası 360, ana sayfa 360 incelendi. Üretim derlemesine karşı tüm e2e geçti.

**R-01 — Görsel revizyon** (✅ 2026-10-22)
- Kabul kriterleri: tüm token çiftleri AA; `text-primary` kullanımları `text-brand`'e taşındı (pastel üzerinde açık metin yok); görseller lisanslı, kaynak ve fotoğrafçı kayıtlı; 360–1536 px taşma yok (dekoratif lekeler `overflow-hidden` bölüm içinde).
- Dosyalar: `src/app/globals.css`, `src/lib/color.test.ts`, `src/components/common/{framed-image,pastel-blobs}.tsx`, `src/components/sections/{home-hero,about-teaser}.tsx`, `src/content/demo-images.ts`, `src/app/{layout.tsx,manifest.ts,icon.svg}`, `scripts/{generate-icons.ts,images/build-demo-images.ts}`, `public/demo/*`, `public/icons/*`.
- Elle: ana sayfa 360 / 1280, Hakkında 360 incelendi.

**D-01b — SSS + panel İçerik modülü** (✅ 2026-10-17)
- Kabul kriterleri: `/sss` kategorilere göre gruplu, klavyeyle açılır, `FAQPage` verisi görünen sorularla birebir; gizli soru sitede ve veride yok; panelde soru ekle / düzenle / sırala / gizle, Hakkında metni düzenle; kayıttan sonra site hemen güncellenir (`updateTag`); form göndermeden önce aynı Zod şemasıyla denetlenir, ilk hatalı alana odaklanır, hatada girilen metin korunur; anonim ve yetkisiz rol reddedilir; değişiklikler işlem geçmişinde.
- Tablolar / migration: `faqs` (`0003_faqs.sql`, kategori `check`, `(category, sort_order)` indeksi).
- Dosyalar: `src/features/faq/*`, `src/features/content/{actions.ts,components/about-form.tsx}`, `src/server/audit.ts`, `src/components/common/{form-field,panel-breadcrumbs}.tsx`, `src/components/ui/{input,textarea,label}.tsx`, `src/components/sections/faq-teaser.tsx`, `src/lib/{form,markdown}.ts`, `src/content/faqs.ts`, `src/config/faq.ts`, `src/app/(site)/sss`, `src/app/panel/(app)/icerik/**`, `tests/setup/*`, `tests/integration/*`, `.env.test`.
- Testler: `order.test.ts`, `form.test.ts`, `markdown.test.ts`, `tests/integration/content-actions.test.ts` (anonim / yetkisiz ret, oluştur, doğrulama, kategori değişimi, notFound, gizle / göster, sırala, Hakkında kaydı), `tests/e2e/content.spec.ts` (SSS sayfası, form doğrulaması, ekle → sitede → gizle, Hakkında düzenle; SQL ile temizlik); yeni panel rotaları taşma + 44 px + axe'ye eklendi.
- Elle: SSS 360 / 1280, panel İçerik 360, soru formu (hatalı) 360, Hakkında formu 1280 incelendi.

**D-01a — Tasarım sistemi + görselli giriş + Hakkında** (✅ 2026-10-17)
- Kabul kriterleri: token çiftleri AA (birim testi); mobilde menü düğmesi + çekmece (odak tuzağı, `Esc`, kaydırma kilidi, bağlantıyla kapanma); masaüstünde `aria-current`; Hakkında içeriği `content_blocks`'tan, demo notu görünür; alt sayfalarda görünür breadcrumb + eşleşen `BreadcrumbList`; görseller `/_next/image` değil önceden üretilmiş WebP; 360–1536 px taşma yok, 44 px hedef, axe temiz.
- Tablolar / migration: `content_blocks` (`0002_content_blocks.sql`, anahtar biçimi `check`).
- Dosyalar: `src/components/ui/{button,sheet}.tsx`, `src/components/layout/{site-nav,mobile-menu,site-header,site-footer}.tsx`, `src/components/common/{breadcrumbs,framed-image,phone-link}.tsx`, `src/components/sections/{home-hero,about-teaser}.tsx`, `src/features/content/*`, `src/content/{content-blocks,demo-images}.ts`, `src/lib/{color,image-loader}.ts`, `scripts/images/build-demo-images.ts`, `src/app/(site)/hakkinda/page.tsx`.
- Testler: `color.test.ts` (23 token çifti), `image-loader.test.ts`, `content/schemas.test.ts` (gerçek kişi adına iddia yok), `tests/e2e/site.spec.ts` (menü, aria-current, Hakkında + breadcrumb JSON-LD, görsel kaynağı); `/hakkinda` taşma + axe rotalarına eklendi.
- Elle: 360 / 1024 / 1280 px ekran görüntüsü incelendi; kolaj notu çerçeveye değiyordu ve e-posta kelime ortasından bölünüyordu, ikisi de düzeltildi.

## Yayın kaydı (Faz 6, demo)

**Adres:** https://nail-art-studio-sigma.vercel.app · **Barındırma:** Vercel Hobby (demo, ticari olmayan kullanım) · **Veritabanı:** Neon (eu-central-1) · **Görseller:** Vercel Blob `nail-art-studio-media` (fra1) · **Bölge:** `fra1` (`vercel.json`; yanıt başlığı `x-vercel-id: fra1::fra1`).

| Kontrol (2026-10-23) | Sonuç |
|---|---|
| `main` → üretim yayını, derlemede `db:migrate` (0000…0009) | ✅ |
| Demo verisi canlıda (galeri, hizmetler, randevular, yorumlar, onay kayıtları) | ✅ |
| Duman testi: `/api/health` `{"status":"ok"}`; `/`, `/galeri`, `/randevu`, `/iletisim`, `/hakkinda`, `/panel/giris` 200; `/bu-sayfa-yok` 404 | ✅ |
| `DEMO_MODE=true`: demo şeridi, her sayfada `noindex`, robots `Disallow: /`, dış kanallar demo kutusuna | ✅ |
| Ortam değişkenleri tam (açılışta Zod doğrulaması geçti) | ✅ |
| Web Analytics açık, çerezsiz, birinci taraf | ✅ |
| Önizleme koruması (Vercel Authentication) önizlemelerde açık; üretim adresi herkese açık | ✅ |
| Lighthouse mobil, canlı CDN: `/` 89 · `/galeri` 86 · `/hakkinda` 87; erişilebilirlik 100, en iyi uygulama 100, CLS 0; SEO 69 yalnızca demo `noindex` | ⚠️ hedef 90'a yakın |
| İlk ziyaret: TTFB 0,2–0,6 sn; uzun süre boşta kalınca ilk istekte akışla gelen bölümler (açık / kapalı, boş saatler) Neon'un uyanmasını bekliyor (bir ölçümde 52 sn) | ⚠️ canlıda çözülür (aşağıda) |

### Demodan canlıya geçiş (16-ortamlar §8 + bu proje)

Kod değişmez; yapılandırma, içerik ve yasal adımlar. Gerçek müşteri yayını kullanıcı onayıyla başlar.

**Altyapı**
- [ ] Barındırma: Vercel **Pro** (müşteri hesabı ya da ekip); Hobby ticari kullanıma kapalı
- [ ] Canlı Neon projesi (Frankfurt), **otomatik uyku kapalı** ya da en düşük ücretli plan (ilk istek gecikmesi); migration'lar; yalnızca temel seed (`site_settings`, uzman, ilk yönetici); demo verisi yok
- [ ] Yeni gizli anahtarlar (`BETTER_AUTH_SECRET`, `IP_HASH_SALT`, `CRON_SECRET`); `DEMO_MODE=false`; `DEMO_ADMIN_*` silinir
- [ ] Alan adı + HTTPS + `www` yönlendirmesi; `NEXT_PUBLIC_SITE_URL`, `BETTER_AUTH_URL`
- [ ] Resend: `bildirim.{alan}` SPF / DKIM / DMARC, `RESEND_API_KEY`, `EMAIL_FROM`; test gönderimi
- [ ] Vercel Blob canlı depo; uptime izleme (`/api/health`, 5 dk)

**İçerik**
- [ ] Panel → **Ayarlar**: gerçek adres, e-posta; Moda haritası için gerçek konum (`company.geo`, şimdilik tohumda)
- [ ] Temsilî (Pexels) galeri işleri izinli gerçek işlerle değişir; gerçek öncesi / sonrası çiftleri
- [ ] Örnek yorumlar silinir ya da müşteri izniyle gerçekleri girilir ("örnek" işareti kalkar)
- [ ] Hakkında, süreç ve hijyen metinleri (gerçek belge no) işletmecinin anlatımıyla
- [ ] Hizmet listesi, süreler ve fiyat gösterimi kararı (P-08)
- [ ] Demo şeridi ve "örnek" notlarının kalktığı elle kontrol

**Yasal**
- [ ] KVKK aydınlatma, gizlilik, çerez, randevu koşulları firma bilgileriyle; hukuk danışmanı onayı (Q-05)
- [ ] Veri işleyenler (Vercel, Neon, Resend) ve yurt dışı aktarım bildirimi
- [ ] Saklama süreleri (randevu 3 yıl, talep 2 yıl) için zamanlanmış imha işi (P2'den canlıya)

**SEO ve ölçüm**
- [ ] `noindex` kalktı (DEMO_MODE), robots açık: canlıda başlık testi
- [ ] Search Console + Bing, site haritası; Google İşletme Profili NAP'ı Ayarlar ile aynı
- [ ] Özel olaylar için Vercel Pro (Hobby'de yalnızca sayfa görüntüleme)

**Teslim**
- [ ] Kalite kapıları C canlıda yeniden; gerçek iPhone + Android denemesi
- [ ] İşletmeci yönetici hesabı (davetle); demo yöneticisi yok
- [ ] `docs/admin-kilavuzu.md` teslim + kısa eğitim; bakım ve destek kapsamı (plan §20)

## Kalite kapısı raporu

**Tarih:** 2027-01-01 (ilk rapor 2026-10-22) · **Kapsam:** C (sürüm / yayın öncesi), demo ortamı · **Kanıt:** yerel üretim derlemesi (`next start`) + CI (PR #36–#40) + Vercel canlı demo.

| # | Grup | Sonuç | Kanıt / not |
|---|---|---|---|
| 1 | Mobil: 360–1536 px taşma yok, ≥ 44 px hedef | ✅ | `responsive.spec.ts`: tüm herkese açık ve panel rotaları × 6 genişlik |
| 1 | Mobil: gerçek iPhone + Android | ⏳ Elle | Kullanıcıda: ana akış (galeri → "Bu tasarımı istiyorum" → randevu → WhatsApp) iki cihazda |
| 1 | Mobil: panel alt sekme çubuğu | ✅ | 360 px inceleme; panel rotaları taşma / axe testinde |
| 2 | Yasal metinler yayında | ✅ | KVKK 1.1, form aydınlatması 1.1, çerez 1.3 (cihazda saklanan pano, hatırlama ve hareket tercihi yazılı), gizlilik, randevu koşulları |
| 2 | Onaysız analitik / piksel yok | ✅ | `seo.spec.ts`: harita karoları dışında üçüncü taraf istek yok, çerez yok; analitik birinci taraf ve çerezsiz (K-41) |
| 2 | Form aydınlatma + onay kaydı | ✅ | Entegrasyon (`lead-actions`, `booking-request`, `consents`); `/panel/onaylar` + CSV |
| 2 | Hukuki inceleme | n/a (demo) | Canlıya geçişte müşteri |
| 3 | sitemap, robots, canonical, title / description, OG görseli | ✅ | `seo.spec.ts` (13 sayfa meta + `og:image`, site haritasındaki tüm başlıklar ≤ 60); OG görseli Faz 5'te eklendi |
| 3 | JSON-LD, kurgusal yorum için `Review` yok | ✅ | NailSalon, Service, ImageObject, Person, FAQPage, BreadcrumbList; e2e'de `Review` / `AggregateRating` yok. Rich Results Test canlıda (noindex demo) ⏳ |
| 3 | Kırık bağlantı yok, 404 doğru kod | ✅ | Tarama: 61 sayfa / 64 adres, 0 hata; `/bu-sayfa-yok` → 404 |
| 3 | Demo'da `noindex` | ✅ | Her sayfa `noindex`, robots `Disallow: /` |
| 4 | axe ciddi / kritik yok | ✅ | `responsive.spec.ts` tüm rotalar; Lighthouse erişilebilirlik 100 |
| 4 | Klavye turu | ✅ / ⏳ | Otomatik: menü odak tuzağı + Esc, kaydırıcı ok tuşları, formlarda ilk hatalı alana odak, galeri "daha fazla"da odak. Panelin tam elle turu kullanıcıda |
| 4 | Token kontrastı AA | ✅ | `color.test.ts` (23 çift) |
| 5 | Lighthouse mobil | ⚠️ | CI, altı sayfa (PR #41, 2027-01-01): performans 89–95 (ana sayfa 92, eser sayfası 89; hedef 90), A11y 100, BP 100, CLS 0. PR #39 koşusunda ana sayfa bir kez 57 ölçüldü; sonraki koşularda tekrarlanmadı. Performans CI'da uyarı düzeyinde |
| 5 | İlk yük JS bütçesi | ⚠️ | Ölçülen 8 sayfa 200–222 KB gz (hedef 170). Fark: hareket katmanı, sayfa geçişi, pano ve duyuru çubuğu. CI tavanı 230 KB. Panel ≤ 300 ✅ |
| 6 | Güvenlik başlıkları | ✅ | HSTS, CSP (panelde nonce + strict-dynamic), XFO, Referrer, Permissions, COOP; panel `X-Robots-Tag` |
| 6 | Hız sınırı + honeypot | ✅ | Entegrasyon testleri (P-10, P-14, P-15) |
| 6 | Yetki ve sahiplik testleri | ✅ | Yönetici eylemlerinin entegrasyon testlerinde `unauthorized` / `forbidden`; yönetim bağlantısı anahtarı yalnızca hash |
| 6 | Depoda gizli bilgi yok | ✅ | gitleaks tüm geçmiş: sızıntı yok |
| 6 | Yüksek / kritik açık yok | ✅ | CI `pnpm audit --audit-level=high` yeşil; gerekçeli muafiyetler `pnpm-workspace.yaml` |
| 7 | Formlar uçtan uca | ✅ | İletişim → talep → panel → demo kutusu; randevu → onay → yönetim bağlantısı → erteleme / iptal (e2e) |
| 7 | Panel CRUD ve uç durumlar | ✅ | Galeri, hizmet, SSS, yorum, içerik, müsaitlik, ayarlar; uzun ad, boş liste, sahte dosya |
| 8 | CI yeşil, demo senaryosu e2e | ✅ | 254 birim + 126 entegrasyon; e2e 680 çalışan senaryo, 310 atlanan (çoğu, yalnızca mobil projede koşan genişlik testleri) |
| 9 | Yer tutucu yok, görsel kaynakları | ✅ | lorem / TODO yok; `docs/gorsel-kaynaklari.md` |
| 9 | Demo notları | ✅ | Şerit, alt bilgi, "örnek" künye, "örnek yorum", temsilî görsel notu |
| 10 | README, .env.example, admin kılavuzu, plan, ilerleme | ✅ | Admin kılavuzu Faz 5'te yazıldı |
| 11 | Ortam değişkenleri doğrulanıyor | ✅ | `src/lib/env.ts` açılışta Zod ile |
| 11 | Alan adı, e-posta doğrulama, izleme, Search Console | n/a (demo) | Canlıya geçiş listesinde (Faz 6) |
| 12 | Portfolyo çıktıları | ✅ | 24 ekran görüntüsü, 6 mockup, `portfolyo/portfolyo.md` (2027-01-01) |

**Kırmızı madde yok.** Uyarı: ilk yük JS'si hedefin üzerinde (200–222 KB). Elle yapılacaklar kullanıcıya bırakıldı: gerçek cihaz testi, panelin elle klavye turu.

## Bilinen sorunlar

- ~~Yerelde `content.spec` panel testleri kararsız~~ → Çözüldü (D-12): paralel işçide `afterAll` temizliği ve yerelde 6 işçi; describe'lar seri, yerelde `--workers=2` (Dersler).
- ~~Lighthouse performans puanı 78–88~~ → CI'da altı sayfa 89–95 (2027-01-01). **İlk yük JS'si 200–222 KB**, hedef 170; CI tavanı 230 KB (K-43, hareket katmanı).
- **`pnpm audit`: yüksek / kritik yok** (2026-11-04) — 12 orta / düşük düzey açık kalıyor (ör. `esbuild` ≤ 0.24.2, `better-auth` → `drizzle-kit` zinciri; yalnızca geliştirme sunucusunu etkiler). 7 yüksek düzey açık `pnpm-workspace.yaml` → `auditConfig.ignoreGhsas`'ta gerekçeli ve tarihli: `shadcn` CLI'nin (devDependency, hiçbir script ya da CI işinde çağrılmıyor) bağladığı eski `zod` / `undici` / `body-parser` / `systeminformation` zinciri (`@modelcontextprotocol/sdk`, `@dotenvx/dotenvx` üzerinden); uygulamanın kendi `zod`'u (`4.6.7`) ayrı ve yamalı (`pnpm why zod` ile doğrulandı). Gözden geçirme: 2026-12-04.

## Dersler

- **`fullyParallel` + `afterAll` temizliği = başka işçinin verisini silmek** → Ne oldu: aynı `describe`'daki iki test farklı işçilerde koştu; kısa testin işçisi `afterAll`'ı çalıştırıp diğerinin kullandığı satırı sildi (`hata=notFound`, "Gizle" düğmesi yok). D-07'de bir dosyada düzeltilmişti, yedi dosyada daha vardı. Kural: paylaşılan veriyi `afterAll` ile temizleyen her `describe` `mode: "serial"`. Önerilen: test şablonunda zorunlu. Belge: 14-test §7. **Sisteme taşı.**
- **Barrel'dan dışa aktarılan istemci bileşeni her sayfaya taşınır** → Ne oldu: `@/features/content`'ten yalnızca sorgu içe aktaran ana sayfa, aynı barrel'daki `"use client"` formları ve Zod'u (33 KB gz) yükledi; Turbopack istemci referanslarını barrel üzerinden ağaçtan atmıyor. Çözüm: `index.ts` (sunucu + paylaşılan), `client.ts` (Zod'suz ziyaretçi bileşenleri), `forms.ts` (formlar); ESLint deseni üçüne izin verir. Denetim: sayfa HTML'indeki `<script src>` parçalarında `zod` aramak. Belge: 02-mimari (özellik klasörü), iskelet. **Sisteme taşı.**
- **Değişken yazı tipinin ekseni ve italiği pahalı** → Fraunces `opsz` + `SOFT` + italik × latin / latin-ext = 507 KB, LCP'yi benzetimde ~2,5 sn geciktiriyordu. Kullanılan eksen dışındakileri ve italiği çıkarmak 118 KB. Önerilen: 06-arayuz yazı tipi bölümüne "eksen / stil başına maliyet, bütçe ≤ 175 KB" ve Lighthouse CI'da `resource-summary:font:size`. **Sisteme taşı.**
- **Statik kabuktaki Suspense yedeği de görsel yükler** → Galeride istemci tarafı sayfalama yetmedi; `useSearchParams` yedeği tüm ızgarayı basıyordu. Yedek ile ilk istemci durumu aynı olmalı. **Sisteme taşı.**
- **Kaydırmaya bağlı CSS animasyonu ve testler** → `animation-timeline: view()` süre kullanmadığı için genel "reduce" sıfırlaması onu durdurmaz: kural `prefers-reduced-motion: no-preference` içinde olmalı. Yarı saydam bölümler axe kontrastını bozduğundan Playwright varsayılanı `reducedMotion: "reduce"`, hareket ayrı testte. Belge: 08-erisilebilirlik, 14-test. **Sisteme taşı.**
- **`opengraph-image` dosyası, sayfanın `openGraph` nesnesiyle eziliyor** → Kök `app/opengraph-image.jpg` hiçbir sayfada çıkmadı: ortak `pageMetadata` her sayfaya `openGraph` veriyor ve meta veri alanları sığ birleşiyor. Çözüm: varsayılan görsel `public/`'te, yardımcının varsayılanı. Denetim: e2e'de `og:image` sayısı. Belge: 09-seo §2, iskelet `lib/seo.ts`. **Sisteme taşı.**
- **JS ile belge düzenlerken `$'` tuzağı** → `String.replace`'in değiştirme metnindeki `$'` "eşleşmeden sonrası" demek; Dersler bölümü kopyalandı. Değiştirme metni sabitse `split(a).join(b)` ya da işlev biçimi. Not.
- **Vercel CLI `api` ve Git Bash** → Ne oldu: `vercel api /web/insights/toggle` "Use an API path starting with /" dedi: MSYS yolu `C:/Program Files/Git/web/...`'e çeviriyor. `MSYS_NO_PATHCONV=1` ile çalıştı; `projectId` gövdede değil sorguda. Web Analytics'i panelsiz açmanın yolu: `POST /web/insights/toggle?projectId=…` gövde `{"value":true}`. Belge: 16-ortamlar §6. **Sisteme taşı.**
- **Write aracı `\uFEFF` kaçışını gerçek karaktere çevirebiliyor** → Ne oldu: CSV BOM'u için yazılan `"\uFEFF"` dosyaya görünmez karakter olarak düştü (kod çalıştı ama okunamaz). Önerilen: görünmez karakterleri kod içinde `String.fromCharCode` ya da kaçışla yazıp `grep` ile UTF-8 BOM baytlarını (EF BB BF) arayarak denetle. **Sisteme taşı.**
- **SEO denetimi testle** → Başlık uzunluğu elle gözden kaçtı (`/hizmetler` 63); site haritasındaki her sayfayı gezen tek e2e testi uzun hizmet / eser adlarını da kapsıyor. Belge: 09-seo §2, 14-test. **Sisteme taşı.**
- **Yatay kaydırmalı liste ve klavye** → Bağlam: yorum kartları. Ne oldu: axe `scrollable-region-focusable` kaydırılan öğenin odaklanabilir olmasını ister, `jsx-a11y/no-noninteractive-tabindex` ise `<ul tabIndex={0}>`'ı reddeder. Çözüm: `aria-label`'lı listeye `tabIndex={0}` + gerekçeli tek satırlık eslint istisnası (JSX özniteliğinin üstünde `//` yorumu; `{/* */}` yorumu sonraki satırı kapsamaz). Belge: 08-erisilebilirlik (karusel / yatay liste). **Sisteme taşı.**
- **Next 16 deneysel `partialPrefetching` + etiket güncellemesi = yarım gezinti yanıtı** → Ne oldu: galeri testi tam pakette ara sıra genel hata sayfasına düşüyordu (CI'da "flaky"). İz: gezinti yanıtında `x-nextjs-postponed: 1`, gövdede `Next.Metadata` / `MetadataOutlet` parçalarına başvuru var ama tanımları yok → React #412. Tetikleyici paralel testin `updateTag("gallery")`'si; panelde gizle / yayımla + "Sonraki eser" ile ilk denemede yeniden üretildi. `partialPrefetching: false` ile çözüldü (K-42). Yöntem: yanıt gövdesini `page.on("response")` ile yakalayıp tanımlı / başvurulan Flight satırlarını karşılaştırmak. Önerilen: iskelette `partialPrefetching` varsayılan kapalı; açılacaksa "etiket güncelle → istemci gezintisi" e2e'si şart. Belge: `iskelet/next.config.ts`, 12-performans. **Sisteme taşı.**
- **Yerel e2e'de paralel yük** → Ne oldu: 12 çekirdekte varsayılan 6 işçiyle panel eylemleri 5 sn içinde yenilenmedi, testler rastgele düştü; CI ile aynı `--workers=2` kullanılmalı. Ayrıca tam pakette bir kez SSS'ye eklenen soru `/sss`'de hemen görünmedi (aynı anda başka işçinin sayfayı yeniden üretmesiyle önbellek yarışı; tek başına 76 / 76 geçti; gerçek kullanımda tek yönetici). Önerilen: yerelde `workers` CI ile aynı olsun. Belge: 14-test §7. **Sisteme taşı.**

- **Efor bütçesi kapsamı belirsiz** → Bağlam: S2 planı. Ne oldu: çekirdek [Z] maddeleri tek başına ~43 puan; S1 (≤ 10) ve S2 (≤ 30) bütçeleri çekirdeği kapsayamıyor. Önerilen kural: "Efor bütçesi çekirdek ve iskeletle gelen maddeleri kapsamaz" cümlesi açıkça yazılsın. Belge: `standartlar/00-karar-mantigi.md` §3.3 / §7.4. **Sisteme taşı.**
- **Varsayım öneki çakışması** → Bağlam: plan şablonu §4. Ne oldu: varsayımlar `V-01` ile numaralanıyor, katalog ziyaretçi özellikleri de `V-` (V-30). Önerilen kural: varsayımlar `VR-` öneki alsın, 18-dokumantasyon §3 tablosuna eklensin. Belge: `sablonlar/proje-plani.md`, `standartlar/18-dokumantasyon.md`. **Sisteme taşı.**
- **Brifte açık istenen özellik ve P0 tanımı** → Bağlam: galeri / öncesi-sonrası. Ne oldu: P0 tanımı ([Z] + Y=1 + ana dönüşüm) müşterinin açıkça istediği ama dönüşüm akışı olmayan özelliği P1'e itiyor; bütçe kuralı da en düşük oranlı P1'i (galeri) P2'ye indiriyordu. Önerilen kural: "Brifte açıkça istenen ve sektör karar anının ön koşulu olan özellik P0 sayılabilir; K- kararıyla gerekçelendirilir." Belge: `standartlar/00-karar-mantigi.md` §7.4. **Sisteme taşı.**
- **API'siz WhatsApp köprüsü, "Bu tasarımı istiyorum", yenileme hatırlatıcısı** → katalogda yok; randevu sektörlerinin (güzellik, sağlık) hepsinde işe yarar. Önerilen: `02-ziyaretci` ve `X-GZL` modülüne eklensin. **Sisteme taşı.**
- **create-next-app kilit dosyası bekleme süresine takılıyor** → Ne oldu: create-next-app kilit dosyasını `pnpm-workspace.yaml` kopyalanmadan önce yazıyor; 3 günden yeni 3 alt bağımlılık `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` verdi. Önerilen: iskelet README adım 3'ten sonra `rm pnpm-lock.yaml && pnpm install`. Belge: `iskelet/README.md` §2. **Sisteme taşı.**
- **pnpm 12'de ayar adı değişti** → `ignoredBuiltDependencies` yok sayılıyor ve kurulum `ERR_PNPM_IGNORED_BUILDS` ile duruyor; yeni ad `allowBuilds: { paket: false }`. Belge: `iskelet/pnpm-workspace.yaml`, `standartlar/15-git-ve-ci.md` §6. **Sisteme taşı.**
- **`typecheck` CI'da `.next/types` olmadan kırılır** → `LayoutProps` / `PageProps` rota tipleri `next typegen` ile üretilir; temiz checkout'ta yok, yerelde de eskiyebiliyor. Önerilen: `"typecheck": "next typegen && tsc --noEmit"`. Belge: iskelet README §2 adım 5. **Sisteme taşı.**
- **`sablonlar/readme.md` proje README şablonu değil** → Dosya şablonlar klasörünün dizini; SKILL.md `kur` modu onu README.md'ye kopyalamayı söylüyor. Önerilen: dizini `sablonlar/README.md` yap, ayrı bir proje README şablonu ekle. **Sisteme taşı.**
- **`sr-only` içeriğe geç bağlantısı dokunma hedefi testini düşürüyor ve odakta küçük kalıyor** → Tailwind `not-sr-only` dolguyu sıfırladığı için odaktaki bağlantı 25,6 px kaldı. Çözüm: ekran dışına kaydırılan, her zaman tam boyutlu bağlantı + "odakta ≥ 44 px" e2e testi; `checks.ts` görsel olarak gizli (≤ 1 px) öğeleri atlar. Belge: `iskelet/tests/e2e/responsive.spec.ts`, 08-erisilebilirlik. **Sisteme taşı.**
- **CSS `uppercase` + `lang="tr"` İngilizce kelimeyi bozar** → "Nail Art Studios" → "NAİL ART STUDİOS". Önerilen kural: İngilizce marka / kelime CSS ile büyütülecekse öğeye `lang="en"`. Belge: KURALLAR C (Türkçe), 06-arayuz §11. **Sisteme taşı.**
- **Next.js 16.4'te `error.tsx` `retry` alır** (`reset` değil) ve panel nonce CSP'si için sayfanın istek başına render edilmesi gerekir (`instant = false`); iskelette panel sayfası örneği yoktu. Önerilen: iskelete `/panel/giris` + oturum kapısı örneği. Belge: iskelet. **Sisteme taşı.**
- **Çift `role="alert"`** → Next.js rota duyurucusu da `role="alert"` taşıyor; e2e'de `getByRole("alert")` forma daraltılmalı. Belge: 14-test. Not.
- **Docker port çakışması** → Aynı makinede birden çok proje 5432 kullanıyor; `docker-compose.yml`'a `name:` ve proje başına port. Belge: 16-ortamlar §4. Not.
- **Commit kancası üretilmiş dosyada düşüyor** → `auth.ts` ESLint'te yok sayılıyor; commit'e girince "File ignored" uyarısı `--max-warnings=0` ile hata oluyor. Çözüm: `lefthook.yml` ESLint komutuna `--no-warn-ignored`. Belge: `iskelet/lefthook.yml`. **Sisteme taşı.**
- **gitleaks yanlış pozitif** → `.claude/rules/sunucu.md`'deki `05-sunucu-ve-api.md` dosya adı `generic-api-key` kuralını tetikliyor; her projede tekrarlar. Çözüm: dar kapsamlı `.gitleaks.toml` izin listesi (standart dosya adı deseni). Belge: iskelet. **Sisteme taşı.**
- **CI'da lint de rota tiplerine muhtaç** → `static` işinde lint, typecheck'ten önce koşuyor; tipli kurallar `PageProps`'u çözemiyor. Çözüm: `"lint": "next typegen && eslint . --max-warnings=0"`. Belge: iskelet README §2 adım 5. **Sisteme taşı.**
- **`prepare: lefthook install` Vercel CLI yüklemesinde kurulumu durduruyor** → `.git` yok. Çözüm: `"prepare": "lefthook install || exit 0"`. Ayrıca `pnpm install` "Already up to date" iken `prepare` çalışmıyor; ilk kurulumda `pnpm exec lefthook install` elle. Belge: iskelet. **Sisteme taşı.**
- **Vercel CLI yan etkileri** → `vercel link` `.gitignore`'un sonuna `.env*` ekliyor (`!.env.example` istisnasını eziyor; geri alındı); `integration add neon` projeye istenmeyen ajan talimat dosyaları (`.agents/`, `.claude/skills/`) ekliyor (silindi) ve `--no-env-pull` olmadan `.env.local`'daki yerel `DATABASE_URL`'i değiştirirdi; `vercel curl` Windows'ta "Malformed input" veriyor. Belge: 16-ortamlar §6. **Sisteme taşı.**
- **CLI yüklemesinde sır sızıntısı riski** → `vercel deploy` yerel klasörü yükler; `.vercelignore` olmadan `.env.local` da gidebilir. Çözüm: iskelete `.vercelignore`. **Sisteme taşı.**
- **Satır sonları** → Windows'ta `core.autocrlf` açıkken bash kancaları CR ile bozulabilir; iskelete `.gitattributes` (`* text=auto eol=lf`). **Sisteme taşı.**
- **CI e2e işi testler bittikten sonra 15 dk asılı kaldı** → Playwright `webServer: "pnpm start"`; pnpm 12 betiği Playwright'ın süreç grubu dışında çalıştırıyor, kapanışta `next-server` öldürülemiyor ("Timed out waiting 900s for the teardown"). Çözüm: CI'da `./node_modules/.bin/next start`. Ayrıca gizli depolarda runner 2 vCPU: `workers: 2`, iz yalnızca ilk tekrar denemede, `globalTimeout` (iptal yerine hata + rapor). Belge: `iskelet/playwright.config.ts`. **Sisteme taşı.**
- **shadcn `init` proje token'larının üzerine yazıyor** → `globals.css`'i nötr renklerle değiştiriyor, Geist yazı tipini ekliyor, düğmeler 32 px, odak halkası %50 saydam (krem zeminde < 3:1). Önerilen: iskelete hazır uyarlanmış `button` / `sheet` + token eşlemesi (`--card` → `--surface` …) ya da `init` sonrası kontrol listesi. Belge: 06-arayuz, iskelet. **Sisteme taşı.**
- **Stok görsel tuzağı: rawpixel büyük boyutları filigranlı** → Openverse'ün 1024 px önizlemesi temiz, `image_1300` filigranlı. Unsplash / StockSnap tam boyuta otomatik erişimi engelliyor. Önerilen: 17-icerik §5'e "indirilen görsel tam çözünürlükte filigran için incelenir" maddesi ve Openverse `license=cc0,pdm` yöntemi. **Sisteme taşı.**
- **Next.js 16: `priority` kullanımdan kalktı** → `.claude/rules/mobil-arayuz.md` "LCP görseline `priority`" diyor; doğrusu `loading="eager"` + `fetchPriority="high"` (ya da `preload`). Belge: `sablonlar/claude-rules/mobil-arayuz.md`, 12-performans. **Sisteme taşı.**
- **Görsel dönüştürme kotası için özel yükleyici** → `images.loaderFile` + sabit genişlikli WebP varyantları `next/image` API'sini korurken kotayı sıfırlar; ayrı `<picture>` bileşeni gerekmez. Önerilen: iskelete `image-loader.ts` + üretim betiği. Belge: 12-performans, U-21. **Sisteme taşı.**
- **CSS `uppercase` düzenlenebilir metinde de bozar** → Panelden gelen üst başlıklarda İngilizce kelime olabilir ("Nail artist" → "NAİL ARTİST"); içerik kaynaklı metinde `uppercase` kullanılmaz. Belge: 06-arayuz §11. **Sisteme taşı.**
- **Flex içindeki breadcrumb bağlantısı "satır içi" istisnasından düşer** → `li` flex olunca bağlantı blok sayılır, 44 px testi takılır; bağlantıya mobilde `min-h-11`. Not.
- **Playwright `webServer` komutu işletim sisteminden bağımsız olmalı** → `./node_modules/.bin/next start` Windows `cmd`'de çalışmıyor; `node node_modules/next/dist/bin/next start` her ikisinde de çalışır ve pnpm sarmalayıcısı yok. Belge: `iskelet/playwright.config.ts`. **Sisteme taşı.**
- **CI security işinde pnpm önbelleği** → İş bağımlılık kurmuyor; kilit dosyası değişince önbellek ıskalıyor ve `setup-node`'un son adımı var olmayan pnpm deposu yüzünden düşüyor ("Path(s) specified … do(es) not exist"). Çözüm: bu işte `cache: pnpm` yok. Belge: `iskelet/.github/workflows/ci.yml`. **Sisteme taşı.**
- **Vercel Hobby: CLI yayını commit yazarına göre engellenir** → GitHub squash birleştirmesi commit'i GitHub "noreply" adresiyle yazar; bu adres Vercel hesabına bağlı değilse CLI dağıtımı "Blocked". Geçici çözüm: `git archive HEAD` ile `.git`'siz dışa aktarımdan yayın. Kalıcı: Vercel hesabına GitHub giriş bağlantısı + Git entegrasyonu (Faz 3'te kurulmalı). Belge: 16-ortamlar §6, iskelet README adım 10. **Sisteme taşı.**
- **Entegrasyon testi altyapısı iskelette yok** → S2 her eylem için yetki testi istiyor ama hazır düzen yoktu. Bu projede: Vitest `projects` (unit / integration), `.env.test` (NODE_ENV=test, `.env.local` yüklenmez), `globalSetup` ile migration ve `*_test` ad denetimi, `vi.mock` ile oturum / IP / `next/cache`. Belge: iskelet, 14-test. **Sisteme taşı.**
- **`getByLabel` alt dize eşleşmesi** → "Soru" etiketi "Sık sorulan **soru**lar" bölümüyle eşleşti (gezinme bitmeden). Kısa etiketlerde `{ exact: true }` ve tıklamadan sonra URL beklemesi. Belge: 14-test. Not.
- **Etiketli onay kutusu ve 44 px testi** → Kutu 20 px, etiketi 44 px; WCAG 2.5.8 etiketi hedef sayar. `checks.ts` etiket içindeki onay kutusunu etiketin boyutuyla ölçer. Belge: `iskelet/tests/e2e/responsive.spec.ts`. **Sisteme taşı.**
- **Görünmeyen `span` ile erişilebilir ad** → "Gizle" + `sr-only` ": soru" adı tutarsız hesaplandı; liste eylemlerinde görünen sözcükle başlayan `aria-label`. Belge: 08-erisilebilirlik. Not.
- **Stok görsel: Pexels otomasyonu** → Unsplash başsız tarayıcıya 403 veriyor; Pexels yalnızca görünür (headed) tarayıcıda açılıyor, CDN adresi (`images.pexels.com/photos/<no>/pexels-photo-<no>.jpeg?w=2000`) curl ile iniyor. Fotoğrafçı adı sayfa başlığından değil `ImageObject` JSON-LD `creator.name`'den okunmalı. Belge: 17-icerik §5. **Sisteme taşı.**
- **Pastel tema ve kontrast** → Pastel ana renk düğme zemini olarak iyi, metin rengi olarak AA'yı geçmiyor. Çözüm: ayrı vurgu metni token'ı (`--brand`) ve `text-primary` yerine `text-brand`. Önerilen: iskelet token'larında "zemin ana rengi" ile "metin vurgu rengi" baştan ayrı. Belge: 06-arayuz §3. **Sisteme taşı.**
- **Kullanıcı "Pinterest'ten al" diyebilir** → Lisanssız ve başkasının işi; sanatçı sitesinde en büyük risk başkasının tasarımını onun işi gibi göstermek. Önerilen: 17-icerik §5'e açık yasak + müşteriye anlatılacak kısa gerekçe. **Sisteme taşı.**
- **Cache Components: dinamik segmentte `notFound()`** → Sayfa akışa başladıktan sonra `notFound()` 404 değil 200 + `noindex` döner (Next.js belgesi). `params` Suspense dışında okunursa geliştirmede "instant shell" uyarısı; tüm sayfa parametreye bağlıysa `export const instant = false`. E2E'de durum kodu yerine "bulunamadı" başlığı ve `noindex` denetlenir. Belge: 14-test, 09-seo. **Sisteme taşı.**
- **İstemci filtresi için History API** → `router.replace` statik sayfada her filtrede sunucuya RSC isteği atıyor, geliştirmede yük altında testleri geciktiriyordu; `window.history.replaceState` `useSearchParams` ile senkron ve gidiş-dönüş yok. Belge: 06-arayuz (filtreler). **Sisteme taşı.**
- **Mobil eylem çubuğu kenarlığı** → Çubuğun 1 px üst kenarlığı ayrılan boşluğa katılmamıştı; sayfa yüksekliği değişince alt bilginin 1 px'i altta kalıyordu. Ayrılan boşluk `--action-bar-h + 1px`. Belge: iskelet `site-shell`. Not.
- **Turbopack geliştirme CSS önbelleği** → `@theme`'e yeni renk eklenince sınıflar üretilmedi; `.next/dev` silinip sunucu yeniden başlatılınca düzeldi. Not.
- **İskeletteki `SpamGuard` Cache Components ile bozuk** → `useState(() => Date.now())` statik kabukta derleme zamanında donuyor (Next.js "unstable value `Date.now()` in a Client Component" hatası) ve "çok hızlı gönderim" denetimi hiç tetiklenmiyor. Çözüm: zaman `useEffect` ile gizli alana yazılır; boşsa sunucu süre denetimini atlar. Belge: `iskelet/src/components/common/spam-guard.tsx`. **Sisteme taşı.**
- **MapLibre 6 + Turbopack: worker yüklenmiyor** → Worker adresi `import.meta.url`'den türetiliyor; paketlenince çözülmüyor. Çözüm: worker'ı `public/vendor/`'a sürümlü adla kopyalayan betik + `setWorkerUrl` (K-31). Belge: 01-teknoloji-yigini (harita), iskelet. **Sisteme taşı.**
- **Mobil boyut testi onay kutusu / radyo düğmesini yazı alanı sayıyordu** → iOS yakınlaştırması yalnızca yazı alanlarında; `findSmallInputs` checkbox ve radio'yu artık saymaz. Belge: `iskelet/tests/e2e/checks.ts`. **Sisteme taşı.**
- **Vercel'de gizli ortam değişkenleri boş iner** → `vercel env pull` "sensitive" değişkenleri boş yazıyor; `env.ts` doğrulaması seed'i durduruyor. Canlı seed için yalnızca `DATABASE_URL` isteyen bir yol gerekir. Belge: 16-ortamlar §6. **Sisteme taşı.**
- **Müsaitlik motorunu seed'de kullanmak** → Örnek randevu saatlerini motorun kendisi seçince 66 kayıt dışlama kısıtına hiç takılmadan yüklendi; motor ile veritabanı kuralının uyumu seed'de de sınanmış oldu. Önerilen: randevu sektörlerinde seed'in saatleri motordan üretmesi. Belge: 04-veri §11. **Sisteme taşı.**
- **Drizzle özel migration** → `drizzle-kit generate --custom --name …` boş dosya üretir; `EXCLUDE` kısıtı oraya yazılır, şema anlık görüntüsü bilmediği için sonraki üretimler ona dokunmaz. Belge: 04-veri §9. Not.
- **Next.js 16 önceki sayfayı gizli tutar** → Yönlendirmeden sonra eski sayfa (Activity) DOM'da gizli kalıyor; `getByText` iki öğe bulup katı mod hatası veriyor. E2E'de metin aramalarına `.filter({ visible: true })` ya da rol tabanlı arama. Belge: 14-test. **Sisteme taşı.**
- **"use server" dosyasındaki her dışa açık fonksiyon bir uç noktadır** → Yardımcı okuma fonksiyonu (`suggestSlots`) dışa açılsaydı sarmalayıcısız, hız sınırsız bir genel eylem olurdu; dışa açılmadı. Belge: 05-sunucu-ve-api §3. **Sisteme taşı.**
- **Turbopack geliştirmede yeni yapılandırma anahtarını görmeyebilir** → `config/limits.ts`'e eklenen anahtar çalışma anında `undefined` geldi; sunucu yeniden başlatılınca düzeldi. Not.
- **Kapalı günü saydamlıkla soluklaştırmak kontrastı düşürür** → `opacity-60` axe'de 21 kontrast hatası verdi; kesikli çerçeve + üstü çizili yazı ile ayırt edildi. Belge: 08-erisilebilirlik. Not.
- **Paralel e2e işçisinde `afterAll` başka testin verisini silebilir** → Aynı `describe` iki işçide çalışınca her işçi kendi `afterAll`'ını çalıştırıyor; ad tabanlı temizlik diğer işçinin az önce oluşturduğu kaydı sildi. Çözüm: yazan testleri `test.describe.configure({ mode: "serial" })` ya da test başına benzersiz ad. Belge: 14-test. **Sisteme taşı.**
- **Node betiğiyle dosya düzenlerken `\\n` kaçışı** → Şablon dizesi içindeki `\\n` gerçek satır sonuna dönüşüp TypeScript'i bozdu (iki kez). Çok satırlı kod değişikliğinde Edit aracı ya da ayrı betik dosyası. Not.
- **`vercel blob create-store` `.env.local`'ı değiştirir** → Komut geliştirme ortam değişkenlerini çekip `.env.local`'a yazdı: yerel `DATABASE_URL` ve `DATABASE_URL_UNPOOLED` canlı Neon'a döndü (drizzle önce UNPOOLED'ı okuyor: `db:migrate` canlıya giderdi), `.gitignore`'a `.env*` eklendi. Fark edilip hemen geri alındı. Önerilen: Vercel CLI'nın env yazan her komutundan önce `.env.local` yedeği ve sonra fark denetimi. Belge: 16-ortamlar §6. **Sisteme taşı.**
- **Vercel'de sunucu eylemiyle dosya yükleme** → İstek gövdesi ~4,5 MB ile sınırlı, Next varsayılanı 1 MB. Tarayıcıda küçültme + `serverActions.bodySizeLimit` + sunucuda yeniden kodlama. Belge: 11-guvenlik (yükleme), 12-performans. **Sisteme taşı.**
- **pnpm audit: yaması olmayan dolaylı açık** → `braces` (eslint-config-next zinciri, yalnızca geliştirme). Standart muafiyete izin veriyor ama biçim tanımlı değil; `pnpm-workspace.yaml` → `auditConfig.ignoreGhsas` + gerekçe + gözden geçirme tarihi örneği eklenmeli. Belge: 15-git-ve-ci §6. **Sisteme taşı.**
- **Dışlama kısıtında eşzamanlı yazma kilitlenme olarak da bitebilir** → `23P01` yanında `40P01` yakalanıp işlem yeniden denenmeli; yalnızca `23P01` beklemek ara sıra genel hata gösterir. Belge: 04-veri. **Sisteme taşı.**
- **Test, tohumun ürettiği kimlik numarasını sabit beklememeli** → Yerelde eski, CI'da boş veritabanı vardı; numaralar farklı çıktı. Değer sayfadan okunur. Belge: 14-test. **Sisteme taşı.**
- **axe, giriş hareketi ve sonradan gelen çubuk bitmeden ölçmemeli** → `settled(page)`: betikler başladı, sonlu animasyonlar bitti. Belge: 14-test, 21-hareket. **Sisteme taşı.**
- **CI artefaktında gizli klasör** → `upload-artifact` nokta ile başlayan yolu sessizce atlar; `.lighthouseci` raporu hiç yüklenmemişti. `include-hidden-files: true` gerekir. Belge: 15-git-ve-ci. **Sisteme taşı.**
- **Ekran görüntüsü çekimi az hareketle yapılırken** → "animasyonlar kapalı" bildirimi her kareyi örter; çekimden önce tercih (`hareket=kapali`) yazılır. Belge: 19-portfolyo. **Sisteme taşı.**
