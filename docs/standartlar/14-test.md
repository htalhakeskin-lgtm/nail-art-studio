# Test

> **Durum:** v1.4 · **Son güncelleme:** 2026-12-23
> **Kararlar:** [Bölüm 10](#10-kararlar)

## 1. Bu belge ne işe yarar

Hangi testin, hangi araçla, hangi seviyede ve hangi değişiklikte yazılacağını tanımlar. Amaç kapsam oranı değil, **kuralların ve kritik akışların bozulmadığının kanıtıdır.**

## 2. Katmanlar

| Katman | Ne sınanır | Araç | Veritabanı | Ne zaman |
|---|---|---|---|---|
| Statik | Tipler, lint, biçim, yasak API'ler | TypeScript, ESLint, Prettier | — | Editör, commit kancası, CI |
| Birim | `domain/` kuralları ve hesaplamalar, `lib/format`, `lib/money`, slug, uygunluk hesabı | Vitest | Yok | Her commit |
| Entegrasyon | Sunucu eylemleri: doğrulama, yetki, sahiplik, kural kodları, kısıtlar, idempotency, kanal çağrısı | Vitest + gerçek PostgreSQL (Docker / CI servisi) | Gerçek, test başına temiz | CI'da her PR |
| Bileşen | Form davranışı, hata gösterimi, boş / yükleniyor durumları | Vitest + Testing Library | — | CI'da her PR |
| Uçtan uca | Demo senaryosu ve kritik akışlar; masaüstü + mobil | Playwright | Gerçek, seed verisiyle | CI'da her PR (Chromium mobil + masaüstü); yayından önce WebKit dahil |
| Mobil taşma | Tüm rotalar, tüm genişlikler ([07 §10](07-mobil.md#10-otomatik-denetim)) | Playwright | Gerçek | e2e ile |
| Erişilebilirlik | Tüm rotalarda ciddi / kritik ihlal | `@axe-core/playwright` | Gerçek | e2e ile |
| Görsel kalite | Görsel keskinliği, kırık görsel, görsel tekrarı ([20 §8](20-gorsel-kalite.md#8-otomatik-denetimler)) | Playwright (`gorsel-kalitesi.spec.ts`) | Gerçek | e2e ile |
| SEO temeli | Her herkese açık rotada title, description, canonical, `og:image`, tek `h1` | Playwright (`seo.spec.ts`) | Gerçek | e2e ile |
| Lighthouse | Ana şablonlarda performans, erişilebilirlik, en iyi uygulamalar | Lighthouse CI (`pnpm lighthouse`) | Gerçek | CI'da her PR |
| Görsel / portfolyo | Ekran görüntüleri | Playwright | Gerçek | `pnpm screenshots` (elle) |

Dağılım yön göstericidir: hataların çoğu parçaların birleştiği yerde çıktığı için ağırlık **entegrasyon** testlerindedir; birim testleri hesaplama ve kurallarda yoğunlaşır; e2e az ve kritiktir.

## 3. Seviyeye göre en az testler

| Seviye | En az |
|---|---|
| S1 | `lib/format` birim testleri (iskeletle gelir) · her form için bir e2e (gönder → kayıt panelde görünür) · tüm rotalar için mobil taşma + axe · yasal sayfalar ve 404 duman testi · güvenlik başlıkları testi |
| S2 | S1 + her iş kuralı (BR) için birim / entegrasyon testi · panel eylemleri için yetki testi (anonim reddedilir) · demo senaryosu e2e · kontrast testi |
| S3 | S2 + her korumalı eylemde "yanlış rol" ve "başkasının kaydı" testleri · eşzamanlı düzenleme (`conflict`) · migration testi (boş veritabanına baştan uygulanır) · kısıt → kural kodu eşleme testi · içe / dışa aktarma |
| S4 | S3 + ödeme akışı (test kipinde, webhook idempotency dahil) · stok / kontenjan yarış testi · e-posta şablonlarının render testi · yük testi [Ö] (ana sayfa ve arama) |

## 4. Hangi değişiklik hangi testi ister

| Değişiklik | En az bu testler |
|---|---|
| Kısıt kuralı (BR, "olmaz") | İhlal eden ve etmeyen durum; eylemin kural koduyla `fail` döndüğü entegrasyon testi. Veritabanı kısıtıyla da korunuyorsa ihlalin aynı koda çevrildiği test. |
| Hesaplama kuralı (fiyat, süre, uygunluk, puan) | Plandaki örneklerle tablo biçimli birim testi (`it.each`); sınırlar (sıfır, eşitlik, aralık ucu, gün sonu, ay sonu). |
| Durum geçişi | İzinli geçiş, izinsiz başlangıç durumundan ret, iki kez geçiş denemesi (koşullu güncelleme). |
| Yetki / sahiplik | İzinli rol başarılı; diğer roller `forbidden`; başka kullanıcının kaydı `notFound` (varlığı açığa vurmadan). |
| Yeni sunucu eylemi | Başarılı yol, doğrulama hatası (alan hataları dönüyor), yetki, hız sınırı (en az bir eylem için), tekrar gönderim. |
| Yeni herkese açık sayfa | `tests/e2e/routes.ts`'e ekleme (taşma + axe otomatik), meta ve JSON-LD duman testi. |
| Yeni form | e2e: doldur → gönder → teşekkür ekranı → panelde kayıt → demo kutusunda bildirim. Mobil projede. |
| Migration | Boş veritabanına tüm migration'lar + seed çalışır (CI'da her PR). Veri dönüştüren migration için eski veriyle ayrı test. |
| Zamanlanmış iş | Sahte "şimdi" ile doğrudan çağrı, etkisi ve ikinci çalıştırmanın etkisizliği. |
| Ekran | Kullanıcının göreceği davranış: doğrulama mesajı, sunucu hatasının alanda gösterimi, boş ve yükleniyor durumu. |
| Hata düzeltmesi | Önce hatayı üreten test, sonra düzeltme. |
| Biçimlendirme / Türkçe metin işleme | `tr-TR` örnekleriyle birim testi ("İstanbul", "ışık", "1.234,56 ₺"). |

## 5. Yazım kuralları

- Test adı kural numarasıyla başlar ve davranışı söyler: `"BR-RND-003: rejects a second booking for the same staff and time"`.
- Testin üç bölümü görünür: hazırla, çalıştır, doğrula.
- Her test kendi verisini kurar (`build*` yardımcıları: `buildAppointment({ startsAt })`); ortak, değiştirilebilir başlangıç verisine güvenilmez. e2e testleri seed verisini kullanır ve onu değiştiriyorsa kendi kaydını oluşturur.
- **Entegrasyon testi tohuma dayanmaz.** CI veritabanı tohumsuzdur: test, kullandığı referans kaydı (hizmet, ayar satırı, şablon) kendisi oluşturur (`onConflictDoNothing`). Levha'da tohumdaki bir hizmete dayanan test yerelde geçti, yalnızca CI'da düştü (D-049).
- **Sabit değer yerine kaynağı oku.** İçerik sürümü, fiyat, ayar gibi değişebilen değerler testte elle yazılmaz; testin kaynağı (dosyanın ön bilgisi, `site-defaults`) okunur. Levha'da yasal metin 1.1'e geçince "Sürüm 1.0" bekleyen e2e düştü.
- **Tohum ya da içerik değişince tam paket.** Tohum, sürüm ya da paylaşılan içerik değişen PR'da yerelde grep'le seçilmiş alt küme yetmez; tam e2e paketi koşulur (yoğun veri, boş veride saklı arayüz kusurlarını açığa çıkarır).
- **Paralel testlerde temizlik:** testler paralel koşar (Vitest dosyaları, Playwright işçileri). Bu yüzden bir test paylaşılan tabloyu `TRUNCATE` etmez ve başkasının kaydını silmez; yalnızca kendi oluşturduğu kayıtları kimlikleriyle siler (`afterEach`). Çakışabilecek kaynaklar işçiye göre ayrılır: benzersiz e-posta / kod son eki (`testInfo.workerIndex` + rastgele), randevu testinde işçiye özel personel ya da gün (`gün = 7 + workerIndex`). Böylece dışlama kısıtı (23P01) iki testin aynı saati almasıyla düşmez.
- Zaman: alan kodu `now` parametresi alır; testlerde sabit bir an (`2026-03-16T09:00:00+03:00`, Pazartesi). Gün, ay ve yıl sınırları ayrıca sınanır.
- **Zaman penceresiyle sorgulanan kolon eylemin saatinden yazılır.** `vi.setSystemTime` veritabanının `now()` varsayılanını değiştirmez; "son 10 dakikada gönderilen kod" gibi pencereler testte sessizce boş döner. Kolon `ctx.now`'dan yazılınca kod ve test tek saate bağlanır.
- **e2e'de sunucunun saati sahtelenemez.** Tarayıcı saati (`page.clock`) sunucudaki "şimdi"yi değiştirmez. Bu yüzden e2e testi "bugün" ya da "yarın"a bağlı bir sonuç beklemez; en az 7 gün sonrasındaki bir iş gününü seçer ya da beklenen değeri sayfanın kendi gösterdiği veriden okur. nail-art-studio'da bir randevu testi yalnızca gündüz koşulunca düşüyordu: o saatten sonraki boş saatler tükeniyordu.
- Kültür: Vitest `TZ=Europe/Istanbul` ve `LANG=tr_TR.UTF-8` ile çalışır; Playwright `locale: "tr-TR"`, `timezoneId: "Europe/Istanbul"`.
- Seçiciler: `getByRole`, `getByLabel`, `getByText`; `data-testid` yalnızca başka yol yoksa. CSS sınıfıyla seçim yapılmaz.
- **`getByRole` adı alt dize olarak, büyük / küçük harfe bakmadan eşler.** Aynı ekranda iki düğme aynı kelimeyi taşıyabiliyorsa ("Kaydet" ve "Sırayı kaydet") `exact: true` kullanılır. Yeni düğme eski bir testi bu yüzden düşürebilir; düğmenin adı ekranda tekil yapılır.
- **Next 16 önceki sayfaları gizli tutar (Activity).** Görünürlük beklentisi `filter({ visible: true })` ile; istemcide gizlenen içeriğin gerçekten görünmediği ayrıca sınanır.
- Sabit bekleme (`waitForTimeout`) yok; Playwright'ın otomatik beklemesi ve `expect(...).toBeVisible()`.
- **Adım adım akışta önce yeni adımı bekle.** `click()` sonrası `page.url()` gezinme bitmeden eski adresi verir; "sonraki adımdaki ilk bağlantı" seçicisi de sayfa değişmeden özet kutusundaki "Değiştir"e tıklayabilir. Yeni adımın bir öğesi (ya da `toHaveURL`) beklenir, seçici adımın kendi bölgesine daraltılır.
- **Yeni bağlam projenin ayarlarını devralır.** `browser.newContext()` base URL'yi ve oturumu (`storageState`) alır; başka kullanıcıyla girmek için `storageState: { cookies: [], origins: [] }` verilir. Görünüm genişliği `newPage({ viewport })` ile değil bağlama verilir.
- **"Ağ yavaş" açıklaması yeniden üretilmeden kabul edilmez (TS-12).** Zaman aşımında önce bekleyen istekler listelenir (`request` / `requestfinished`). Mehmet Elmas'ta görsel testinin zaman aşımı "CDN yavaş" sanıldı; gerçek neden, `display: none` ile gizlenen `loading="lazy"` görseldi: hiç yüklenmiyor, `img.decode()` sonsuza dek bekliyordu. "load / decode bekle" yardımcıları kutusu olmayan (görünmeyen) öğeleri süzer.
- **Grafik ve rapor görüntüyle de denetlenir.** Testler geçerken haftalık kovası baştan sayılan grafiğin son kovası tek gün kalıyor ve çizgi sonda sıfıra çakılıyordu; 1440 ekran görüntüsünde göründü.
- **Oturumlu panel duman testi** (her panel ekranını açan tek test, `auth.setup.ts` + `storageState`) iskelettedir. Yalnızca çalışma anında düşen hatalar (Better Auth ek alanının `text` kolonunu `uuid` ile birleştirmek: `uuid = text`) typecheck'ten geçer, bu testte düşer.
- Dış servisler (e-posta, SMS, ödeme) testte demo kutusuna yazar; doğrulama demo kutusundan yapılır. Ağ çağrısı gerekiyorsa MSW ile.

## 6. Entegrasyon testi kurulumu

- Yerelde `docker compose up -d` ile gelen PostgreSQL'de ayrı `*_test` veritabanı; CI'da servis konteyneri.
- Test başlangıcında migration'lar uygulanır. Her test kendi işlemi içinde çalışır ve geri alınır; işlem kullanılamıyorsa yalnızca kendi kayıtlarını siler. Toplu `TRUNCATE` yalnızca tüm koşunun başında, tek bir global kurulum adımında yapılır (Vitest `globalSetup`).
- Sunucu eylemi doğrudan çağrılır; oturum sahte bağlamla verilir (`withSession({ role: "staff" })`).
- Next'in `loadEnvConfig`'i test modunda `.env.local`'ı okumaz. Entegrasyon testleri CI'daki gibi sahte ama geçerli ortam değerleriyle (`vitest.config.mts` → `test.env`, `NEXT_PUBLIC_SITE_URL` dahil) ve ayrı `app_test` veritabanıyla koşar; `tests/integration/global-setup.ts` veritabanını oluşturur ve migration'ları uygular, `fixtures.ts` kayıtları kimlikle temizler.

- **Playwright `webServer`:** `pnpm start` sarmalayıcısı Linux CI'da sunucuyu açık bırakıp işi zaman aşımına kadar asar (Windows'ta görünmez). Sunucu `node node_modules/next/dist/bin/next start` ile başlatılır.
- **Yerel e2e `.next`'i yeniden derler.** Aynı klasörden sunulan bir önizleme (tünel) bozulur; önizleme e2e'den sonra yeniden başlatılır ([16 §2](16-ortamlar-ve-yayin.md#2-ortamlar)).

## 7. Kararsız testler

- Birim ve entegrasyon testleri tekrar edilmez; düşen test gerçek sorundur.
- e2e CI'da en fazla 1 tekrar; tekrarla geçen test raporda "kararsız" görünür ve issue açılır.
- Kararsız test ya hemen düzeltilir ya da `test.fixme` + issue numarasıyla en fazla 2 hafta karantinaya alınır.
- Yerelde geçen ama CI'da düşen e2e çoğunlukla paralel testlerin yan etkisine dayanır. Önce test tek başına çalıştırılıp CI koşulu yeniden üretilir.
- **Yerel hız sınırı tablosu tekrar koşuları düşürür.** Aynı makineden art arda koşulan e2e, `action_rate_limits` gibi tablolarda "Çok fazla deneme" alır. Yerelde tam koşudan önce tablo temizlenir; CI her koşuda boş veritabanıyla başlar.
- **Tam e2e portfolyo görüntülerinin üstüne yazar.** Ekran görüntüsü testi tam pakette koşarsa yerel test verisiyle `portfolyo/screenshot/`'u değiştirir; koşudan sonra `git checkout -- portfolyo/screenshot` ya da test yalnızca `pnpm screenshots` ile koşar.
- CI'ı bekleyen döngü `gh pr checks` çıkış koduna güvenmez: başarısız bir kontrolde komut 1 döner ve `until gh pr checks …` biçimindeki döngü sonsuza dek bekler. Döngü `out=$(gh pr checks N 2>/dev/null || true)` ile durumu metinden okur.

## 8. Hız hedefleri

| Katman | Hedef |
|---|---|
| Birim (tümü) | < 30 sn |
| Entegrasyon (tümü) | < 3 dk |
| e2e (PR'daki set) | < 6 dk |
| PR hattının tamamı | < 10 dk |

Özel depoda GitHub koşucusu 2 vCPU'dur ve Playwright'ın varsayılanı (çekirdeklerin yarısı) tek işçidir: Mehmet Elmas'ta 568 test 20 dakikaya sığmadı. İskelet CI'da `workers: 2`, satır başına bir test yazan `list` raporlayıcısı (asılı kalan test logda adıyla görünür) ve iş zaman aşımından kısa `globalTimeout` kullanır. e2e hedefi aşarsa paket projelere bölünür (`--shard`) ya da PR'da yalnızca mobil + panel koşar, masaüstü zamanlanmış işe kalır.

**Yük ve stres testi (canlı kullanımlı uygulama, S3+ ya da işletme içi araç):**

- Canlıya çıkacak imajın kendisiyle, sunucununkiyle aynı CPU ve bellek sınırında çalıştırılır.
- Veri gerçek bir yılın hacminde ya da iki katında olur: tohum sabit desenle çoğaltılır.
- Senaryolar gerçek kullanımı izler (ör. günde 300 müşteri, aynı anda 8 personel cihazı).
- k6 aynı Docker ağında çalışır. Sonuç ve bulgular `docs/runbook.md`'deki tabloya yazılır, düzeltmeler K- kararı olur.

Golden Börekçilik'te bu test şunları yayından önce buldu:
- canlı imajın derlenmesini engelleyen, derlemede veritabanı okuyan bir sayfa;
- `/dev/shm` sınırı;
- "değişiklik yok" yazmalarının hata vermesi;
- bildirim kotası.

## 9. Kod kapsamı

Kapsam ölçülür ve CI özetinde görünür ama **birleştirmeyi engelleyen bir eşik değildir**. Yerine iki kapı vardır: §4 matrisi ve kural izlenebilirliği (plandaki her BR için en az bir test; test adındaki numarayla aranır). `domain/` klasörlerinde %90 üstü beklenir.

## 10. Kararlar

| No | Konu | Karar | Gerekçe |
|---|---|---|---|
| TS-01 | Ağırlık | Entegrasyon ağırlıklı | ERP testing.md; hatalar birleşim yerlerinde. |
| TS-02 | Veritabanı | Gerçek PostgreSQL, sahte nesne yok | Kısıtlar ve dışlama kısıtı ancak gerçek veritabanında sınanır. |
| TS-03 | Mobil | Her e2e'de mobil proje + taşma testi | Mobil [Z]. |
| TS-04 | Kapsam eşiği | Yok; matris + izlenebilirlik | Oran hedefi anlamsız test üretir. |
| TS-05 | Kültür | Testler `tr-TR` ve `Europe/Istanbul` | Türkçe harf ve saat dilimi hatalarını yakalayan son katman. |
| TS-06 | Paralel temizlik | Test yalnızca kendi kaydını siler; çakışan kaynak işçiye göre ayrılır | nail-art-studio derslerinin en etkili önerilerinden biri; ortak temizlik paralel koşuda başka testin verisini silebilir, ortak kaynak (aynı personel + saat) kısıt hatası üretir. |
| TS-07 | e2e ve zaman | "Bugün"e bağlı beklenti yok | Sunucu saati sahtelenemez; nail-art-studio'da gündüz düşen randevu testi. |
| TS-08 | Tohumsuz entegrasyon | Test referans kaydını kendisi kurar | CI veritabanı boş; Levha'da yalnızca CI'da düşen test (D-049). |
| TS-10 | Stres testi | Canlı imaj + sunucu sınırları + gerçek hacim, canlıya geçişten önce | Golden'da dört ayrı yayın engelini önceden yakaladı (D-063). |
| TS-11 | Rol seçicisi | Çakışabilen adlarda `exact: true`; düğme adı ekranda tekil | Golden'da yeni "Sırayı kaydet" düğmesi eski "Kaydet" testini düşürdü (D-064). |
| TS-12 | Zaman aşımı teşhisi | Bekleyen istek listesi; "ağ yavaş" yerel kaynakla yeniden üretilmeden kabul edilmez | Mehmet Elmas'ta iki tur yanlış teşhis; neden gizli tembel görseldi (D-076). |
| TS-09 | Değişen değerler | Kaynaktan okunur; tohum / içerik değişince tam e2e | Levha'da sabit sürüm beklentisi ve yoğun veriyle görünen takvim kusuru (D-047). |

## 11. Değişiklik kaydı

| Tarih | Sürüm | Değişiklik |
|---|---|---|
| 2026-10-16 | v1.0 | İlk sürüm. |
| 2026-10-23 | v1.1 | Paralel temizlik ve e2e zaman kuralları (TS-06, TS-07); görsel kalite, SEO ve Lighthouse katmanları. |
| 2026-10-30 | v1.2 | Tohumsuz entegrasyon (TS-08); değişen değerler kaynaktan, tohum değişince tam paket (TS-09). |
| 2026-12-23 | v1.3 | `getByRole` alt dize eşlemesi, Activity, `webServer`, yerel e2e ve önizleme, `gh pr checks` döngüsü; yük ve stres testi (TS-10, TS-11). |
| 2026-12-23 | v1.4 | Mehmet Elmas: zaman penceresi `ctx.now`'dan, adım adım akışta bekleme, yeni bağlamın devraldıkları, zaman aşımı teşhisi (TS-12), grafik görüntüyle, oturumlu panel duman testi, test ortam değerleri ve `app_test` kurulumu, yerel hız sınırı ve portfolyo görüntüleri, özel depoda işçi sayısı. |
