# Proje Planı — Nail Art Studios · Bahadır Karasu

| Alan | Bilgi |
|---|---|
| Belge sürümü | v0.20 |
| Tarih | 2027-01-01 |
| Durum | Onaylandı · Geliştiriliyor |
| Kapsam seviyesi | S2 Kurumsal+ ([§2](#2-kapsam-seviyesi)) |
| Hesap modeli | B: misafir işlem ([§8](#8-hesap-ve-yetki-modeli)) |
| Teknoloji varyantı | V1 ([§10](#10-teknoloji-ve-mimari-kararlar)) |
| Ortam | Demo (kişiye özel; gerçek ad, Instagram ve telefon, geri kalanı kurgusal) |
| Yayın | Vercel Git entegrasyonu: PR → önizleme (Vercel girişiyle korumalı), `main` → üretim (demo, `noindex`) · Resmî demo yayın listesi: Faz 6 |
| Kaynak kod | [github.com/htalhakeskin-lgtm/nail-art-studio](https://github.com/htalhakeskin-lgtm/nail-art-studio) (gizli) |
| Sistem sürümü | web-proje 1.0.0 ile kuruldu; standartlar 2026-12-30'da yenilendi (K-48) |

> **Güncel durum:** İkinci tur (D-13…D-16): "Kobalt Atölye" yeniden tasarımı ve kapsam genişletme (K-45…K-54) tamamlandı. Ayrıntı `docs/ilerleme.md`.

---

## İçindekiler
1. Proje özeti ve hedefler · 2. Kapsam seviyesi · 3. Hedef kitle ve roller · 4. Araştırma özeti ve varsayımlar · 5. Özellik listesi · 6. Site haritası ve ekranlar · 7. Kullanıcı akışları · 8. Hesap ve yetki modeli · 9. Veri modeli ve iş kuralları · 10. Teknoloji ve mimari kararlar · 11. Tasarım yönü · 12. Yönetim paneli · 13. CRM ve süreç yapısı · 14. Yasal ve içerik gereklilikleri · 15. SEO planı · 16. Güvenlik, performans, erişilebilirlik hedefleri · 17. Entegrasyonlar · 18. Test planı ve kalite kapıları · 19. Demo verisi ve canlıya geçiş · 20. Yayın ve operasyon · 21. Portfolyo planı · 22. Kapsam dışı, riskler, açık sorular · 23. İlerleme ve karar günlüğü

---

## 1. Proje özeti ve hedefler

**Tek cümle:** Kadıköy'de Bahadır Karasu'nun işlettiği nail art stüdyosu için, işleri bir sanat galerisi gibi sergileyen ve ziyaretçiyi gördüğü tasarımdan birkaç dokunuşta gerçek müsaitliğe göre randevuya ve WhatsApp'a taşıyan, mobil öncelikli site + yönetim paneli.

**Vizyon:** Ziyaretçi Instagram'dan gelir, galeride beğendiği işi açar, öncesi / sonrasını görür, "Bu tasarımı istiyorum" der, boş saati seçip randevusunu alır ve WhatsApp'tan teyit eder. Bahadır Karasu telefonundan günün ajandasını görür, randevuyu onaylar, tek dokunuşla şablonlu WhatsApp mesajı gönderir, galeriye yeni iş ekler.

| Hedef | Ölçüt | Hedef değer |
|---|---|---|
| Randevu üretmek | Online randevu + WhatsApp + telefon tıklaması / ay | Demo'da ölçüm altyapısı; canlıda ilk ay baz alınır |
| Galeriden dönüşüm | "Bu tasarımı istiyorum" → tamamlanan randevu oranı | Olay olarak ölçülür (G-18) |
| Görünürlük | "kadıköy kalıcı oje", "moda nail art" kümeleri | Canlıya geçişte; demo `noindex` |
| Kalite | Lighthouse mobil | Performans ≥ 90, Erişilebilirlik ≥ 95, En iyi uygulamalar ≥ 95, SEO = 100 (`noindex` dışında) |

## 2. Kapsam seviyesi

| Kilit sinyal | Var mı | Kanıt |
|---|---|---|
| Online ödeme / sepet | Hayır | Fiyat bile gösterilmiyor; kapora yok |
| Zorunlu hesapla kişisel veri işleyen uygulama | Hayır | Model B |
| Çok kiracılı yapı | Hayır | Tek işletme |
| Filtreli katalog ≥ 20 kayıt | Hayır | Galeri 18–24 öğe filtreli ama ilan / ürün kataloğu değil; sayfalama ve filtre SEO paketi gerekmiyor |
| Çok kaynaklı müsaitlik | **Hayır** | Tek uzman (VR-02). İkinci uzman eklenirse S3'e çıkar |
| CRM / birden fazla personel rolü | Hayır | Tek yönetici |
| ≥ 3 etkileşimli araç | Hayır | Öncesi / sonrası kaydırıcısı tek araç |
| > 5 sayfa, form, tek kaynaklı randevu, içerik yönetimi | **Evet** | 13 herkese açık sayfa, randevu, panel |

**Seviye:** S2 · **Gerekçe:** En yüksek eşleşen sinyal "tek kaynaklı randevu + içerik yönetimi". Düzeltici yok. · **Zaman kutusu:** 1–3 odaklı gün (P0) · **Efor bütçesi:** 30 puan (çekirdek [Z] ve iskeletle gelenler hariç, K-09).

**Bütçe durumu:** P0 = 29 puan (bütçe içinde). P1 = 15 puan → toplam 44 puan, bütçenin ~1,5 katı (≈ 4–5 odaklı gün). P1'in eklenmesi **onaya bağlıdır** (K-10). Onay verilmezse P1 satırları P2'ye iner, P0 site eksiksiz çalışır.

## 3. Hedef kitle ve kullanıcı rolleri

| Rol | Kim | Ne yapar | Başlıca cihaz |
|---|---|---|---|
| Ziyaretçi | Kadıköy / Moda çevresinde yaşayan ya da çalışan, ağırlıkla 20–40 yaş kadınlar; çoğu Instagram'dan gelir | Galeriye bakar, hizmet okur, randevu alır, WhatsApp'tan yazar | Telefon |
| Randevulu müşteri | Randevu almış ziyaretçi (hesapsız) | Randevusunu yönetim bağlantısıyla erteler / iptal eder, takvimine ekler, yenileme hatırlatıcısı kurar | Telefon |
| Yönetici | Bahadır Karasu (işletmeci, tek uzman) | Randevu onayı, elle randevu, müsaitlik, galeri, hizmetler, içerik, talepler | Telefon (günlük) + bilgisayar (haftalık) |

## 4. Araştırma özeti ve varsayımlar

Ayrıntı: [arastirma.md](arastirma.md)

**Öne çıkan bulgular:**
- İncelenen İstanbul nail stüdyolarının hiçbiri gerçek müsaitlik gösteren online randevu, öncesi / sonrası karşılaştırma ve somut hijyen sürecini birlikte sunmuyor. Randevu çoğunlukla telefon, talep formu ya da DM ile alınıyor.
- Rakip sitelerde güven kaybı somut: şablondan kalma içerik (Limon), tutarsız adres (Cansu Cihaner) ve fiyat (Maya), süresi dolmuş SSL sertifikası (Derya Güldaş).
- Ziyaretçi kararı görsel veriyor: "işleri nasıl" sorusu fiyat ve saatten önce geliyor. Galeri bu yüzden P0 (K-08).
- Hijyen kaygısı yüksek (akrilat alerjisi, paylaşılan alet haberleri). Adım adım sterilizasyon anlatımı fark yaratıyor.
- Yasal: müşteri el fotoğrafının yayımı açık rıza ister; alerji bilgisi özel nitelikli veridir ve formda istenmez; randevu bildirimleri işlem iletisidir (İYS gerekmez, pazarlama yok); çerezsiz yapıyla tercih merkezi gerekmez.

**Varsayımlar:**

| No | Varsayım | Neden | Değişirse etkisi |
|---|---|---|---|
| VR-01 | Marka adı **"Nail Art Studios"** (brifteki "Nair" yazım hatası sayıldı) | Instagram adı `…nails`, klasör adı `nail-art-studio`; "Nair" ayrıca bilinen bir tüy dökücü krem markası | Yalnızca `site_settings` ve logo metni |
| VR-02 | Tek uzman: Bahadır Karasu | Kişisel marka ("bahadirkarasunails") | Çok uzman → personel seçimli randevu, S3'e çıkış (zincir K1'den yeniden) |
| VR-03 | Adres kurgusal: "Caferağa Mah. Moda Cad. No: 00, Kadıköy / İstanbul"; harita işaretçisi Moda genel bölgesinde | Gerçek adres verilmedi; standart 17 §3 | `site_settings` |
| VR-04 | Telefon ve WhatsApp: 0542 311 58 88 (`+905423115888`), kullanıcının kendi hattı, gerçek | Kullanıcının açık talebi; IC-01'e uygun (K-04) | `site_settings` |
| VR-05 | E-posta: `merhaba@nail-art-studios.example.com` | Gerçek e-posta verilmedi; RFC 2606 | `site_settings` |
| VR-06 | Çalışma saatleri örnek: Salı–Cumartesi 10:00–20:00, Pazar 11:00–18:00, Pazartesi kapalı | Verilmedi | Panelden değişir (P-12) |
| VR-07 | 16 hizmet ve süreleri örnek; fiyat hiçbir yerde gösterilmez | Brif: "bilgi için iletişime geçin" | Panelde fiyat gösterim anahtarı (P-08) |
| VR-08 | Görseller lisanslı stok (Unsplash / Pexels) ve "temsilî" işaretli; öncesi / sonrası çiftleri temsilî | Instagram'dan görsel kopyalamak lisans ve KVKK açısından mümkün değil | İzinli gerçek fotoğraflar panelden yüklenir (Q-02) |
| VR-09 | Yorumlar "örnek yorum" etiketli; Bahadır Karasu biyografisi "örnek metin" işaretli | Gerçek veri yok; gerçek kişi adıyla uydurma bilgi gerçekmiş gibi sunulmaz | Panelden metin değişir |
| VR-10 | Online randevu "onay beklemeli" başlar | Tek uzman, tasarım süresi değişebilir; sektör demo senaryosu | P-07 ile anında onaya çevrilir |
| VR-11 | Ödeme ve kapora yok; hediye kartı yalnızca talep olarak (REQ-029) | Brif; işletme ticari amaç gütmüyor | Ödeme paketi → S4 |
| VR-12 | Dil yalnızca Türkçe | Brif | i18n paketi (P2) |

## 5. Özellik listesi

**Zorunlu paketler (K4):** Çekirdek (Z-01…Z-35) · Kişisel veri formu paketi (aydınlatma bağlantısı, onay kaydı, spam koruması, talep kutusu, işletmeye bildirim → demo kutusu) · **Randevu paketi** (müsaitlik hesabı, veritabanı dışlama kısıtı, `.ics`, iptal / erteleme bağlantısı, hatırlatma → demo kutusu) · Dosya yükleme paketi (galeri: ilk bayt + boyut denetimi, yeniden kodlama, EXIF silme) · Yerel işletme paketi (`NailSalon` JSON-LD, NAP, harita / yol tarifi) · Demo paketi · Parola politikası (yönetici hesabı; iskeletle gelir). Pazarlama, çerez tercih merkezi, ödeme, çok dil, çok personel paketleri tetiklenmedi.

| Kod | Özellik | Etiket | D | İ | B | Y | G | Puan | Efor | Öncelik | Dilim | REQ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V-30 | Online randevu: tek uzman; hizmet süresi × çalışma saati × izin / tatil × tampon; adımlı misafir akışı | S | 1 | 1 | 1 | 0 | 1 | 4 | L (6) | P0 | D-04, D-05 | REQ-001 |
| Paket | Randevu paketi: dışlama kısıtı, yönetim bağlantısı (iptal / erteleme), `.ics` + Google Takvim (E-08, E-09), işletmeye bildirim + müşteriye onay (demo kutusu) | Paket | — | — | — | 1 | — | — | M (3) | P0 | D-04, D-06 | REQ-002 |
| A-16 | Panel randevu: "Bugün" ekranı (3 KPI), ajanda, durum geçişleri, elle randevu, izin / tatil blokları | S | 1 | 1 | 1 | 0 | 1 | 4 | M + S (4) | P0 | D-04, D-07 | REQ-003 |
| X-GZL-01, V-13 | Hizmet menüsü + hizmet detay (kime uygun, süre, dayanım, bakım, SSS) + panel CRUD; fiyat gösterim anahtarı | X / Ö | 1 | 1 | 1 | 0 | 1 | 4 | M + S (4) | P0 | D-03 | REQ-004 |
| E-01, V-28, PRJ-01 | WhatsApp entegrasyonu (API'siz): bağlamlı mesaj (hizmet, tasarım, randevu), onay ekranında "WhatsApp'tan ilet", panelde şablonlu müşteri mesajları | Ö / yeni | 1 | 1 | 0 | 0 | 1 | 3 | M (3) | P0 | D-02, D-05, D-07 | REQ-005 |
| V-11 | Galeri: stil / renk / uzunluk filtresi (URL'ye bağlı, K-29), "eser etiketi" kartı, eser sayfası (önceki / sonraki, benzer işler) | Ö | 1 | 1 | 1 | 0 | 1 | 4 | M (3) | P0 | D-08 | REQ-006 |
| V-07 | Öncesi / sonrası kaydırıcısı (dokunma + klavye) | S | 1 | 1 | 0 | 0 | 1 | 3 | S (1) | P0 | D-09 (K-30) | REQ-007 |
| A-13, U-13, E-17, U-21 | Galeri yönetimi: güvenli yükleme, varyant üretimi (AVIF / WebP), öncesi / sonrası eşleştirme, müşteri izni işareti, sıralama, Instagram gönderi bağlantısı | Ö / Paket | 1 | 1 | 0 | 1 | 1 | 4 | M (3) | P0 | D-09 | REQ-008 |
| U-02 | Randevu ve iptal koşulları sayfası | Ö | 1 | 0 | 0 | 1 | 1 | 3 | S (1) | P0 | D-01 | REQ-009 |
| G-10 | Yerel SEO paketi: `NailSalon` JSON-LD, NAP, yol tarifi bağlantıları | Paket | — | — | — | 1 | — | — | S (1) | P0 | D-02 | REQ-010 |
| PRJ-02 | "Bu tasarımı istiyorum": galeri öğesinden randevuya referans tasarım; panelde randevu kartında görünür | yeni | 1 | 1 | 0 | 0 | 1 | 3 | S (1) | P1 | D-08 | REQ-011 |
| PRJ-03 | Yenileme (dolgu) hatırlatıcısı: hizmetin yenileme aralığına göre `.ics` + "aynı hizmetten tekrar randevu" | yeni | 1 | 1 | 0 | 0 | 1 | 3 | S (1) | P1 | D-06 | REQ-012 |
| V-15, V-04 | Hijyen ve güven kartı: sterilizasyon adımları, tek kullanımlık malzeme, hijyen eğitimi belgesi (örnek no) | S / Ö | 1 | 1 | 0 | 0 | 1 | 3 | S (1) | P1 | D-10 | REQ-013 |
| V-01 | Yorumlar: panelden yönetilen, "örnek yorum" etiketli, şemasız | Ö | 1 | 1 | 1 | 0 | 1 | 4 | S (1) | P1 | D-10 | REQ-014 |
| V-16 | Süreç adımları (randevu → tasarım konuşması → uygulama → bakım) | Ö | 1 | 0 | 1 | 0 | 1 | 3 | S (1) | P1 | D-10 | REQ-015 |
| V-17 | "Şu an açık · 20:00'a kadar" göstergesi, tatil uyarısı | Ö | 1 | 0 | 0 | 0 | 1 | 2 | S (1) | P1 | D-02 | REQ-016 |
| V-18 | Ulaşım: Kadıköy iskelesi, Marmaray / metro, otopark, giriş tarifi | Ö | 1 | 0 | 1 | 0 | 1 | 3 | S (1) | P1 | D-02 | REQ-017 |
| V-43 | Tercih edilen iletişim kanalı ve saati (randevu + iletişim formu) | Ö | 1 | 1 | 0 | 0 | 1 | 3 | S (1) | P1 | D-05 | REQ-018 |
| A-31 | Onay kayıtları ekranı (görüntüleme, CSV) | Ö | 0 | 0 | 0 | 1 | 1 | 2 | S (1) | P1 | D-11 | REQ-019 |
| G-07 | `Service` şeması (hizmet), `ImageObject` (galeri öğesi), `Person` (işletmeci) | Ö | 0 | 1 | 0 | 0 | 1 | 2 | S (1) | P1 | D-11 | REQ-020 |
| G-17, G-18 | Çerezsiz analitik + dönüşüm olayları (randevu tamamlandı, tasarım seçildi, WhatsApp, ara, yol tarifi) | Ö | 1 | 1 | 0 | 0 | 1 | 3 | S + S (2) | P1 | D-11 | REQ-021 |
| U-18, U-19, U-20, U-22, U-26 | Kalite paketi: panelde nonce'lu CSP, Lighthouse CI, paket boyutu denetimi, bölüm hata sınırları, kaydedilmemiş değişiklik uyarısı | Ö | 0 | 1 | 0 | 0 | 1 | 2 | 3 × S (3) | P1 | D-01, D-12 | REQ-022 |
| PRJ-04 | **Tasarla:** ele dokunarak tasarım (tırnak biçimi, uzunluk, ten tonu, bitiş, tırnak başına renk ve desen); paylaşılabilir bağlantı; WhatsApp'a ve randevuya taşınır | yeni | 1 | 1 | 1 | 0 | 1 | 4 | M (3) | P1 | D-14 | REQ-023 |
| PRJ-05 | **Renk kütüphanesi:** stüdyodaki renkler, aile ve bitiş süzgeci, elde deneme; panelden yönetim | yeni | 1 | 1 | 1 | 0 | 1 | 4 | M (3) | P1 | D-14 | REQ-024 |
| V-34 | "Hangi hizmet bana uygun?" seçicisi | S | 1 | 1 | 0 | 0 | 1 | 3 | S (1) | P1 | D-14 | REQ-025 |
| V-23 | "İlham panom": cihazda saklanan favoriler, WhatsApp'tan paylaşma, tasarımdan doğrudan randevu | S | 1 | 1 | 0 | 0 | 1 | 3 | S (1) | P1 | D-14 | REQ-026 |
| PRJ-06 | **Bekleme listesi:** dolu gün için talep; panelde sırayla arama | yeni | 1 | 1 | 1 | 0 | 1 | 4 | M (3) | P1 | D-15 | REQ-027 |
| V-01 | Doğrulanmış yorum: tamamlanan randevunun gizli bağlantısından; denetimden sonra yayımlanır | Ö | 1 | 1 | 1 | 0 | 1 | 4 | S (1) | P1 | D-15 | REQ-028 |
| PRJ-07 | Hediye kartı ve grup randevusu talebi (ödemesiz; talep kutusuna düşer) | yeni | 1 | 1 | 1 | 0 | 1 | 4 | S (1) | P1 | D-15 | REQ-029 |
| V-38 | Duyuru şeridi: tarih aralıklı, panelden | S | 0 | 1 | 1 | 0 | 1 | 3 | S (1) | P1 | D-15 | REQ-030 |
| V-09 | Rehber: bakım ve seçim yazıları, panelden | S | 1 | 1 | 1 | 0 | 1 | 4 | M (3) | P1 | D-15 | REQ-031 |
| PRJ-08 | Tekrar gelen ziyaretçi: bilgileri bu cihazda hatırlama (isteğe bağlı), paylaş düğmesi | yeni | 1 | 1 | 0 | 0 | 1 | 3 | S (1) | P1 | D-15 | REQ-032 |
| PRJ-09 | Panel: müşteri kartları (randevulardan türetilir) ve istatistik ekranı | yeni | 0 | 1 | 1 | 0 | 1 | 3 | M (3) | P1 | D-16 | REQ-033 |

`PRJ-` kodları katalogda olmayan, bu projede doğan özelliklerdir; Faz 8'de kataloğa önerilir.

**[Ö] maddelerden çıkarılanlar:** V-03 ekip profilleri (tek uzman; "Hakkında" sayfası Bahadır Karasu profilidir, Z-08) · V-05 rakamlarla biz (gerçek kişi adıyla kurgusal rakam yanıltıcı olur) · V-09 blog (puan 1; bilgi niyeti hizmet sayfası + SSS ile karşılanır) · A-06 tam pano ("Bugün" ekranına indirildi, REQ-003) · A-04 çöp kutusu (tek yönetici; silme yerine gizleme ve durum) · A-05 panel yardımı, A-23 bildirim şablonu düzenleyici, A-27 panel içi bildirim, A-28 SEO yönetimi, A-30 yasal metin düzenleme, U-05 zamanlanmış imha, U-25 bakım modu → P2, gerekçeleri §22'de.

**Fark yaratan özellikler (bütçenin ~%20'si ≈ 6 puan):** öncesi / sonrası (V-07, 1), "Bu tasarımı istiyorum" (PRJ-02, 1), yenileme hatırlatıcısı (PRJ-03, 1), hijyen kartı (V-15, 1), WhatsApp randevu köprüsü (PRJ-01, ~2). Hepsi D = 1, B = 0: rakiplerde yok ama ziyaretçinin gerçek bir işini kısaltıyor (DM'de tasarım anlatma, dolgu zamanını unutma, hijyeni sorma, onayı WhatsApp'ta yeniden yazma).

**Efor özeti (ilk tur):** P0 29 puan + P1 15 puan = 44 / bütçe 30. İkinci tur (REQ-023…033) +21 puan; kullanıcının açık isteğiyle (K-47).

İlk tur notu: P1 için bütçe aşımı onayı istenir (K-10).

### 5.1 Gereksinimler

| No | Gereksinim | Kabul kriterleri | Kurallar | Ekran |
|---|---|---|---|---|
| REQ-001 | Ziyaretçi hesap açmadan randevu alır | Hizmet → tarih → saat → ad + telefon (+ isteğe bağlı e-posta, not) → özet → gönder; yalnızca boş saatler listelenir; dolu gün gri ve seçilemez; 360 px'te tek elle tamamlanır; çift tıklama tek kayıt üretir | BR-RND-001…006, 010, 011, 014, 015 | SCR-006, SCR-007 |
| REQ-002 | Randevu çakışmaz, yönetilebilir ve takvime eklenebilir | Aynı saate eşzamanlı iki istekten biri "Bu saat az önce doldu" alır; onay ekranı ve demo kutusundaki mesajda yönetim bağlantısı; `.ics` ve Google Takvim bağlantısı doğru saatte (Europe/Istanbul) | BR-RND-003, 007, 009, 012 | SCR-007, SCR-008 |
| REQ-003 | Yönetici günü ve randevuları telefondan yönetir | "Bugün" ekranında günün randevuları, bekleyen onay sayısı, haftalık doluluk; randevu onay / iptal / geldi / gelmedi; elle randevu (DM / telefon) aynı kurallarla; izin / tatil bloğu eklenince o aralık sitede kapanır | BR-RND-001…003, 008, 011 | SCR-102…104 |
| REQ-004 | Ziyaretçi hizmetleri ve ayrıntılarını görür; yönetici düzenler | Kategoriye göre liste; detayda süre, dayanım, kime uygun, bakım, SSS ve "Bu hizmet için randevu al" + "Fiyat için WhatsApp"; P-08 = `contact` iken hiçbir yerde tutar yok | BR-HZM-001, 002, BR-RND-014 | SCR-002, SCR-003, SCR-105 |
| REQ-005 | WhatsApp her bağlamda önceden doldurulmuş mesajla açılır | Hizmet, galeri öğesi ve randevu onayında mesaj bağlamı içerir (hizmet adı, eser no, randevu kodu ve saati); panelde onay / hatırlatma / erteleme şablonları müşteri numarasıyla açılır; şablonlar site ayarlarından değişir | BR-HZM-001 | SCR-003, 005, 007, 103, 110 |
| REQ-006 | Ziyaretçi işleri galeri gibi gezer | Stil, renk ve uzunluk filtresi URL'de (`/galeri?stil=french&renk=beyaz`, K-29); kartta eser etiketi (no, ad, stil, teknik, uzunluk); her eserin paylaşılabilir sayfası, önceki / sonraki ve benzer işler; ana sayfada seçki ve stile göre giriş kartları | BR-GLR-004 | SCR-004, SCR-005 |
| REQ-007 | Öncesi / sonrası karşılaştırılır | Tutamaç dokunma, fare ve ok tuşlarıyla hareket eder; `role="slider"` + değer metni; görseller aynı oranda | BR-GLR-001 | SCR-001, SCR-005 |
| REQ-008 | Yönetici galeriye güvenle iş ekler | JPEG / PNG / WebP ≤ 10 MB; sahte uzantı reddedilir; EXIF silinir; 3 genişlikte AVIF + WebP; öncesi / sonrası eşleştirme; "müşteri izni alındı" işaretlenmeden yayımlanmaz | BR-GLR-001…004 | SCR-106 |
| REQ-009 | Randevu ve iptal koşulları açık | `/randevu-kosullari` sayfası; randevu formunda bağlantı; P-05 süresi metinde parametreden gelir | BR-RND-007 | SCR-013 |
| REQ-010 | Yerel görünürlük altyapısı | `NailSalon` JSON-LD sayfada görünen NAP ile aynı; yol tarifi (Google / Apple / Yandex) | — | SCR-001, SCR-010 |
| REQ-011 | Galeri tasarımı randevuya taşınır | Öğede "Bu tasarımı istiyorum" → `/randevu?tasarim=…` ilgili hizmet seçili açılır; özet ve panel kartında küçük görsel + eser no | — | SCR-005, 006, 103 |
| REQ-012 | Yenileme hatırlatıcısı | Yenileme aralığı olan hizmette onay ve yönetim ekranında "Yenileme tarihini takvimime ekle" (`.ics`) ve "Aynı hizmetten tekrar randevu al" | BR-RND-013 | SCR-007, SCR-008 |
| REQ-013 | Hijyen süreci anlaşılır | 4–6 adımlı kart; demo değerleri "örnek" işaretli | — | SCR-001, SCR-009 |
| REQ-014 | Örnek yorumlar | Panelden ekle / gizle / sırala; "örnek yorum" etiketi; `Review` şeması yok | — | SCR-001, SCR-107 |
| REQ-015…018 | Süreç adımları, açık / kapalı göstergesi, ulaşım, tercih edilen kanal | Gösterge `Europe/Istanbul` saatine ve izin / tatile göre doğru; ulaşım iletişim sayfasında; kanal alanı panelde görünür | BR-RND-015 | SCR-001, 010, 006 |
| REQ-019…022 | Onay kayıtları ekranı, şemalar, analitik + olaylar, kalite paketi | Kalite kapıları maddeleriyle doğrulanır | — | SCR-111, tümü |
| REQ-023 | Ziyaretçi kendi tasarımını kurar | Biçim, uzunluk, ten tonu, bitiş; tırnak seçip renk ve desen verme; "hepsine uygula", "karıştır", geri al; durum adreste, bağlantı aynı tasarımı açar; klavyeyle tam kullanım; "Bu tasarımla randevu al" ve WhatsApp özeti; panelde randevu detayında çizim görünür | BR-TSR-001 | SCR-018, 006, 103 |
| REQ-024 | Renkler görülür ve denenir | Aile + bitiş süzgeci adreste; seçilen renk el çiziminde ve "Bu renkle tasarla" ile Tasarla'da açılır; panelde ekle / düzenle / gizle / sırala | BR-RNK-001 | SCR-019, 113 |
| REQ-025 | Kararsız ziyaretçi doğru hizmeti bulur | 4 soru, her adım bir ekran; sonuçta 1 ana + 2 alternatif hizmet ve nedeni; geri dönülebilir; JavaScript olmadan da ilerler | — | SCR-020 |
| REQ-026 | İşler ve tasarımlar bir panoda toplanır | Yer imi düğmesi galeride, eserde, renklerde ve Tasarla'da; pano yalnızca bu cihazda; WhatsApp mesajı eser numaralarını taşır; "Panoyu temizle" | BR-PNO-001 | SCR-021 |
| REQ-027 | Dolu gün için sıraya girilir | Randevu akışında dolu günde "Bekleme listesine yazıl"; hizmet, gün, dilim, ad, telefon; panelde açık kayıtlar, WhatsApp ile haber, randevuya çevirme | BR-BKL-001, 002 | SCR-022, 114 |
| REQ-028 | Yalnızca gelen müşteri yorum yazar | Tamamlanan randevunun bağlantısında tek yorum; denetlenmeden görünmez; sitede "Randevuyla doğrulandı"; örnek yorumla karışmaz; `Review` şeması yok | BR-YRM-001 | SCR-008, 107 |
| REQ-029 | Hediye kartı ve grup talebi iletilir | Canlı kart önizlemesi; tutar yok; talep kutusunda türü ve ayrıntısı görünür | BR-TLP-001 | SCR-023, 024, 109 |
| REQ-030 | Duyuru zamanında görünür | Başlangıç ve bitiş günü; aralık dışında yok; kapatma bu oturumda hatırlanır | BR-DYR-001 | SCR-110, tümü |
| REQ-031 | Bakım ve seçim rehberi okunur | Liste + yazı, okuma süresi, ilgili hizmet, `Article` şeması; taslak `notFound` | BR-RHB-001 | SCR-025, 115 |
| REQ-032 | Tekrar gelen ziyaretçi hızlı ilerler | "Bilgilerimi bu cihazda hatırla" işaretlenmeden hiçbir şey saklanmaz; tek dokunuşla silinir | — | SCR-006 |
| REQ-033 | Yönetici müşterisini ve gidişatı görür | Telefonla birleşen müşteri listesi, geçmiş, gelmeme sayısı; son 8 hafta randevu, hizmet dağılımı, durum oranı, yoğun gün; tablo karşılığıyla | BR-MST-001 | SCR-116, 117 |

## 6. Site haritası ve ekran listesi

| No | Ekran | URL | Şablon | Erişim | İndeks | Öncelik |
|---|---|---|---|---|---|---|
| SCR-001 | Ana sayfa | `/` | Vitrin | Herkes | Evet ¹ | P0 |
| SCR-002 | Hizmetler | `/hizmetler` | Liste | Herkes | Evet | P0 |
| SCR-003 | Hizmet detayı | `/hizmetler/[slug]` | Detay | Herkes | Evet | P0 |
| SCR-004 | Galeri | `/galeri` (`?stil=`, `?renk=`, `?uzunluk=`) | Izgara | Herkes | Evet (filtresiz) | P0 |
| SCR-005 | Galeri öğesi | `/galeri/[slug]` | Detay | Herkes | Evet | P0 |
| SCR-006 | Randevu al | `/randevu` (`?hizmet=`, `?tasarim=`) | Adımlı form | Herkes | Evet | P0 |
| SCR-007 | Randevu onayı | `/randevu/onay/[kod]` | Onay | Bağlantıyla | Hayır | P0 |
| SCR-008 | Randevu yönetimi | `/randevu/yonet/[token]` | Detay | İmzalı bağlantı | Hayır | P0 |
| SCR-009 | Hakkında (Bahadır Karasu) | `/hakkinda` | Metin | Herkes | Evet | P0 |
| SCR-010 | İletişim | `/iletisim` | Form + harita | Herkes | Evet | P0 |
| SCR-011 | SSS | `/sss` | Akordeon | Herkes | Evet | P0 |
| SCR-012 | Teşekkürler (iletişim formu) | `/tesekkurler` | Onay | Herkes | Hayır | P0 |
| SCR-013 | Randevu ve iptal koşulları | `/randevu-kosullari` | Metin | Herkes | Evet | P0 |
| SCR-014 | KVKK aydınlatma metni | `/kvkk` | Metin | Herkes | Evet | P0 |
| SCR-015 | Gizlilik politikası | `/gizlilik` | Metin | Herkes | Evet | P0 |
| SCR-016 | Çerez politikası | `/cerez-politikasi` | Metin | Herkes | Evet | P0 |
| SCR-018 | Tasarla | `/tasarla` (`?t=` tasarım kodu) | Araç | Herkes | Evet (kodsuz) | P1 |
| SCR-019 | Renk kütüphanesi | `/renkler` (`?aile=`, `?bitis=`) | Izgara | Herkes | Evet | P1 |
| SCR-020 | Hizmet bul | `/hizmet-bul` | Adımlı soru | Herkes | Evet | P1 |
| SCR-021 | İlham panom | `/ilham-panom` | Izgara | Herkes (cihazda) | Hayır | P1 |
| SCR-022 | Bekleme listesi | `/bekleme-listesi` (`?hizmet=`, `?tarih=`) | Form | Herkes | Hayır | P1 |
| SCR-023 | Hediye kartı | `/hediye-karti` | Form + önizleme | Herkes | Evet | P1 |
| SCR-024 | Grup randevusu | `/grup-randevusu` | Form | Herkes | Evet | P1 |
| SCR-025 | Rehber (liste + yazı) | `/rehber`, `/rehber/[slug]` | Liste + metin | Herkes | Evet | P1 |
| SCR-017 | 404 / 500 | — | Hata | Herkes | Hayır | P0 |
| SCR-101 | Panel giriş | `/panel/giris` | Form | Herkes | Hayır | P0 |
| SCR-102 | Panel — Bugün | `/panel` | Pano | Yönetici | Hayır | P0 |
| SCR-103 | Randevular (ajanda / liste / detay / yeni) | `/panel/randevular`, `/[id]`, `/yeni` | Liste + detay | Yönetici | Hayır | P0 |
| SCR-104 | Müsaitlik (çalışma saatleri, izin / tatil) | `/panel/musaitlik` | Form + liste | Yönetici | Hayır | P0 |
| SCR-105 | Hizmetler | `/panel/hizmetler` | Liste + form | Yönetici | Hayır | P0 |
| SCR-106 | Galeri | `/panel/galeri` | Izgara + form | Yönetici | Hayır | P0 |
| SCR-107 | Yorumlar | `/panel/yorumlar` | Liste + form | Yönetici | Hayır | P1 |
| SCR-108 | İçerik (sayfa metinleri, SSS) | `/panel/icerik` | Form | Yönetici | Hayır | P0 |
| SCR-109 | Talepler | `/panel/talepler` | Liste + detay | Yönetici | Hayır | P0 |
| SCR-110 | Ayarlar (firma, iletişim, randevu parametreleri, WhatsApp şablonları) | `/panel/ayarlar` | Form | Yönetici | Hayır | P0 |
| SCR-111 | Onay kayıtları | `/panel/onaylar` | Liste | Yönetici | Hayır | P1 |
| SCR-112 | Demo kutusu | `/panel/demo-kutusu` | Liste | Yönetici | Hayır | P0 |
| SCR-113 | Renkler | `/panel/renkler` | Liste + form | Yönetici | Hayır | P1 |
| SCR-114 | Bekleme listesi | `/panel/bekleme` | Liste | Yönetici | Hayır | P1 |
| SCR-115 | Rehber | `/panel/rehber` | Liste + form | Yönetici | Hayır | P1 |
| SCR-116 | Müşteriler | `/panel/musteriler`, `/[id]` | Liste + detay | Yönetici | Hayır | P1 |
| SCR-117 | İstatistik | `/panel/istatistik` | Grafik + tablo | Yönetici | Hayır | P1 |

¹ Demo'da tüm site `noindex`; "İndeks" sütunu canlı hedefidir.

**Sabit öğeler:** Yapışkan ince başlık (logo kelime işareti, menü, "Randevu al"); **mobil alt eylem çubuğu: Randevu al · WhatsApp · Ara · Yol tarifi**; alt bilgi (adres, saatler, Instagram, yasal bağlantılar, demo notu); demo şeridi ("Gösterim amaçlı demo: adres, yorumlar ve randevular örnektir"). Çerez bandı yok (K-13).

**Ana sayfa kurgusu (K-45, v0.17):** her bölümün düzeni farklıdır; hareket ayrıntısı §11.

| # | Bölüm | İçerik | Hareket |
|---|---|---|---|
| 1 | Giriş | Tek büyük makro fotoğraf (siyah beyaz girdap), büyük başlık, birincil "Randevu al", ikincil "Galeriyi gez" | Başlık satır satır, görsel perdeyle açılır; LCP beklemez |
| 2 | En yakın boş saatler | Müsaitlik motorundan ilk 3 saat; her biri randevuyu saat seçili açar | Satır dolgusu |
| 3 | Seçki | 5 eser, sergi duvarı gibi farklı boylarda; altında stiller büyük kelimeler olarak → süzülü galeri (K-29) | Sıralı giriş, görselde fırça silmesi |
| 4 | Öncesi / sonrası | Yalnızca yayımlı gerçek çift varsa | Tutamaç bir kez kayar |
| 5 | Hizmetler | Kategoriler satır liste, üzerine gelince kobalt dolgu | `row-fill` |
| 6 | Tırnağın cinsiyeti yok | Koyu oda: herkes için hizmet, ojesiz bakım girişi | Metin satır satır |
| 7 | Nasıl ilerliyoruz | 4 adım, sabitlenen sahne; kaydırdıkça ojelenen tırnak çizimi | `process-scene` |
| 8 | Hijyen | Adımlar + fotoğraf | Sıralı giriş |
| 9 | Bahadır Karasu | Kısa tanıtım, Instagram | Perde |
| 10 | Yorumlar | Yatay elle kaydırma, "örnek" etiketi | — |
| 11 | SSS özeti + konum | 4 soru, harita, "Şu an açık" | Harita tembel |

**Mikro metin (çekirdek):** Randevu düğmesi "Randevu al"; boş gün "Bu gün dolu. En yakın boş gün: {tarih}"; çakışma "Bu saat az önce doldu, size en yakın iki saati gösterdik"; onay "Randevu talebiniz alındı · Kod: NAS-7K2Q · Bahadır onayladığında WhatsApp'tan haber verecek"; iptal süresi geçmişse "Randevunuza 24 saatten az kaldı; değişiklik için WhatsApp'tan yazın".

## 7. Kullanıcı akışları

**UC-01 Galeriden randevu (ana dönüşüm)** · Aktör: Ziyaretçi · Kurallar: BR-RND-001…006, 011
1. Telefondan galeriye girer, "Krom" filtresini seçer.
2. Bir eserin sayfasını açar, öncesi / sonrasını kaydırır.
3. "Bu tasarımı istiyorum"a dokunur; randevu ilgili hizmet ve referans tasarım seçili açılır.
4. Takvimde gün seçer; yalnızca boş saatler görünür; saat seçer.
5. Ad ve telefonu girer (e-posta ve not isteğe bağlı; not alanında sağlık bilgisi uyarısı), özeti görür, gönderir.
6. Onay ekranında kodu, "Onay bekliyor" durumunu, takvim bağlantılarını ve "WhatsApp'tan ilet" düğmesini görür.
- Alternatif: Saat bu arada dolduysa aynı ekranda hata ve en yakın iki boş saat (girilen bilgiler korunur).
- Alternatif: Hizmet `is_bookable = false` ise randevu yerine "WhatsApp'tan danışın" gösterilir.
- Kabul: Kayıt `pending` oluşur, panelde "Bekleyen" sayacı artar, demo kutusunda işletmeye bildirim ve müşteriye "talebiniz alındı" mesajı görünür.

**UC-02 Hizmetten randevu** · Ziyaretçi hizmet detayında "Bu hizmet için randevu al" → UC-01 adım 4.

**UC-03 Randevuyu ertele / iptal et** · Aktör: Randevulu müşteri · Kurallar: BR-RND-007, 009, 012
1. Onay mesajındaki yönetim bağlantısını açar.
2. "Ertele" → yeni saat seçer (aynı kurallar) ya da "İptal et" → neden (isteğe bağlı) → onay.
- Alternatif: Randevuya P-05'ten az kaldıysa düğmeler yerine WhatsApp / ara yönlendirmesi.
- Kabul: Kayıt güncellenir, işlem geçmişine yazılır, demo kutusunda işletmeye bildirim.

**UC-04 Randevu onayı ve WhatsApp teyidi** · Aktör: Yönetici · Kurallar: BR-RND-008
1. "Bugün" ekranında bekleyen randevuyu açar; referans tasarımı görür.
2. "Onayla" → durum `confirmed`; demo kutusunda müşteriye onay e-postası.
3. "WhatsApp ile bildir" → müşterinin numarasına şablonlu onay mesajı açılır.

**UC-05 Elle randevu (DM / telefon)** · Aktör: Yönetici · Kurallar: BR-RND-001…004, 011
1. "Yeni randevu" → hizmet, gün, boş saat, müşteri adı + telefon → kaydet (`confirmed`, kaynak `admin`).
- Kabul: Aynı saat sitede kapanır; çakışma online randevudaki gibi engellenir.

**UC-06 Galeriye öncesi / sonrası ekleme** · Aktör: Yönetici · Kurallar: BR-GLR-001…004
1. "Yeni iş" → "sonra" ve isteğe bağlı "önce" görselini yükler; teknik, renkler, hizmet, Instagram bağlantısı, alt metin girer.
2. "Müşteri izni alındı" kutusunu işaretler → yayımlar.

**UC-07 İletişim formu** · Aktör: Ziyaretçi · Ad + telefon ya da e-posta + mesaj + tercih edilen kanal → teşekkür ekranı; talep panelde, bildirim demo kutusunda.

## 8. Hesap ve yetki modeli

**Model:** B (misafir işlem) · **Gerekçe:** Ziyaretçi randevu işlemi yapıyor, ama sürekli büyüyen kişisel veriyi görmesi gerekmiyor; tekrar gelen müşterinin ihtiyacı yönetim bağlantısı ve "aynı hizmetten tekrar al" ile hesapsız karşılanıyor ([arastirma §7](arastirma.md#7-hesap-modeli-kararı)).

| Konu | Karar |
|---|---|
| Ziyaretçi kimlik doğrulaması | Yok. Randevu başına imzalı, süreli yönetim bağlantısı (BR-RND-009) |
| Yönetici girişi | Better Auth, e-posta + şifre, giriş hız sınırı, sızmış şifre denetimi; tek yönetici |
| Favoriler | Yok (P2: tarayıcıda "ilham panosu") |

| İşlem | Ziyaretçi | Randevulu müşteri (bağlantıyla) | Yönetici |
|---|---|---|---|
| Randevu oluşturma | ✔ | ✔ | ✔ (elle) |
| Kendi randevusunu erteleme / iptal (P-05 öncesi) | — | ✔ | ✔ (her zaman) |
| Randevu onay / geldi / gelmedi | — | — | ✔ |
| Galeri, hizmet, içerik, ayar düzenleme | — | — | ✔ |
| Başka randevuyu görme | — | — (token yalnızca kendi kaydını açar) | ✔ |

## 9. Veri modeli ve iş kuralları

**Modül kısaltmaları:** `RND` randevu · `HZM` hizmet · `GLR` galeri · `TLP` talep.

| Tablo | Amaç | Önemli alanlar |
|---|---|---|
| `site_settings` | Firma bilgisi, iletişim, tema, özellik anahtarları (tek satır; iskelet) | + `whatsapp_e164`, `instagram_handle`, `booking` (jsonb: P-01…P-07, P-09, P-10), `price_display` (P-08), `whatsapp_templates` (jsonb) |
| `staff` | Uzman (tek satır; çok uzmana hazır) | `name`, `slug`, `title`, `bio`, `is_active` |
| ~~`business_hours`~~ | (K-34 ile kaldırıldı) | Haftalık saatler `site_settings.openingHours` içinde tek kaynak |
| `time_off` | İzin, resmî tatil, blok | `staff_id`, `starts_at`, `ends_at` (`timestamptz`), `kind` (`leave` / `holiday` / `block`), `note`; `check (starts_at < ends_at)` |
| `services` | Hizmet menüsü | `slug` (benzersiz, `check`), `name`, `category` (6 sabit), `summary`, `suitable_for`, `body`, `aftercare` (Markdown), `durability_text`, `duration_minutes` (5–600), `refill_interval_days` (boş olabilir), `price_minor` (kuruş, boş olabilir), `price_display_override`, `faqs` (jsonb, en fazla 3), `cover_image_path` (D-09'da `cover_media_id`), `is_bookable`, `is_active`, `sort_order` |
| `appointments` | Randevu | `code` (benzersiz), `staff_id`, `service_id`, `starts_at`, `ends_at`, `blocked_until` (= bitiş + tampon), `status` (`pending` / `confirmed` / `completed` / `no_show` / `cancelled`), `customer_name`, `customer_phone` (E.164), `customer_email`, `note`, `preferred_channel`, `reference_gallery_item_id`, `source` (`online` / `admin`), `utm` (jsonb), `manage_token_hash`, `manage_token_expires_at`, `confirmed_at`, `cancelled_at`, `cancelled_by`, `cancel_reason`; **dışlama kısıtı** `ex_appointments_staff_overlap` (`staff_id`, `tstzrange(starts_at, blocked_until, '[)')`, durum `pending`, `confirmed`, `completed`) |
| `gallery_items` | Galeri eseri | `slug`, `number` (eser no, identity: yeniden kullanılmaz), `title`, `description`, `style` (tek), `colors` (text[], en az bir), `length`, `technique`, `duration_minutes`, `image_path` / `image_width` / `image_height` / `image_alt` (D-09'da `media_id`), `credit_name` / `credit_url` (stok fotoğraf), `service_id` (D-03), `before_media_id` (D-09), `instagram_url`, `is_representative` (temsilî / stok), `consent_obtained_at`, `is_featured`, `is_published`, `sort_order`. Sabit kümeler ve BR-GLR-003 `check` kısıtıyla |
| `media_assets` | Yüklenen görseller | `storage_key`, `variants` (jsonb: genişlik × biçim → adres), `width`, `height`, `bytes`, `mime`, `alt`, `source_note` (lisans / izin) |
| `testimonials` | Örnek yorumlar | `display_name` ("Ayşe K."), `body`, `service_id`, `is_sample`, `is_visible`, `sort_order` |
| `faqs` | SSS | `question`, `answer`, `category`, `sort_order`, `is_visible` |
| `polish_colors` | Renk kütüphanesi (D-14) | `slug`, `name`, `hex`, `family`, `finish`, `is_active`, `sort_order` |
| `waitlist_entries` | Bekleme listesi (D-15) | `service_id`, `date`, `day_part`, `customer_name`, `customer_phone` (E.164), `note`, `status`, `notified_at`; kısmi benzersiz dizin (telefon, hizmet, gün; yalnızca `open`) |
| `guides` | Rehber yazıları (D-15) | `slug`, `title`, `excerpt`, `body` (Markdown), `category`, `cover_design` (tasarım kodu; K-50), `service_id`, `is_published`, `published_at`, `sort_order` |
| ek sütunlar | (D-14, D-15) | `appointments.design` (metin, tasarım kodu) · `leads.details` (jsonb) · `testimonials.appointment_id` (benzersiz) · `site_settings.announcement` (jsonb) |
| `content_blocks` | Sayfa metinleri (hakkında, giriş, hijyen adımları, süreç adımları) | `key` (benzersiz), `value` (jsonb), `updated_at` |
| `leads`, `consent_records`, `demo_outbox`, `action_rate_limits`, `audit_logs` | İskeletten gelen çekirdek tablolar | [04-veri §10](standartlar/04-veri.md#10-her-projede-bulunan-tablolar) |

```mermaid
erDiagram
  staff ||--o{ business_hours : "çalışır"
  staff ||--o{ time_off : "kapalı"
  staff ||--o{ appointments : "yapar"
  services ||--o{ appointments : "için"
  gallery_items |o--o{ appointments : "referans"
  services ||--o{ gallery_items : "örnek"
  media_assets ||--o{ gallery_items : "görsel"
  services ||--o{ testimonials : "hakkında"
```

| No | Kural | Tür | Test |
|---|---|---|---|
| BR-RND-001 | Randevu uzmanın çalışma saatleri içinde başlar; bitiş kapanışı geçmez | Kısıt | `availability.test.ts` |
| BR-RND-002 | İzin, tatil ya da blokla kesişen saat sunulmaz ve kaydedilmez | Kısıt | `availability.test.ts` |
| BR-RND-003 | Aynı uzmanda `[başlangıç, bitiş + tampon)` aralıkları örtüşemez (veritabanı dışlama kısıtı; `23P01` → "Bu saat az önce doldu") | Kısıt | `appointments.int.test.ts` (eşzamanlı iki istek) |
| BR-RND-004 | Saat seçenekleri P-02 adımıyla üretilir; süre = hizmet süresi; tampon = P-01 | Hesaplama | `availability.test.ts` (`it.each`) |
| BR-RND-005 | En erken randevu şimdiden P-03 saat sonra, en geç P-04 gün ileri | Kısıt | `availability.test.ts` |
| BR-RND-006 | Aynı telefonla en fazla P-06 gelecek (`pending` / `confirmed`) randevu | Kısıt | `appointments.int.test.ts` |
| BR-RND-007 | Ziyaretçi erteleme / iptali başlangıçtan P-05 saat öncesine kadar; sonrası WhatsApp / telefon yönlendirmesi | Kısıt | `manage.int.test.ts` |
| BR-RND-008 | Geçişler: `pending` → `confirmed` / `cancelled`; `confirmed` → `completed` / `no_show` / `cancelled`; diğerleri son durum; koşullu güncelleme | Geçiş | `status.test.ts` |
| BR-RND-009 | Yönetim bağlantısı 32 bayt rastgele token; yalnızca karması saklanır; P-09'da geçersizleşir; başka randevuyu açmaz (`notFound`) | Yetki | `manage.int.test.ts` |
| BR-RND-010 | Kod `NAS-` + 4 karakter (karışmayan harf / rakam), benzersiz | Varsayılan | `code.test.ts` |
| BR-RND-011 | Online randevu P-07'ye göre `pending` ya da `confirmed` başlar; panelden elle randevu `confirmed` başlar | Varsayılan | `appointments.int.test.ts` |
| BR-RND-012 | Erteleme BR-RND-001…006'yı yeniden işletir, kodu korur; P-07 = `request` ise onaylı randevu yeniden `pending` olur | Geçiş | `manage.int.test.ts` |
| BR-RND-013 | Yenileme önerisi = randevu tarihi + hizmetin `refill_interval_days`; değer yoksa gösterilmez | Hesaplama | `refill.test.ts` |
| BR-RND-014 | `is_bookable = false` ya da pasif hizmet randevu akışında listelenmez ve kabul edilmez | Kısıt | `appointments.int.test.ts` |
| BR-RND-015 | Saatler `Europe/Istanbul` ile hesaplanır, UTC saklanır; gün sınırı İstanbul saatine göredir | Hesaplama | `availability.test.ts` (gece yarısı, ay sonu) |
| BR-HZM-001 | P-08 = `contact` iken tutar hiçbir yüzeyde (sayfa, JSON-LD, WhatsApp şablonu, demo e-postası) görünmez | Kısıt | `services.test.ts` |
| BR-HZM-002 | Slug benzersiz, Türkçe ASCII (`kalici-oje`) | Kısıt | `slug.test.ts` |
| BR-GLR-001 | Öncesi / sonrası öğesinde iki görsel zorunlu; en-boy oranı farkı ≤ %2, değilse kırpma uyarısı | Kısıt | `gallery.int.test.ts` |
| BR-GLR-002 | Yükleme: JPEG / PNG / WebP, ≤ P-11, ilk bayt denetimi, yeniden kodlama (AVIF + WebP, 480 / 960 / 1600 px), EXIF silinir | Kısıt | `upload.int.test.ts` |
| BR-GLR-003 | `is_representative = false` öğe `consent_obtained_at` dolmadan yayımlanmaz | Kısıt | `gallery.int.test.ts` |
| BR-GLR-004 | Eser no sıralı, silinse de yeniden kullanılmaz | Varsayılan | `gallery.int.test.ts` |
| BR-TLP-001 | İletişim formunda ad + (telefon ya da e-posta) zorunlu; hız sınırı P-10 | Kısıt | `lead.int.test.ts` |
| BR-TSR-001 | Tasarım kodu yalnızca bilinen biçim, uzunluk, ten tonu, bitiş, desen ve `#RRGGBB` renk içerir; geçersiz parça varsayılana düşer, randevuya geçersiz kod yazılmaz | Kısıt | `design.test.ts` |
| BR-RNK-001 | Renk `#RRGGBB`, kısa ad benzersiz (eylem + `check`) | Kısıt | `polish-colors.test.ts` |
| BR-PNO-001 | Pano en fazla 40 kayıt; yalnızca cihazda, sunucuya gitmez | Kısıt | `board.test.ts` |
| BR-BKL-001 | Aynı telefon, hizmet ve gün için tek açık bekleme kaydı; telefon başına en fazla P-16 açık kayıt | Kısıt | `waitlist.test.ts` (entegrasyon) |
| BR-BKL-002 | Bekleme günü bugünden P-04 gün ileriye kadar; durum `open` → `notified` → `closed` | Kısıt | `waitlist.test.ts` |
| BR-YRM-001 | Yorum yalnızca `completed` randevunun geçerli bağlantısından, randevu başına bir kez; gizli başlar, yönetici yayımlar | Yetki | `reviews.test.ts` |
| BR-DYR-001 | Duyuru yalnızca açıksa ve bugün (İstanbul) başlangıç ile bitiş arasındaysa görünür | Kısıt | `announcement.test.ts` |
| BR-RHB-001 | Yayımlanmamış rehber yazısı sitede ve site haritasında yok | Kısıt | `guides.test.ts` |
| BR-MST-001 | Müşteri kartı ayrı tablo değildir: randevulardan telefonla türetilir; adreste telefon yer almaz | Yetki | `customers.test.ts` |

**Parametreler:**

| No | Parametre | Varsayılan | Nerede |
|---|---|---|---|
| P-01 | Randevu sonrası tampon (temizlik / sterilizasyon) | 15 dk | `site_settings.booking` |
| P-02 | Saat adımı | 15 dk | `site_settings.booking` |
| P-03 | En erken randevu | 3 saat sonra | `site_settings.booking` |
| P-04 | Randevu ufku | 45 gün | `site_settings.booking` |
| P-05 | Ziyaretçi erteleme / iptal sınırı | 24 saat | `site_settings.booking` |
| P-06 | Telefon başına en fazla gelecek randevu | 2 | `site_settings.booking` |
| P-07 | Online randevu modu | `request` (onay beklemeli) | `site_settings.booking` |
| P-08 | Fiyat gösterimi | `contact` | `site_settings.pricing.display` (hizmet bazında `price_display_override`) |
| P-09 | Yönetim bağlantısı geçerliliği | Randevu bitişi + 30 gün | `config/limits.ts` |
| P-10 | Hız sınırları | Randevu: IP başına 5 / saat, telefon başına 3 / gün · Form: IP başına 5 / saat | `config/limits.ts` |
| P-11 | Yükleme boyut sınırı | 10 MB | `config/limits.ts` |
| P-12 | Çalışma saatleri (örnek) | Salı–Cumartesi 10:00–20:00, Pazar 11:00–18:00, Pazartesi kapalı | `site_settings.openingHours` (K-34; panel: Müsaitlik) |
| P-13 | Formu doldurmanın en kısa süresi (bot denetimi) | 1,5 sn | `config/limits.ts` |
| P-14 | Panel yükleme hız sınırı | 30 / 10 dk | `config/limits.ts` |
| P-15 | Başarısız panel girişi sınırı (yalnızca başarısız denemeler sayılır) | IP başına 10 / 15 dk | `config/limits.ts` |
| P-16 | Telefon başına en fazla açık bekleme kaydı | 3 | `config/limits.ts` |

## 10. Teknoloji ve mimari kararlar

**Varyant:** V1 · Yığın: [standartlar/01-teknoloji-yigini.md](standartlar/01-teknoloji-yigini.md) (Next.js App Router, TypeScript strict, Tailwind 4, shadcn/ui, Neon + Drizzle, Zod, Better Auth, Resend, MapLibre, Motion, date-fns, Vitest, Playwright, pnpm, Vercel) · Sapma yok.

| Konu | Karar | Gerekçe |
|---|---|---|
| Cache Components | Açık | Herkese açık içerik ağırlıklı; müsaitlik ve "şu an açık" akışla gelen dinamik parçalar |
| Müsaitlik hesabı | `src/domain/availability.ts` saf fonksiyon (date-fns + `@date-fns/tz`); sunucuda veriyle beslenir | Tablo testleriyle doğrulanabilir; panel ve site aynı fonksiyonu kullanır |
| Çakışma | `btree_gist` + dışlama kısıtı (özel SQL migration) | 04-veri §7; uygulama kontrolü yarış durumunu yakalamaz |
| Harita | MapLibre GL + OpenFreeMap; yalnızca `/iletisim`'de, görünür olunca yüklenir; worker `public/vendor/`'dan (K-31) | Anahtarsız, çerezsiz |
| E-posta | Resend + React Email; demo'da demo kutusu | Standart |
| WhatsApp | `wa.me` bağlantısı + şablon (API yok); Cloud API P2 | K-07 |
| Dosya depolama | Vercel Blob (panel yüklemeleri); seed görselleri `public/demo/` | Az ve küçük dosya |
| Görsel işleme | Yüklemede `sharp` ile 3 genişlik WebP (K-21, K-39); `next/image` dönüştürme kotası kullanılmaz (`unoptimized` + `srcset`) | Vercel Hobby dönüştürme kotası (U-21) |
| Analitik | Vercel Web Analytics (çerezsiz) | Çerez bandı gerekmez (K-13) |
| Çok dil | Yok | VR-12 |
| Ödeme | Yok | VR-11 |
| Markdown | `react-markdown` + `remark-gfm` (yasal metinler, ileride hizmet gövdeleri) | K-16 |
| Arayüz bileşenleri | shadcn/ui 4 (Radix tabanı, "nova" ön ayarı), proje token'larına bağlı; düğmeler ≥ 44 px, odak çerçevesi global | K-22 |
| Görsel teslimi | `next/image` + özel yükleyici (`src/lib/image-loader.ts`): önceden üretilmiş 480 / 960 / 1600 WebP; AVIF yok | K-21 |
| Panel render | Panel sayfaları istek başına render (`instant = false` + oturum okuma) | Nonce'lu CSP statik kabukta çalışmaz (Next.js CSP rehberi) |

ADR'ler: S2'de sapma olmadığı için yok.

## 11. Tasarım yönü

**Konsept: "Kobalt Atölye" (K-45).** Burası bir güzellik salonu vitrini değil, renkle çalışan birinin atölyesi. Alçı beyazı duvarlar ve mürekkep karası odalar geri çekilir; sahneyi tek bir pigment, kobalt, ve büyük makro tırnak fotoğrafları alır. Her hareket tek bir fırça darbesi gibi soldan sağa geçer ve durur.

**Olmayacaklar:** pembe ya da pastel zemin, degrade leke, parıltı ve yıldız süsü, kemer / polaroid çerçeve, el yazısı ya da süslü serif, "bayan / kadınlara özel" dili, cinsiyete göre ayrılmış menü.

| Konu | Karar |
|---|---|
| Ton | Sakin, doğrudan, herkese açık. Sergileme dili (eser no, etiket) korunur, tatlılık gider. |
| İmza öğesi | **Eser etiketi → randevu** (K-29, PRJ-02) ve **Tasarla**: ziyaretçi tırnağı kendisi boyar, tasarım randevuya taşınır. |
| Metin tonu | "Siz" hitabı; kısa, net, cinsiyetsiz. "En iyi", "garantili", "kusursuz" yok. Süre ve dayanım somut. |
| Renkler (token) | Zemin alçı beyazı, mürekkep metin, tek vurgu kobalt `oklch(0.47 0.23 264)`; koyu odalar `on-ink`, vurgu odası `on-cobalt` (yerel token değişimi). Vurgu ekranda ≤ %10. Çiftler `src/lib/color.test.ts`'te AA. |
| Tipografi | Başlık **Bricolage Grotesque** (OFL, Türkçe alt küme, 35 KB, kendi sunucumuzdan); gövde **Manrope**. |
| Görsel dil | Yakın plan, keskin, 4:5; ışık sert, fon tek renk. Farklı ten ve el tipleri. Köşeler 6 px, gölge yok, ince çizgi. İkon Lucide. |
| Hareket | İskelet hareket katmanı (21-hareket; K-46): sayfa geçişi, satır satır başlık, fırça silmesi, sıralı giriş, süreç sahnesi, her denetimde basma yanıtı, yumuşak tekerlek (lenis). Cihaz az hareket istiyorsa site sakin açılır, alt bilgide açma anahtarı vardır. |
| Koyu / açık | Açık; koyu mod P2 |
| Tema presetleri | Gerekmiyor (tek marka) |

## 12. Yönetim paneli

| Modül | İçerik | Eylemler | Rol | Öncelik |
|---|---|---|---|---|
| Bugün | Günün randevuları (zaman çizelgesi), bekleyen onay sayısı, bu haftanın doluluk oranı, yeni talepler | Onayla, WhatsApp ile bildir, yeni randevu | Yönetici | P0 |
| Randevular | Ajanda (gün / hafta liste), filtre: durum, hizmet, tarih, kaynak; detayda müşteri, not, referans tasarım, işlem geçmişi | Onayla, iptal, geldi, gelmedi, ertele, WhatsApp şablonları (onay / hatırlatma / erteleme), elle randevu | Yönetici | P0 |
| Müsaitlik | Haftalık çalışma saatleri, izin / tatil / blok listesi, resmî tatil önerileri | Saat düzenle, blok ekle / kaldır | Yönetici | P0 |
| Hizmetler | Liste (kategori, süre, rezervasyona açık mı), detay formu | Ekle, düzenle, sırala, gizle | Yönetici | P0 |
| Galeri | Izgara (taslak / yayında, temsilî / gerçek, izin durumu) | Yükle, öncesi / sonrası eşleştir, düzenle, öne çıkar, sırala, yayımla / gizle | Yönetici | P0 |
| Yorumlar | Liste | Ekle, düzenle, gizle, sırala | Yönetici | P1 |
| İçerik | Hakkında, giriş metni, hijyen adımları, süreç adımları, SSS | Düzenle, sırala | Yönetici | P0 |
| Talepler | İletişim formu kayıtları; tercih edilen kanal | Okundu / yanıtlandı / spam, not, WhatsApp ile yanıtla | Yönetici | P0 |
| Ayarlar | Firma, adres, telefon / WhatsApp, Instagram, randevu parametreleri (P-01…P-08), WhatsApp şablonları | Düzenle | Yönetici | P0 |
| Onay kayıtları | Tür, sürüm, kaynak, tarih | Görüntüle, CSV | Yönetici | P1 |
| Demo kutusu | Gönderilmeyen e-posta / WhatsApp / bildirim kayıtları | Görüntüle | Yönetici | P0 |

**En sık üç iş** (kılavuzsuz yapılabilmeli): 1. Bekleyen randevuyu onaylayıp WhatsApp'tan bildirmek. 2. DM'den gelen randevuyu elle girmek. 3. Galeriye öncesi / sonrası iş eklemek.

**Mobil:** Alt sekme çubuğu: **Bugün · Randevular · Galeri · Talepler · Menü**.

## 13. CRM ve süreç yapısı

**Tip:** Talep kutusu + randevu durum akışı (K7: 0–1 ölçüt; huni gerekmez) · **Süreç tipi:** randevu merkezli · **Aşamalar:** Talep (`pending`) → Onaylandı → Geldi (`completed`) / Gelmedi / İptal · "Takip" aşaması yenileme hatırlatıcısıyla müşteri tarafında çözülür (PRJ-03); işletme tarafı tekrar randevu takibi P2 (X-GZL-11) · **Kayıp nedenleri:** iptal nedeni (isteğe bağlı liste: plan değişti, başka saat, diğer).

## 14. Yasal, KVKK ve içerik gereklilikleri

| Gereklilik | Nerede | Durum |
|---|---|---|
| KVKK aydınlatma metni | `/kvkk`; randevu ve iletişim formunda bağlantı | Şablon (`content/yasal/`) — hukuki inceleme gerekir |
| Çerez politikası | `/cerez-politikasi`; zorunlu dışı çerez yok, tercih merkezi yok | Şablon |
| Gizlilik politikası | `/gizlilik` | Şablon |
| Randevu ve iptal koşulları | `/randevu-kosullari` (U-02) | Örnek metin; P-05 parametreden |
| Açık rıza | Formlarda yok (pazarlama ve özel nitelikli veri toplanmıyor) | — |
| Özel nitelikli veri uyarısı | Not alanının yanında: "Alerji gibi sağlık bilgilerinizi buraya yazmayın; uygulamadan önce yüz yüze konuşuruz." | K-11 |
| Müşteri fotoğrafı yayımı | Panelde "müşteri izni alındı" zorunlu işareti + tarih (BR-GLR-003); `content/yasal/fotograf-yayin-izni.md` şablonu (stüdyoda imzalatılır) | Şablon |
| İYS | Uygulanmaz: pazarlama iletisi yok; randevu bildirimleri işlem iletisi ([arastirma §5](arastirma.md#5-yasal-ve-düzenleyici-gereklilikler)) | — |
| Sektöre özel | Hijyen eğitimi belgesi (kartta, demo'da örnek no); fiyat tarifesi işyerinde asılı (Fiyat Etiketi Yönetmeliği m.8) — sitede gösterim zorunluluğu açık soru Q-05 | Kaynak: arastirma §5 |
| Künye | Alt bilgi ve `/iletisim`: işletmeci adı, adres (örnek), telefon, e-posta (örnek); demo notu | `site_settings` |

**Veri işleyen tablosu (yurt dışı aktarım):**

| Sağlayıcı | İşlenen veri | Konum | Dayanak / not |
|---|---|---|---|
| Vercel | Barındırma, istek logları | ABD / AB | Canlıda müşteriyle belirlenir; standart sözleşmede 5 iş günü içinde Kurum'a bildirim |
| Neon | Veritabanı (randevu, talep) | AB (Frankfurt) | Aynı |
| Vercel Blob | Galeri görselleri | ABD / AB | İzinli görseller; kişisel veri en aza |
| Resend | E-posta bildirimleri | ABD | Demo'da kapalı (demo kutusu) |
| Vercel Web Analytics | Anonim ziyaret ölçümü | ABD / AB | Çerezsiz |
| OpenFreeMap | Harita karoları (IP) | AB | Aydınlatmada belirtilir |
| WhatsApp (Meta) | Ziyaretçinin kendi başlattığı sohbet | ABD | Sitede veri aktarılmaz; aydınlatmada bilgi |

**Saklama:** randevu 3 yıl → anonimleştirme; talep 2 yıl; demo kutusu 30 gün; onay kayıtları ispat süresince. Zamanlanmış imha işi canlıya geçişte (P2).

**İçerik:** Sayfa metinleri Türkçe, "siz" hitabı; hizmet sayfası başına özgün metin (kime uygun, süreç, süre, dayanım, bakım, SSS). Kurgusal içerik alt bilgide ve ilgili bileşende işaretli. Canlı için müşteriden toplanacaklar: gerçek adres, izinli çalışma fotoğrafları (öncesi / sonrası çiftleri), kısa biyografi ve eğitimler, gerçek hizmet listesi ve süreleri, hijyen belgesi bilgisi, gerçek yorumlar (izinli).

## 15. SEO planı

| Sayfa / küme | Hedef sorgu | Title kalıbı | Schema | İndeks |
|---|---|---|---|---|
| Ana sayfa | "nail art kadıköy", "bahadır karasu nails" | "Nail Art Studios · Bahadır Karasu · Kadıköy Nail Art ve Kalıcı Oje" | `NailSalon`, `Organization`, `WebSite` | Evet ¹ |
| Hizmet detayı | "kadıköy kalıcı oje", "kadıköy protez tırnak", "moda manikür" | "{Hizmet} Kadıköy · Nail Art Studios" | `Service` (sağlayıcı: `NailSalon`; `Offer` yok), `BreadcrumbList` | Evet |
| Galeri | "krom tırnak", "minimal nail art" | "Galeri: {teknik} Tasarımlar · Nail Art Studios" | `BreadcrumbList` | Filtresiz evet; filtre kombinasyonları `noindex` + canonical |
| Galeri öğesi | Uzun kuyruk tasarım adları | "No. {no} {ad} · Nail Art Studios" | `ImageObject` (creator: `Person`) | Evet |
| SSS | "kalıcı oje kaç gün dayanır", "protez mi jel mi" | "Sık Sorulan Sorular · Nail Art Studios" | `FAQPage` (isteğe bağlı) | Evet |
| Hakkında | "bahadır karasu" | "Bahadır Karasu · Nail Art Studios" | `Person` | Evet |
| Randevu onay / yönetim, teşekkür, panel | — | — | — | Hayır |

¹ Demo'da tüm site `noindex`, `robots.txt` kapalı.

**Ölçüm:** Vercel Web Analytics; dönüşüm olayları: `booking_started`, `booking_completed`, `design_selected`, `whatsapp_click`, `call_click`, `directions_click`, `lead_submitted`. Canlıda Search Console + Bing, Google İşletme Profili.

## 16. Güvenlik, performans ve erişilebilirlik hedefleri

| No | Hedef | Değer | Nasıl ölçülür |
|---|---|---|---|
| NFR-01 | Mobil uyumluluk | 360–1536 px'te yatay kaydırma yok; dokunma hedefi ≥ 44 px | Playwright mobil taşma testi |
| NFR-02 | LCP / INP / CLS | < 2,5 sn / < 200 ms / < 0,1 (galeri dahil) | Lighthouse CI, Speed Insights |
| NFR-03 | Erişilebilirlik | WCAG 2.2 AA; axe'de ciddi / kritik ihlal yok; kaydırıcı ve ışık kutusu klavyeyle | axe + klavye turu |
| NFR-04 | Güvenlik başlıkları | HSTS, CSP (panelde nonce'lu), `frame-ancestors 'none'`, Referrer-Policy, Permissions-Policy | Başlık testi |
| NFR-05 | Hız sınırı | Randevu, iletişim formu, giriş, yönetim bağlantısı denemesi (P-10) | Entegrasyon testi |
| NFR-06 | Token güvenliği | Yönetim bağlantısı tahmin edilemez, karması saklanır, süresi dolar | `manage.int.test.ts` |
| NFR-07 | Görsel bütçesi | Galeri sayfası ilk yük ≤ 300 KB görsel; görseller tembel yüklenir, ilk ekrandaki `fetchpriority="high"` | Lighthouse, paket boyutu denetimi |

## 17. Entegrasyonlar

| Entegrasyon | Amaç | Demo'da | Canlıda | Gizli bilgi |
|---|---|---|---|---|
| WhatsApp bağlantısı (`wa.me`) | Bağlamlı iletişim, randevu iletme, panelden müşteriye mesaj | **Gerçek** (kullanıcının hattı, K-04) | Gerçek | — |
| WhatsApp Cloud API | Otomatik onay / hatırlatma | — (P2) | Müşterinin Meta işletme hesabı + şablon onayı + mesaj başı ücret | `WHATSAPP_TOKEN` (P2) |
| E-posta (Resend) | İşletmeye bildirim, müşteriye onay / erteleme | Demo kutusu | Gerçek (SPF / DKIM / DMARC) | `RESEND_API_KEY` |
| Vercel Blob | Galeri yüklemeleri | Çalışır | Çalışır | `BLOB_READ_WRITE_TOKEN` |
| MapLibre + OpenFreeMap | Harita | Çalışır | Çalışır | — |
| Yol tarifi (Google / Apple / Yandex) | Yönlendirme | Çalışır | Çalışır | — |
| `.ics` + Google Takvim bağlantısı | Takvime ekleme, yenileme hatırlatıcısı | Çalışır | Çalışır | — |
| Instagram | Profil ve gönderi bağlantıları (gömme yok, K-06) | Çalışır | Çalışır | — |
| Vercel Web Analytics | Ölçüm | Çalışır | Çalışır | — |

## 18. Test planı ve kalite kapıları

| Katman | Kapsam | Araç |
|---|---|---|
| Birim | Müsaitlik motoru (BR-RND-001, 002, 004, 005, 015; tablo testleri, gece yarısı / ay sonu / tatil / tampon sınırları), durum geçişleri, randevu kodu, yenileme tarihi, fiyat gizleme, `lib/format`, kontrast | Vitest |
| Entegrasyon | Randevu oluşturma (eşzamanlı çakışma → BR-RND-003, telefon sınırı, pasif hizmet), yönetim bağlantısı (süre, başka kayıt, iptal sınırı), panel eylemlerinde anonim ret, yükleme (sahte uzantı, boyut, EXIF), izin olmadan yayım reddi, iletişim formu + hız sınırı | Vitest + PostgreSQL |
| Uçtan uca | Duman, tüm rotalarda mobil taşma + axe, yasal sayfalar + 404, güvenlik başlıkları, iletişim formu → panel, demo senaryosu | Playwright (mobil proje: 360 px) |

**Demo senaryosu (bitti kanıtı, e2e):**
1. 360 px'te ana sayfa açılır; "En yakın boş saatler" en az bir saat gösterir.
2. Galeri → "Krom" filtresi → URL `?teknik=krom` olur, yalnızca krom eserler görünür.
3. Bir eser açılır; öncesi / sonrası tutamacı ok tuşuyla %50'den %60'a gelir.
4. "Bu tasarımı istiyorum" → randevu "Nail art tasarım seansı" seçili ve referans eser görünür açılır.
5. Dolu gün seçilemez; boş bir gün ve saat seçilir; ad + telefon girilir; gönderilir.
6. Onay ekranında `NAS-` kodu, "Onay bekliyor", `.ics` bağlantısı ve `wa.me/905423115888?text=…NAS-…` bağlantısı görünür.
7. Panele giriş → "Bugün"de bekleyen 1 artmış; randevu açılır, referans eser görünür; "Onayla" → durum "Onaylandı".
8. Demo kutusunda müşteriye giden onay e-postası, içinde yönetim bağlantısı.
9. Yönetim bağlantısı açılır → "Ertele" → yeni saat → randevu yeniden "Onay bekliyor"; panelde saat güncel.
10. Aynı saat için ikinci bir randevu denemesi "Bu saat az önce doldu" ile reddedilir.

Kapılar: [kalite-kapilari.md](kalite-kapilari.md) (kurulumda S2'ye göre işaretlenir).

## 19. Demo verisi ve canlıya geçiş planı

| Veri | Hacim | Uç durumlar |
|---|---|---|
| Hizmet | 16 (Kalıcı oje 3, Jel 2, Protez 2, Nail art 4, Manikür / Pedikür 4, Bakım 1) | Rezervasyona kapalı 1 hizmet ("Özel tasarım danışmanlığı → WhatsApp"), uzun adlı hizmet, yenileme aralığı olmayan hizmet |
| Galeri | 22 eser, 6'sı öncesi / sonrası | Instagram bağlantısız eser, tek renkli filtre sonucu, gizli (taslak) eser |
| Randevu | 70 (son 6 hafta + önümüzdeki 3 hafta) | Tamamen dolu bir gün, iptal, gelmedi, bekleyen 3, 24 saatten az kalmış randevu |
| İzin / tatil | Resmî tatiller (2026–2027) + 1 haftalık izin + 2 blok | Tatile denk gelen hafta |
| Talep | 30 (son 90 gün; Instagram %40, Google %30, tavsiye %20, diğer %10) | Spam işaretli 2, uzun mesaj |
| Yorum | 8 örnek | 1 gizli |
| SSS | 12 | — |

**Kurgusal olanlar:** adres, e-posta, hizmet ayrıntıları ve süreleri, yorumlar, randevu ve talep kayıtları, müşteri adları, biyografi metni, hijyen belgesi no — sitede "gösterim amaçlı" notu. **Gerçek olanlar:** işletmeci adı (Bahadır Karasu), Instagram (@bahadirkarasunails), telefon / WhatsApp (0542 311 58 88) (K-04).
**Görsel kaynakları:** `docs/gorsel-kaynaklari.md` (D-01'de açılır; her görsel → kaynak → lisans → "temsilî" notu).
**Canlıya geçiş:** [16-ortamlar-ve-yayin §8](standartlar/16-ortamlar-ve-yayin.md#8-demodan-canlıya-geçiş) + projeye özel: gerçek adres ve harita konumu, izinli gerçek fotoğraflarla temsilî görsellerin değişimi, biyografi, gerçek yorumlar (izinli), Q-05 hukuki teyidi, yurt dışı aktarım bildirimi, Resend alan adı doğrulaması, `DEMO_MODE=false`, `noindex` kaldırma, Google İşletme Profili.

## 20. Yayın ve operasyon

| Konu | Karar |
|---|---|
| Ortamlar | Yerel (Docker PostgreSQL) · Önizleme (Vercel + Neon dalı) · Üretim (demo) |
| Barındırma planı | Vercel Hobby + Neon ücretsiz katman (demo) |
| Alan adı | `bahadirkarasu-nails.vercel.app` (Faz 6'da üretim dağıtımına atanacak; `NEXT_PUBLIC_SITE_URL` ve `BETTER_AUTH_URL` bu adrese ayarlı; `nail-art-studio.vercel.app` başkasına ait). Gerçek alan adı canlıda müşteri kararı |
| İzleme | Demo'da yok; canlıda uptime (`/api/health`) |
| Yedek | Neon zamana göre geri dönüş (ücretsiz katman süresi) |
| Zamanlanmış işler | Demo kutusu 30 gün temizliği; randevu durumunun geçmiş tarihli `confirmed` → panelde "işaretlenmemiş" uyarısı (otomatik geçiş yok) |
| Teslim | Kişiye özel demo; canlıya geçiş listesi §19 |

## 21. Portfolyo planı

| Sıra | Ekran | Cihaz | Neden |
|---|---|---|---|
| 01 | Ana sayfa giriş + en yakın boş saatler | Mobil | Değer önerisi ve canlı müsaitlik |
| 02 | Galeri (eser etiketli ızgara, filtre) | Masaüstü | İmza öğesi |
| 03 | Galeri öğesi: öncesi / sonrası + "Bu tasarımı istiyorum" | Mobil | Fark yaratan akış |
| 04 | Randevu: gün ve saat seçimi | Mobil | Ana dönüşüm |
| 05 | Randevu onayı: kod, takvim, WhatsApp | Mobil | WhatsApp entegrasyonu |
| 06 | Hizmet detayı | Tablet | İçerik derinliği |
| 07 | Panel — Bugün | Mobil | İşletmecinin telefondan günü |
| 08 | Panel — randevu detayı + WhatsApp şablonları | Masaüstü | Operasyon |
| 09 | Panel — galeriye öncesi / sonrası yükleme | Masaüstü | İçerik yönetimi |

**Mockup:** 2 adet — (1) telefon: galeri öğesi → randevu onayı; (2) dizüstü + telefon: panel Bugün + randevu detayı.

## 22. Kapsam dışı, riskler ve açık sorular

**Kapsam dışı / sonraki faz (P2):**

| Özellik | Neden | Ne zaman |
|---|---|---|
| X-GZL-02 personel seçimli randevu, X-GZL-04 personel portfolyosu | Tek uzman (VR-02); eklenirse S3 | İkinci uzman gelirse |
| X-GZL-03 çoklu hizmet sepeti (ör. kalıcı oje + pedikür tek blok) | Seviye S3; tek hizmet + not alanı yeterli | Faz 2 |
| E-02 WhatsApp Cloud API ile otomatik onay / hatırlatma | Seviye S3, puan 3 < 4; müşterinin Meta hesabı, şablon onayı ve mesaj başı ücret gerekir | Canlıda talep olursa |
| X-GZL-11 işletme tarafı tekrar randevu hatırlatması | İleti türü ve İYS değerlendirmesi; müşteri tarafı hatırlatıcı (PRJ-03) yeterli | Faz 2 |
| E-16 kapora / ön ödeme | Ödeme paketi; VR-11 | — |
| V-37 ziyaretçinin referans fotoğraf yüklemesi | Dosya paketi ziyaretçi tarafında risk; WhatsApp'tan gönderim yeterli | Faz 2 |
| V-46 karanlık mod, V-44 çok dil | Puan / bütçe | Faz 2 |
| Instagram otomatik içe aktarma (Graph API) | Meta uygulama incelemesi, token yenileme, lisans / izin denetimi kaybolur | Faz 2 |
| A-05, A-23, A-27, A-28, A-30, A-04, U-05, U-25 | Tek yönetici ve demo; içerik dosyada / kodda sürümlü | Canlıya geçişte değerlendirilir |

**Riskler:**

| No | Risk | Etki | Önlem |
|---|---|---|---|
| RSK-01 | Stok görsellerde öncesi / sonrası çifti bulmak zor; üslup farkı | Galeri inandırıcılığı | "Temsilî" etiketi; renk eşitleme; izinli gerçek fotoğraf talebi (Q-02) |
| RSK-02 | Gerçek telefon / WhatsApp demo'da: ziyaretçiler gerçek randevu sanabilir | Kullanıcıya istenmeyen mesaj | Demo şeridi ve onay ekranında "demo" notu; WhatsApp taslağının başında "[Demo site]" etiketi |
| RSK-03 | Gerçek kişi adıyla kurgusal biyografi / yorum gerçekmiş gibi algılanır | İtibar | "Örnek metin / örnek yorum" etiketleri; Q-02 ile gerçek metin |
| RSK-04 | Vercel Hobby görsel dönüştürme kotası | Galeri görsellerinin bozulması | Yüklemede önceden üretilmiş varyantlar, `unoptimized` |
| RSK-05 | Bütçe aşımı (P1 ile 44 / 30) | Süre | P0 tek başına bütçe içinde; P1 onayla, dilim dilim |
| RSK-06 | Instagram hesabı aramada bulunamadı (gizli ya da yeni olabilir) | Bağlantı boşa çıkar | Q-06; bağlantı `site_settings`'ten değişir |
| RSK-07 | Türkiye yaz saati uygulamasında değişiklik | Saat hesabı | Saat dilimi kütüphaneyle (`@date-fns/tz`), sabit +3 yazılmaz |

**Açık sorular:**
- [ ] Q-01 Marka adı "Nail Art Studios" mı, "Nair Art Studios" mu? (Varsayım: Nail.)
- [ ] Q-02 Bahadır Karasu'nun izinli çalışma fotoğrafları (12–24, öncesi / sonrası çiftleri dahil) ve kısa biyografisi verilebilir mi? Verilmezse demo stok + temsilî görsellerle kalır.
- [ ] Q-03 Stüdyoda başka uzman çalışıyor mu? (Evet ise seviye S3'e çıkar.)
- [ ] Q-04 Online randevu anında mı onaylansın, onay beklemeli mi? (Varsayım: onay beklemeli.)
- [ ] Q-05 Sitede fiyat göstermemenin ve Hijyen Eğitimi Yönetmeliği'nin güncel hâlinin hukuki teyidi (canlıdan önce).
- [ ] Q-06 @bahadirkarasunails hesabı açık ve aktif mi?

## 23. İlerleme ve karar günlüğü

İlerleme: [ilerleme.md](ilerleme.md)

| No | Tarih | Karar | Gerekçe |
|---|---|---|---|
| K-01 | 2026-10-16 | Kapsam seviyesi S2 | En yüksek kilit sinyal: tek kaynaklı randevu + içerik yönetimi; tek uzman |
| K-02 | 2026-10-16 | Hesap modeli B (misafir işlem, imzalı yönetim bağlantısı) | §8; tekrar gelen müşterinin ihtiyacı hesapsız karşılanıyor |
| K-03 | 2026-10-16 | V1, Cache Components açık | Herkese açık içerik ağırlıklı |
| K-04 | 2026-10-16 | İşletmeci adı, Instagram ve telefon / WhatsApp gerçek; geri kalan her şey kurgusal ve işaretli | Kullanıcının açık talebi; telefon kullanıcının kendi hattı (17-icerik IC-01) |
| K-05 | 2026-10-16 | Fiyat gösterilmez ("Fiyat bilgisi için iletişime geçin"); veri modeli fiyat alanını tutar, varsayılan gizli; JSON-LD'de `Offer` yok | Brif; ileride panelden açılabilir |
| K-06 | 2026-10-16 | Instagram gömülmez; seçilen işler sitede barındırılır, öğeye isteğe bağlı gönderi bağlantısı | Çerez onayı, Meta token yönetimi, performans; brif: "Instagram'dan seçilecek" |
| K-07 | 2026-10-16 | WhatsApp entegrasyonu API'siz (`wa.me` + şablon) P0; Cloud API P2 | Maliyetsiz, hesap gerektirmez, demo'da gerçek çalışır |
| K-08 | 2026-10-16 | Galeri ve öncesi / sonrası P0 | Brifte açık istek; sektörde karar anının ön koşulu ("işleri nasıl") |
| K-09 | 2026-10-16 | Efor bütçesi çekirdek [Z] ve iskeletle gelenleri kapsamaz | Çekirdek tek başına ~43 puan; aksi hâlde S1 / S2 bütçesi hiçbir projede tutmaz (Faz 8'de sisteme önerilecek) |
| K-10 | 2026-10-16 | P0 = 29 / 30 puan; P1 (15 puan) kullanıcı onayına bağlı | Seviye bütçesini aşan iş onaysız eklenmez (KURALLAR A.6) |
| K-11 | 2026-10-16 | Formlarda sağlık verisi istenmez; not alanında uyarı | Alerji bilgisi özel nitelikli veri (KVKK m.6) |
| K-12 | 2026-10-16 | Online randevu varsayılanı "onay beklemeli" (P-07) | Tek uzman, tasarım süresi değişken; parametreyle değişir |
| K-13 | 2026-10-16 | Zorunlu dışı çerez ve üçüncü taraf gömme yok → çerez tercih merkezi yok | Çerezsiz analitik + MapLibre; KVKK çerez rehberi |
| K-14 | 2026-10-16 | Tek uzman ama `staff` tablosu ve dışlama kısıtı `staff_id` üzerinden | İkinci uzman eklemek S3 kararı olur, şema değişmez |
| K-15 | 2026-10-16 | Varsayım numaraları `VR-` öneki alır | Şablondaki `V-` katalog ziyaretçi kodlarıyla (V-30 vb.) çakışıyor (Faz 8'de sisteme önerilecek) |
| K-16 | 2026-10-16 | Markdown için `react-markdown` + `remark-gfm` eklendi (planda yoktu) | Yasal metinler tablo ve bağlantı içeriyor; HTML string yerine React öğesi üretir, ham HTML atılır (`skipHtml`), `SafeHtml` gerekmez. MIT. Hizmet gövdelerinde (D-03) de kullanılacak |
| K-17 | 2026-10-16 | Plan onaylandı (kullanıcı `kur` komutunu verdi). P1 bütçe aşımı (K-10) ayrıca teyit edilmedi; Faz 0'daki "tam yetki" beyanıyla P1 dahil sayıldı | P1 dilimlerine (D-10, D-11, D-12) başlamadan önce kullanıcıya hatırlatılır |
| K-18 | 2026-10-16 | Yasal metinlerdeki çok sütunlu tablolar başlıklı listelere çevrildi | 360 px'te 5 sütunlu tablo okunmuyor (KURALLAR C: telefonda tablo yerine kart) |
| K-19 | 2026-10-16 | Ziyaretçi çerezi yok; yalnızca yönetici oturum çerezi (`app.session_token`). Çerez politikası buna göre yazıldı | K-13'ün sonucu; analitik (D-11) çerezsiz kalmalı, aksi hâlde politika ve tercih merkezi güncellenir |

| K-20 | 2026-10-17 | Panel giriş / çıkış eylemleri `adminAction` / `publicAction` sarmalayıcısı dışında | Better Auth akışı: oturum henüz yok (adminAction kullanılamaz), form `FormData` + `useActionState` (publicAction nesne + honeypot bekler). Sarmalayıcının adımları elle var: Zod doğrulama, başarısız deneme sınırı (P-15), işlem geçmişi, istisna yakalama, genel hata mesajı |
| K-21 | 2026-10-17 | Görseller özel `next/image` yükleyicisiyle önceden üretilmiş 480 / 960 / 1600 WebP varyantlarından verilir; AVIF üretilmez (plan §9 BR-GLR-002'deki "AVIF + WebP" yerine) | Yükleyici genişlik başına tek adres döndürebiliyor; WebP tüm hedef tarayıcılarda var. Vercel görsel dönüştürme kotası hiç kullanılmaz (U-21). D-09 yüklemeleri aynı adlandırmayı kullanır |
| K-22 | 2026-10-17 | shadcn/ui 4 kuruldu (Radix, "nova"); `init`'in yazdığı token'lar ve Geist yazı tipi geri alındı, shadcn adları proje token'larına bağlandı. Üretilen `Button` 44 px ve global odak çerçevesine, `Sheet` Türkçe "Kapat" ve 44 px'e uyarlandı. `shadcn` paketi yalnızca CSS için, geliştirme bağımlılığı | 07-mobil dokunma hedefi; shadcn'in %50 saydam odak halkası krem zeminde 3:1'in altında |
| K-23 | 2026-10-17 | D-01 ikiye bölündü: D-01a (tasarım sistemi, görselli giriş, Hakkında) ve D-01b (SSS + panel "İçerik" modülü) | Tek dilim M'yi aşıyordu (AKIŞ: dilim en fazla M) |
| K-24 | 2026-10-17 | SSS silinmez, gizlenir; sıralama kategori içinde yukarı / aşağı düğmeleriyle | Tek yönetici, çöp kutusu yok (plan §5 A-04); sürükle-bırak S2 için gereksiz efor ve klavye / dokunmatik erişilebilirliği zor |
| K-25 | 2026-10-17 | Entegrasyon testleri gerçek PostgreSQL'de (`app_test`): Vitest `unit` / `integration` projeleri, `.env.test` (gizli değer yok, depoda), migration'lar test açılışında yalnızca `*_test` veritabanına uygulanır; oturum, IP ve önbellek etiketi sahte | 14-test §2–3 (S2: her eylem için yetki testi); yanlış veritabanını silme riskine karşı ad denetimi |
| K-26 | 2026-10-17 | Dependabot: `@types/node` ve PostgreSQL Docker imajında major güncellemeler yok sayılır | Tipler çalışma zamanı Node 24 ile, yerel PostgreSQL Neon (17) ile aynı major'da kalır |
| K-27 | 2026-10-17 | Vercel Git entegrasyonu açıldı (kullanıcı GitHub bağlantısını ekledi); `main` her birleşmede üretim (demo) yayını alır | Hobby planında GitHub "noreply" yazarlı commit'lerin CLI yayını engelleniyordu; entegrasyonla PR önizlemeleri de otomatik |
| K-28 | 2026-10-22 | Görsel revizyon: tema "Stüdyo galeri"den (krem + bordo) "Pastel stüdyo"ya (allık + şeker pembesi + koyu gül vurgu); rawpixel görselleri yerine canlı renkli Pexels Lisanslı 29 fotoğraf. Pinterest kullanılmadı | Kullanıcı görselleri soluk, renkleri ağır buldu, "pinterestten olabilir" dedi. Pinterest görsellerinin lisansı yok ve başkalarının işi; Bahadır Karasu'nun işi gibi görünürdü (RSK-01). Pexels Lisansı ticari kullanıma izin verir. Pastel düğme üzerinde açık metin AA'yı geçmediği için vurgu metni ayrı token (`--brand`) |
| K-29 | 2026-10-22 | Galeri sınıflandırması: her eserin tek **stili** (Sade · French · Simli & taşlı · Ombre · Desenli · Çiçek & kalp · Rengârenk), bir ya da daha çok **rengi** ve **uzunluğu** (kısa · orta · uzun) var; filtreler `?stil=`, `?renk=`, `?uzunluk=` (REQ-006'daki `?teknik=` yerine; teknik etikette görünür). Işık kutusu yerine her eserin kendi sayfası + önceki / sonraki | Kullanıcı "sade ya da tırnak modellerine göre" filtre istedi; ziyaretçi teknikle değil görünüşle arıyor. Eser sayfası paylaşılabilir, SEO'lu ve ışık kutusunun klavye / odak yükünü taşımıyor |
| K-30 | 2026-10-22 | D-08 (galeri) D-02'den önce yapılır. Öncesi / sonrası kaydırıcısı (V-07) D-09'a taşındı; "Bu tasarımı istiyorum" D-05'e kadar eser numarasıyla WhatsApp'a, D-05'ten sonra randevu akışına gider | Kullanıcının en görünür isteği galeri; stok fotoğraflarda gerçek öncesi / sonrası çifti yok, kaydırıcı yükleme ve eşleştirmeyle (D-09) birlikte anlamlı |
| K-31 | 2026-10-22 | MapLibre worker'ı `scripts/copy-vendor.mjs` ile `public/vendor/maplibre-gl-worker-<sürüm>.mjs`'e kopyalanır (git dışı), `setWorkerUrl` ile verilir; `dev`, `build` ve `vercel-build` önce bu betiği çalıştırır | MapLibre 6 worker adresini kendi modülünün yanından türetiyor; Turbopack parçalarında bu adres çözülmüyor ("Worker failed to load"). Sürüm dosya adında: güncellemede eski önbellek kullanılmaz; CSP `worker-src 'self'` yeterli |
| K-32 | 2026-10-22 | İletişim formu: ad + (telefon ya da e-posta) + mesaj + tercih edilen dönüş kanalı; seçilen kanalın bilgisi zorunlu. Aydınlatma bağlantısı cümle olarak, kutusuz; onay kaydı `information_notice` (KVKK + form metni sürümü). Talep no `TLP-YYYY-NNNN` (İstanbul yılı, benzersiz indeksle yarışta yeniden deneme). Teşekkür sayfası `noindex`, yalnızca geçerli biçimli kodu gösterir | UC-07, BR-TLP-001, 10-yasal §3–4; WhatsApp'la dönüş seçip numara vermeyen ziyaretçiye dönülemez |
| K-33 | 2026-10-22 | Hizmet kategorileri 6 (Kalıcı oje, Jel, Protez, Nail art, Manikür ve pedikür, Bakım); hizmet SSS'si hizmet satırında (jsonb, panelde 3 soru); fiyat gösterimi panelde tek düğme (yetki `settings.edit`), hizmet bazında üzerine yazılabilir; WhatsApp mesajları P-08 ne olursa olsun tutar içermez; D-05'e kadar "Bu hizmet için randevu al" WhatsApp'ı hizmet adıyla açar | Plan §19 seed'i 6 kategori sayıyor (Bakım dahil); ayrı SSS tablosu S2 için fazla; sohbet geçmişindeki fiyat sonraki fiyat değişikliğinde yanıltır (BR-HZM-001) |
| K-34 | 2026-10-22 | `business_hours` tablosu yapılmadı: tek uzman olduğu için haftalık saatlerin tek kaynağı `site_settings.openingHours` (alt bilgi, "şu an açık", JSON-LD ve müsaitlik motoru aynı veriyi okur). İzin / tatil / blok `time_off`'ta (uzmana bağlı); tüm günü kapatan kayıtlar "şu an açık" satırında da tatil sayılır. P-01…P-07 `site_settings.booking`'de, panelden değişir. Yeni yetkiler: `appointments.view`, `appointments.manage` (personel dahil), `availability.edit` (sahip, yönetici) | Aynı saat iki yerde tutulursa site ile takvim çelişir; ikinci uzman gelirse (S3) saatler uzman tablosuna taşınır, `time_off` ve randevular zaten uzmana bağlı |
| K-35 | 2026-10-22 | Randevu arayüzü: yerel tarih / saat seçici yok; yatay gün şeridi (dolu gün gri) + yalnızca boş saatlerin düğme ızgarası. Hatırlatma ve onay mesajları yalnızca randevu bilgisi taşır (kampanya yok) | arastirma §9: kaydırmalı seçiciler mobilde sürtünme; işlem bildirimi ile ticari ileti ayrımı (İYS) |
| K-36 | 2026-10-22 | Randevu akışı adres parametreleriyle ilerler (`/randevu?hizmet=&tasarim=&tarih=&saat=`): her adım düz bağlantı, sunucu her istekte canlı müsaitliği hesaplar; JavaScript olmadan da çalışır, ayrı API yok. Onay ekranı, randevunun gizli yönetim bağlantısıdır (`/randevu/yonet/<token>?yeni=1`); ayrıntılar 4 karakterlik kodla değil yalnızca 32 baytlık token ile görülür. Galeri eseri hizmeti tekniğinden önerir (kalıcı oje + desenli → el boyaması nail art); ziyaretçi değiştirebilir. Telefon başına günde 3 talep (P-10) | Kod tahmin edilebilir (~280 bin olasılık): kodla ayrıntı gösteren sayfa kişisel veriyi açardı (BR-RND-009); URL'deki seçimler paylaşılabilir ve geri tuşuyla doğal çalışır |
| K-37 | 2026-10-22 | Yönetim bağlantısı: erteleme aynı gün şeridi / saat ızgarasıyla, randevunun kendi saati boş sayılarak; iptal isteğe bağlı nedenle; ikisi de `WHERE status IN (pending, confirmed)` ile ve işletmeye demo kutusu bildirimiyle. `.ics` ve yenileme `.ics`'i aynı gizli bağlantı altında route handler (dosya indirme istisnası, 05-sunucu); Google Takvim bağlantısı. Yenileme hatırlatıcısı e-posta değil ziyaretçinin kendi takvimi (K-35, İYS) | Hesapsız müşteri (Model B) kendi randevusunu tek bağlantıyla yönetir; sunucudan zamanlanmış hatırlatma Hobby cron sınırı ve ticari ileti riski taşır |
| K-38 | 2026-10-22 | Panel randevu: "Bugün" panelin ana ekranı (3 gösterge + günün ajandası + tek dokunuş "Onayla"); ajanda gün / hafta + durum süzgeci URL'de; elle randevu aynı motorla, yalnızca P-03 (en erken randevu) uygulanmaz, onaylı başlar; WhatsApp şablonları (onay, hatırlatma, değişiklik iste) kodda sabit — panelden şablon düzenleme (REQ-005c'nin ikinci yarısı) P2. Yönetim bağlantısı yalnızca karması saklandığı için panelde gösterilemez; "Yönetim bağlantısını gönder" yeni token üretir (eskisi geçersiz) ve WhatsApp'ı bağlantılı onay mesajıyla açar. Telefon alt çubuğu: Bugün · Randevular · Talepler · Galeri · Site; diğer modüller "Bugün" sayfasındaki Bölümler'den | Tek uzman günü telefondan yönetir; şablon düzenleme ekranı S2 zaman kutusunda düşük getiri; düz token saklamak BR-RND-009'u bozardı |
| K-39 | 2026-10-22 | Yükleme: fotoğraf önce tarayıcıda ≤ 2560 px JPEG'e küçültülür (Vercel istek sınırı ~4,5 MB; `bodySizeLimit` 4 MB), sunucu ilk baytlardan türü belirler, ≥ 600 px ister, `sharp` ile 4:5 kırpar (öncesi / sonrası aynı oranda: BR-GLR-001 tasarımla sağlanır), 480 / 960 / 1600 WebP üretir, EXIF / GPS düşer. Depolama: `BLOB_READ_WRITE_TOKEN` varsa Vercel Blob (`nail-art-studio-media`, fra1, public), yoksa `media_files` tablosu + `/media/[file]` (yerel, CI). Her iki durumda sayfa tek taban yolu saklar, yükleyici "-genişlik.webp" ekler. Her yükleme ayrı istek (P-14). Yeni eser temsilî değildir, izin olmadan yayımlanmaz (BR-GLR-003), galerinin başına eklenir. Demo'da öncesi / sonrası çifti yok: aynı elden gerçek bir çift bulunamadı, farklı ellerden eşleştirme yanıltıcı olurdu; bölüm yalnızca gerçek çiftle görünür | Telefon fotoğrafları 5–12 MB; Vercel'e tek istekte sığmaz. Blob yokken `next start` çalışma sırasında `public/`'e yazılanı sunmaz. Sanatçı sitesinde sahte dönüşüm en büyük güven riski (RSK-01) |
| K-40 | 2026-10-22 | Ana sayfa D-10: "En yakın boş saatler" menüdeki ilk online randevuya açık hizmetin (kalıcı oje) süresiyle hesaplanır, istek başına Suspense içinde akar (sayfanın geri kalanı statik kabuk); her saat `/randevu?hizmet&tarih&saat#adim-bilgi` açar. Süreç ve hijyen adımları `content_blocks` (`process`, `hygiene`; 2–6 adım + not) ve panelden düzenlenir. Yorumlar `testimonials` tablosunda; `is_sample` olanlar kartta "Örnek yorum" etiketi taşır, ilk 6 görünür yorum yatay elle kaydırmalı satırda, yapılandırılmış veri hiçbir zaman basılmaz. Gerçek yorum için izin şartı panelde metinle hatırlatılır (ayrı onay kaydı P2). Öncesi / sonrası bölümü yalnızca yayımlı gerçek çift varsa görünür (K-39) | Tek hizmetin saatleri ziyaretçiye "bu hafta yer var mı" sorusunu tek bakışta cevaplar; her hizmet için ayrı liste ana sayfayı kalabalıklaştırır. Yorumlar demo; RSK-03 |
| K-41 | 2026-10-22 | D-11 SEO + ölçüm. Şemalar: eser sayfasında `ImageObject` (temsilî stok fotoğraf fotoğrafçısına ve Pexels lisansına atfedilir, işletmeye asla; stüdyo işi işletmeciye), Hakkında'da `Person` (yalnızca ad, unvan, işletme, Instagram: örnek biyografi şemaya girmez), hizmette `Service` (D-03). Veriden kurulan başlıklar şablonla 60 karakteri aşarsa önce marka eki düşer, sonra kelimeden kısalır; açıklamalar düz metin, kelimeden kesilir. Canlı `robots.txt` `/randevu/yonet/`'i de dışlar. Ölçüm: Vercel Web Analytics projede açıldı (2026-10-22, API); betik yalnızca Vercel'de (`VERCEL=1`) ve herkese açık sayfalarda, kendi alan adından yüklenir; sayfa adresleri sorgusuz ve yönetim anahtarı `[token]` ile gönderilir. Dönüşüm olayları tek tıklama dinleyicisiyle bağlantının hedefinden sınıflanır (WhatsApp, ara, yol tarifi, tasarım seçildi, randevu başladı), sayfa olayları onay ekranlarında (randevu tamamlandı, talep gönderildi). Vercel belgelerine göre özel olaylar Pro planda kaydedilir; Hobby'de yalnızca sayfa görüntüleme görünür, çağrılar zararsız kalır. Onay kayıtları ekranı `/panel/onaylar` (`audit.view`: sahip ve yönetici), sayfalı kart listesi + CSV (`;`, UTF-8 BOM, formül etkisizleştirme) | Kurgusal içerik şemada gerçek bilgi gibi sunulmaz (VR-09). Çerezsiz ve birinci taraf betik K-13 / K-19'u korur: çerez bandı gerekmez. Paket planda vardı (§10) |
| K-42 | 2026-10-22 | `partialPrefetching` kapatıldı (`cacheComponents` açık kalır). Açıkken, önbellek etiketi az önce güncellenmiş bir sayfaya istemci gezintisi, çalışma anında yeniden üretilen PPR yanıtını meta veri delikleri doldurulmadan alıyordu: React #412 "Connection closed" → genel hata sayfası. Belirleyici yeniden üretim: panelde bir eseri gizle / yayımla, ardından eser sayfasında "Sonraki eser". Kapalıyken 5 / 5 ve tam paket temiz | Ziyaretçiye hata sayfası göstermek, daha ince taneli ön yüklemenin kazancından ağır basar; Next 16.4.2'deki deneysel özellik yeni sürümde yeniden denenir (P2) |
| K-43 | 2026-10-22 | D-12 cila + kalite. **Hareket CSS ile** (Motion paketi eklenmedi): giriş kolajı sırayla belirir (LCP karesi beklemez), ana sayfa bölümleri kaydırmayla belirir (`animation-timeline: view()`, desteklenmeyen tarayıcıda sabit), öncesi / sonrası tutamacı ilk görünüşte bir kez kayar; yalnızca `translate` / `opacity`, azaltılmış harekette hiçbiri. **Yazı tipi**: Fraunces italik ve `opsz` ekseni çıkarıldı (`SOFT` kalır; vurgu italiği tarayıcı eğiltmesi): 507 KB → 118 KB. **Paket bölme**: özellik barrel'larındaki istemci formları `@/features/<x>/forms`'a, Zod'suz ziyaretçi bileşenleri `…/client`'a taşındı; galeri etiketleri Zod'suz `labels.ts`'te. Ziyaretçi sayfalarında Zod yok. **Galeri** ilk ekranda 12 eser + "Daha fazla iş göster" (NFR-07: görsel 394 → 205 KB). **Lighthouse CI** e2e işinde 5 sayfa: erişilebilirlik ≥ 0,95, en iyi uygulama ≥ 0,95, CLS ≤ 0,1, betik ≤ 215 KB (iletişim 250), yazı tipi ≤ 175 KB, görsel ≤ 300 KB, üçüncü taraf 0 hata; performans ≥ 0,9 uyarı. Ölçüm (yerel üretim, mobil benzetim): ana sayfa 69 → 86, galeri 62 → 80–83; hedef 90'a kalan fark çerçeve JS'si (~200 KB gz) ve benzetimdeki geç ilk boyama. Panelde `error.tsx` / `loading.tsx` (iskelet 300 ms sonra), randevu akışında iskelet, ana sayfada "En yakın boş saatler" için bölüm hata sınırı (`catchError`), panel formlarında kaydedilmemiş değişiklik uyarısı | Motion kitaplığı ~30 KB gz ekler; istenen etkiler CSS ile sıfır JS. Puanı en çok düşüren yazı tipi baytları ve formların her sayfaya taşınmasıydı |
| K-44 | 2026-10-22 | Faz 5 denetiminde eksik çıkan P0 **Ayarlar** ekranı (SCR-110, `/panel/ayarlar`, `settings.edit`) eklendi: işletme adı, işletmeci, tanıtım, adres, telefon / WhatsApp (E.164'e çevrilir), e-posta, WhatsApp karşılama mesajı, Instagram (@ olmadan), ana sayfa arama başlığı ve açıklaması. Çalışma saatleri ve randevu kuralları **Müsaitlik**'te, fiyat gösterimi **Hizmetler**'de kalır (her ayar tek yerde); ekran bunlara bağlantı verir. Randevu WhatsApp şablonları kodda sabit kalır, düzenleme P2: fiyat ve kampanya içermeme kuralı (BR-HZM-001, İYS) serbest metinle korunamaz. Paylaşım görseli: `public/og-varsayilan.jpg`, `pageMetadata`'nın varsayılan `og:image` / `twitter:image`'ı (sayfalar kendi `openGraph` nesnesini verdiği için `opengraph-image` dosya kuralı eziliyordu); sitenin yazı tipleriyle `scripts/generate-og-image.mjs` üretir; kendi görseli olan sayfalar (eser, hizmet) onu kullanır | Plan §8 / §12 P0 ekranı hiçbir dilime yazılmamıştı (dilim listesi yalnızca SCR-104'ü içeriyordu). OG görseli yoktu: paylaşımlarda boş kart |
| K-45 | 2026-12-30 | **Konsept "Kobalt Atölye"** K-28'in ("Pastel stüdyo") yerini alır: alçı beyazı + mürekkep, tek pigment kobalt, büyük makro fotoğraf, Bricolage Grotesque + Manrope, 6 px köşe, gölgesiz. Metin ve görsel seçkisi cinsiyetsiz: 8 yeni eser (kobalt french, antrasit, klasik siyah, süt beyazı, doğal ton…), 8 pembe / taşlı eser taslağa çekildi, "Ojesiz bakım manikürü" hizmeti ve "Tırnağın cinsiyeti yok" bölümü eklendi. Demo notu yalnızca şeritte, alt bilgide, yasal metinde ve eserin fotoğraf kaynağı satırında | Kullanıcı: "tema daha unisex olsun, çok dişil duruyor". Rakiplerde pembe / altın hâkim (arastirma §10); nötr zemin + tek güçlü renk hem ayrışır hem işlerin rengini bozmaz |
| K-46 | 2026-12-30 | **Hareket katmanı** iskeletten kuruldu (21-hareket): `src/components/motion/`, `src/lib/{motion,touch-motion,use-tween}.ts`, `src/app/motion.css`; K-43'ün "yalnızca CSS" kararı kalkar. Yeni bağımlılık yalnızca `lenis` (~4 KB). Tercih `localStorage`'da `hareket` anahtarında. Ölçüm (yerel üretim, mobil benzetim): performans 88–92 (önce 80–86); betik 196–203 KB. Lighthouse bütçesi yenilenen 12-performans'a göre 200 → 215 KB (çerçeve tabanı + 50 KB). Müsaitlik hesabı saat dilimi farkını önbelleğe alır: `/randevu` ~1,5 sn → ~0,1 sn | Kullanıcı animasyon istedi; katman hazır, testli ve Motion paketinden hafif |
| K-47 | 2026-12-30 | **İkinci tur kapsamı** REQ-023…033 (D-14…D-16) P1 olarak eklendi; S2 zaman kutusu aşımı kullanıcının "aşırı kapsamlı, tam yetki" isteğiyle onaylı. Ödeme, çok uzman, çok dil, WhatsApp API ve sadakat puanı dışarıda kalır | Rakip analizi (arastirma §10): renk kütüphanesi ve elde deneme Townhouse'da, hediye kartı ve grup Townhouse / Paintbox'ta var; Kadıköy'de hiçbirinde yok. Sadakat puanı hesap gerektirir (Model B) |
| K-48 | 2026-12-30 | `docs/standartlar/` güncel sistemle yenilendi (20-gorsel-kalite, 21-hareket dahil), AGENTS kuralları eşitlendi. Bağımlılıklar yükseltildi (Next 16.5.3, Better Auth 1.7.32, Vitest 5.1.2, Playwright 1.66.1, pnpm 12.19.0), güvenlik açıkları `overrides` ile kapatıldı; `experimental.agentUpgrade: false` (`next dev` AGENTS.md'ye blok eklemesin). Tohum: demo ortamında, panelden dokunulmamış (`updated_at = created_at`) eser, hizmet ve yorumlar kısa adla güncellenir | Eski kopya 20 ve 21'i içermiyordu; CI denetimi ve tarihe bağlı iki test kırılmıştı; üretimdeki demo içeriği `db:reset` olmadan yenilenmeli |
| K-49 | 2026-12-31 | **Betik bütçesi tek:** her herkese açık sayfa ≤ 230 kB (önden yüklenen sayfalar dahil, Lighthouse ölçümü); form sayfalarının ayrı 250 kB'lık bütçesi kalktı. Zod ilk yükten çıktı: şema, forma ilk dokunuşta ayrı parça olarak iner (`useFormCheck`, 12 PF-06). `package.json` → `sideEffects: ["*.css"]`; logo ve pano bağlantısı önden yüklenmez | İletişim 262 → 215 KB, randevu 275 → 209 KB (ölçüm: 390 px, sıkıştırılmış). Yeni araçlar ana sayfaya yük bindirmez: el çizimi sunucudan gelir, kodu istenince iner |
| K-50 | 2027-01-01 | **Rehber kapağı çizimdir:** `guides.cover_design`, Tasarla'nın kodunu taşır (`image_path` yok); panelde Tasarla'daki "Paylaş" bağlantısı yapıştırılır. Yazının adresi ilk başlıktan kurulur ve sonra değişmez | Aynı görselin iki rolde kullanılmaması (20 §5); stok fotoğraf aranmaz, kapaklar sitenin kendi diliyle konuşur |
| K-51 | 2027-01-01 | **Bekleme listesi yalnızca gerçekten dolu günde önerilir:** stüdyo açık, hizmet o güne sığar ama boş başlangıç kalmamıştır (`DayAvailability.full`); kapalı gün sıraya alınmaz. Haber verme yöneticinin elindedir (panel boş saatleri gösterir, WhatsApp mesajı hazırdır); otomatik mesaj yok | WhatsApp API kapsam dışı (K-47); otomatik söz, tek uzmanlı stüdyoda tutulamaz |
| K-52 | 2027-01-01 | **Doğrulanmış yorumun metni değişmez:** yönetici yalnızca gösterir, gizler, sıralar. Tamamlanan randevuda "Yorum iste" yeni bir yönetim bağlantısı üretir (30 gün). Hediye ve grup talepleri ayrı tablo değil, `leads.kind` + `leads.details` | Düzenlenebilen yorum "doğrulanmış" sayılmaz; tek talep kutusu, tek akış |
| K-53 | 2027-01-01 | **Demo verisi yayınla birlikte gelir:** `vercel-build`, migration'dan sonra `pnpm db:seed --deploy` çalıştırır; yalnızca `DEMO_MODE=true` ve Vercel üretim ortamında iş yapar, önizlemede ve gerçek müşteride hiçbir şey yazmaz. Randevular 10 hafta geçmiş + 2 hafta ileri kayan penceredir; randevusu olan güne, panelden değişmiş satıra ve ziyaretçi kaydına dokunulmaz | Canlı demoda yeni bölümler boş kalmaz; üretim kimlik bilgisi geliştirici bilgisayarına inmez |
| K-54 | 2027-01-01 | **Müşteri kartı ve istatistik randevulardan türetilir:** ayrı tablo ve grafik kitaplığı yok. Kişi telefonla birleşir, adreste randevu kimliği taşınır (BR-MST-001). İstatistik yalnızca bitmiş son sekiz haftayı sayar; grafikler sunucuda HTML olarak çizilir, her birinin tablo karşılığı vardır | Ek kişisel veri tutulmaz, eşitleme sorunu doğmaz; yarım hafta düşüş gibi okunmaz; panelin JS'si büyümez |

**Değişiklik kaydı:**

| Tarih | Sürüm | Değişiklik |
|---|---|---|
| 2026-10-16 | v0.1 | İlk plan |
| 2026-10-16 | v0.2 | Onay; kurulum kararları K-16…K-19; P-13…P-15 parametreleri; §10'a Markdown ve panel render satırları |
| 2026-10-17 | v0.3 | D-01a: K-20…K-23; §10'a arayüz bileşenleri ve görsel teslimi satırları |
| 2026-10-17 | v0.4 | D-01b: K-24…K-27; yayın satırı (Git entegrasyonu) |
| 2026-10-22 | v0.5 | Görsel revizyon (K-28): §11 ton, renkler, tipografi, görsel dil; galeri sınıflandırması ve dilim sırası (K-29, K-30) |
| 2026-10-22 | v0.6 | D-02: K-31 (harita worker'ı), K-32 (iletişim formu); §10 harita satırı |
| 2026-10-22 | v0.7 | D-03: K-33; `services` satırı ve P-08 yeri |
| 2026-10-22 | v0.8 | D-04: K-34 (saatlerin tek kaynağı, `business_hours` yok), K-35 (randevu arayüzü, mesaj içeriği); arastirma §9 |
| 2026-10-22 | v0.9 | D-05: K-36 (URL ile ilerleyen akış, onay ekranı = yönetim bağlantısı) |
| 2026-10-22 | v0.10 | D-06: K-37 (erteleme / iptal, takvim dosyaları, yenileme) |
| 2026-10-22 | v0.11 | D-07: K-38 (panel randevu, bağlantı yenileme, şablonlar); randevu sistemi tamam |
| 2026-10-22 | v0.12 | D-09: K-39 (yükleme, depolama, öncesi / sonrası); `media_assets`, `media_files` |
| 2026-10-22 | v0.13 | D-10: K-40 (ana sayfa tamamlama); `testimonials`, `content_blocks.process / hygiene` |
| 2026-10-22 | v0.14 | D-11: K-41 (şemalar, başlık sığdırma, Web Analytics + olaylar, onay kayıtları ekranı), K-42 (`partialPrefetching` kapalı) |
| 2026-10-22 | v0.15 | D-12: K-43 (CSS hareket, yazı tipi, paket bölme, galeri sayfalama, Lighthouse CI, hata / yükleniyor durumları, kaydedilmemiş değişiklik uyarısı) |
| 2026-10-22 | v0.16 | Faz 5: K-44 (Ayarlar ekranı, paylaşım görseli); kalite kapısı raporu |
| 2027-01-01 | v0.20 | D-16: K-54 (müşteriler ve istatistik); kalite raporu ve portfolyo yenilendi |
| 2027-01-01 | v0.19 | D-15: K-50 (rehber kapağı), K-51 (dolu gün), K-52 (yorum, talep türleri), K-53 (yayında tohum); yasal metinler: KVKK 1.1, formlar 1.1, çerez 1.3 |
| 2026-12-30 | v0.18 | D-14: pano düğmesi yer imi oldu; pano öğeleri randevuya not yerine kendi bağlantısıyla eklenir; "Hizmet bul" 1–4 soru; üst menüde SSS yerine Tasarla, SSS alt bilgi ve telefon menüsünde |
| 2026-12-30 | v0.17 | İkinci tur: K-45 (konsept), K-46 (hareket), K-47 (kapsam: REQ-023…033, SCR-018…025, 113…117), K-48 (standartlar, bağımlılıklar) |
