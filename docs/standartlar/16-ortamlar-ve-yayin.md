# Ortamlar ve Yayın

> **Durum:** v1.4 · **Son güncelleme:** 2026-12-23
> **Kararlar:** [Bölüm 10](#10-kararlar)

## 1. Bu belge ne işe yarar

Ortamları, ortam değişkenlerini, veritabanı dallarını, yayın akışını, barındırma seçimini ve **demodan canlıya kod değiştirmeden geçişi** tanımlar.

## 2. Ortamlar

| Ortam | Adres | Veritabanı | `DEMO_MODE` | Amaç |
|---|---|---|---|---|
| Yerel | `localhost:3000` | Docker PostgreSQL | `true` | Geliştirme |
| Önizleme | Vercel PR adresi | Neon dalı (PR başına, demo seed'li) | `true` | PR'ı telefonda denemek, müşteriye göstermek |
| Demo | `{proje}.vercel.app` ya da `demo.{alan}` | Neon `main` dalı (demo projesi) | `true` | Portfolyo, satış görüşmesi |
| Canlı | Müşterinin alan adı | Ayrı Neon projesi (müşterinin hesabı tercih edilir) | `false` | Gerçek kullanım |
| Test (VPS varyantı) | `test.{alan}`, parolalı | Aynı sunucuda ayrı veritabanı | `true` | Canlıya alınacak imajı canlıdan önce denemek; işletme sahibine göstermek |

VPS varyantında PR başına önizleme yoktur; yerine **test ortamı** ve PR'daki ekran görüntüleri kullanılır. Yerel önizlemeyi telefona açan geçici tünel (ör. `cloudflared` hızlı tüneli) SSE gövdesini iletmeyebilir: başlıklar geçtiği için `EventSource` açık görünür ama olay gelmez. Canlı akış tünelde gerçek bir olayla denenir. Yerel e2e çalıştırmak `.next`'i yeniden derler ve aynı klasörden sunulan önizlemeyi bozar; önizleme e2e'den sonra yeniden başlatılır.

Demo ile canlı **aynı kodu** çalıştırır; ayrım yalnızca ortam değişkenleri ve veritabanıdır ([02 §5](02-mimari.md#5-demo-ve-canlı-tek-kod)).

## 3. Ortam değişkenleri

Tümü `src/lib/env.ts`'te Zod ile doğrulanır; `.env.example` açıklamalı listedir ([iskelet](../iskelet/.env.example)).

| Değişken | Ne | Demo | Canlı |
|---|---|---|---|
| `DATABASE_URL` | Havuzlu bağlantı (uygulama) | Neon demo | Neon canlı |
| `DATABASE_URL_UNPOOLED` | Doğrudan bağlantı (migration) | ✓ | ✓ |
| `NEXT_PUBLIC_SITE_URL` | Kanonik adres | Demo adresi | Gerçek alan adı |
| `DEMO_MODE` | Demo davranışları | `true` | `false` |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Kimlik doğrulama | ✓ | Yeni değer |
| `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD` | Seed'deki demo yöneticisi | ✓ | Tanımsız |
| `IP_HASH_SALT` | Onay ve log kayıtlarında IP karması | ✓ | Yeni değer |
| `CRON_SECRET` | Zamanlanmış iş uçları | ✓ | Yeni değer |
| `RESEND_API_KEY`, `EMAIL_FROM` | E-posta | İsteğe bağlı (demo kutusu) | Zorunlu |
| `SMS_*`, `WHATSAPP_*` | [Ö] kanallar | Tanımsız | Gerekirse |
| `BLOB_READ_WRITE_TOKEN` | Dosya depolama | ✓ | ✓ |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | [Ö] bot koruması | — | Gerekirse |
| `SENTRY_DSN` | [Ö] hata izleme | — | S3+ |
| `PAYMENT_*` | Ödeme (K4 paketi) | Test anahtarları | Canlı anahtarlar |

Kural: `DEMO_MODE=false` iken canlı için zorunlu değişkenler (`RESEND_API_KEY` gibi) eksikse uygulama açılmaz (koşullu şema).

## 4. Veritabanı ortamları

- Yerel: `docker-compose.yml` ile PostgreSQL (Neon'daki ana sürümle aynı) + gerekli uzantılar (`btree_gist`, `pg_trgm`).
- Neon: demo ve canlı **ayrı projeler**; canlı müşterinin hesabında ya da devredilebilir projede.
- Önizleme: Vercel–Neon entegrasyonuyla her PR'a dal; dal demo verisinden türetilir ve PR kapanınca silinir.
- `db:reset` yalnızca `DEMO_MODE=true` iken çalışır; canlıda reddedilir.
- **Tohum önbelleği temizlemez.** Tohum `site_settings` gibi önbellekli bir kaydı değiştirirse canlı sayfalar önbellek süresi dolana kadar eskiyi gösterir (Levha: ayarlar `cacheLife("hours")`, yeni telefon ancak bir saat sonra göründü). Tohumdan sonra panelden ilgili bölümü bir kez kaydetmek (`updateTag`) ya da yeniden yayın almak yeterlidir; yayın listesinde bu adım yazılıdır.
- Demo veritabanı her gece sıfırlanır [Ö] (cron → `db:reset`), panelde bunun notu vardır.
- **Uyku (soğuk başlangıç):** Neon'un ücretsiz planında işlem birimi boşta kalınca uykuya geçer ve ilk sorgu onu uyandırır. nail-art-studio'da uzun bir boşluktan sonraki ilk ziyarette canlı bölümler 52 sn gecikti. Demo'da bu kabul edilir; sayfa kabuğu yine de beklemeden açılmalıdır ([12 §4](12-performans.md#4-render-ve-veri)). Canlıda ücretli planda uyku kapatılır ya da en düşük işlem boyutu sabitlenir.

## 5. Yayın akışı

```
dal → PR → CI + Vercel önizleme (Neon dalı: migrate + seed) → kendi kendine inceleme → squash → main
main → Vercel üretim yayını: migrate (yayından önce) → build → yayın → duman testi
```

- **Migration zamanlaması:** S1–S3'te Vercel derleme komutu `pnpm db:migrate && next build` (her ortam kendi veritabanına). Migration'lar geriye uyumlu yazıldığı için ([04 §9](04-veri.md#9-migration)) yeni şema eski kodla da çalışır. S4'te migration ayrı CI işinde, yayın elle onaylı (Vercel "promote").
- **Duman testi:** yayından sonra `/api/health`, ana sayfa, bir form sayfası 200 dönmeli (CI zamanlanmış iş ya da uptime izleyicisi).
- **Geri alma:** kod için Vercel'in anında geri alması; veritabanı için geri değil ileri düzeltme (yeni migration). Veri bozulmasında zamana göre geri yükleme ([11 §12](11-guvenlik.md#12-yedek-ve-geri-dönüş)).
- Canlıya yayın iş saatinde, hafta içi; cuma akşamı büyük yayın yok.

## 6. Vercel ve barındırma

| Durum | Barındırma |
|---|---|
| Demo, portfolyo, kişisel proje | Vercel **Hobby** |
| Müşteri sitesi (ticari kullanım) | Vercel **Pro** (müşterinin hesabı ya da ekip) **veya** alternatif |
| Ödeme / yüksek trafik / uzun süren iş | Pro + gerekirse dış kuyruk |
| Müşteri Vercel istemiyor, düşük bütçe, uzun bağlantı (SSE) ya da yurt içi veri | **VPS varyantı** (§6.1, Docker + Caddy, mavi / yeşil); ya da Cloudflare / Netlify (uyumluluk denenerek) |
| V0 (PHP) | Paylaşımlı hosting |

**Hobby uyarısı:** Vercel Hobby planı yalnızca kişisel, ticari olmayan kullanım içindir. Müşteriye ait ya da gelir getiren bir site Hobby'de yayınlanmaz; bu, plan §20'de ve teklifte açıkça yazılır (Pro'nun aylık ücreti müşteri maliyetine eklenir).

Hobby'de dikkat edilen sınırlar (güncel değerler araştırma fazında kontrol edilir): görsel dönüştürme kotası (ayda 5.000), cron sıklığı (günde bir), fonksiyon süresi, aylık kullanım kotaları. Kota aşımında site durabilir; demo bu nedenle stok görselleri dış CDN'den sunar ([12 §5](12-performans.md#5-görseller)).

Genel ayarlar: fonksiyon bölgesi `fra1`, `vercel.json` → `"regions": ["fra1"]` ile (varsayılan `iad1`'dir; panelden seçilmezse veritabanı Frankfurt'tayken her sorgu okyanusu iki kez geçer, [12 §4](12-performans.md#4-render-ve-veri)); Node sürümü `.nvmrc` ile aynı; önizleme koruması (Vercel Authentication) müşteri projelerinde açık, demo projelerinde kapalı.

**Önizleme ortamı ya çalışır ya kapalıdır.** Gizli değişkenler yalnızca Production'a girilirse her PR'daki Vercel önizlemesi `env.ts` doğrulamasında düşer ve PR'da kalıcı kırmızı bir kontrol olur; kırmızıya alışılınca gerçek hatalar da gözden kaçar. Faz 3'te Preview ortamına değişkenler (ayrı veritabanı dalıyla, OY-05) girilir; girilmeyecekse proje ayarlarında "Ignored Build Step" ile önizleme kapatılır: `if [ "$VERCEL_ENV" = "production" ]; then exit 1; else exit 0; fi`.

**Zamanlanmış işler.** Hobby'de Vercel Cron günde bir kez çalışır. Daha sık işler (SMS hatırlatması, onay süresi dolan talepler) GitHub Actions `schedule` ile `CRON_SECRET`'lı bir uca (`/api/cron/tick`) istek atar; uç tekrar güvenlidir. Özel depoda her koşu en az 1 dakika sayılır: 10 dakikalık bir tetik ayda ~4.300 dakika eder ve ücretsiz 2.000 dakikayı CI'dan önce tüketir. Sıklık × süre kotayla karşılaştırılır; iş gündüz saatlerine sınırlanır (`cron: "*/10 6-21 * * *"`, UTC) ya da olay anında `after()` ile gönderilip zamanlayıcı yalnızca kaçanları toplar.

**Vercel CLI tuzakları** (Nail Art Studios ve Mehmet Elmas, D-024; Kadran, D-095):
- `.vercelignore`'a `tests` yazılmaz: `playwright.config.ts` ve `vitest.config.mts` oradan içe alır, tip denetimi derlemede düşer.
- `vercel link` `.env.local` ve `.gitignore` dosyalarını değiştirebilir; komuttan sonra ikisine bakılır.
- Uzun sunucu işi olan sayfa ve cron `export const maxDuration = 60;` taşır.
- `vercel env pull` hassas değişkenleri boş indirir. Canlı veritabanında komut (tohum, düzeltme) gerekiyorsa yalnızca gereken değişken geçici bir dosyaya çıkarılır, komuttan hemen sonra dosya silinir; değer ekrana ve depoya yazılmaz.
- `vercel blob create-store` gibi komutlar `.env.local`'ı ve `.gitignore`'u değiştirebilir; komuttan önce yedek, sonra `git diff`.
- Git Bash'te yol içeren argümanlar dönüştürülür (`/` → `C:/Program Files/Git/`): `MSYS_NO_PATHCONV=1`. Aynı tuzak `node betik.mjs /` gibi yol parametreli yerel betiklerde de vardır.
- Genel kurulum yoksa `npx -y vercel@latest`.

### 6.1 VPS varyantı: Docker + Caddy

Gerçek bir işletmenin uygulaması uzun bağlantı istiyorsa (SSE, `LISTEN/NOTIFY`), veri yurt içinde kalmalıysa ya da maliyet sabit olmalıysa seçilir. Golden Börekçilik'te (canlı masa takibi, QR menü, panel) bu varyant kullanıldı ve hazır dosyaları [iskelet/deploy-vps](../iskelet/deploy-vps/README.md)'dedir.

**Yığın:** tek sunucu, Docker Compose.
- Veritabanı: PostgreSQL.
- Tek seferlik `migrate` konteyneri.
- İki uygulama yuvası (`app-blue`, `app-green`): Next.js `standalone` imajı, root olmayan kullanıcı, sağlık denetimli.
- Caddy: otomatik HTTPS, sıkıştırma, HSTS, gövde sınırı, erişim logu yok.

**Kurallar:**

- **Ortam başına imaj.** `NEXT_PUBLIC_*` derlemeye yazılır; test ve canlı ayrı etiket alır (`test-<sha>`, `live-<sha>`). Sunucu derleme yapmaz, imajı kayıt defterinden (ör. `ghcr.io`) çeker.
- **Derleme veritabanı okumaz.** Veritabanı okuyan her sayfa ve yol `await connection()` ile istek anına bırakılır ([12 §4](12-performans.md#4-render-ve-veri)).
  - Sayfa ekleyen ya da değiştiren PR birleşmeden önce imaj **veritabanısız** derlenir (`docker build .`).
  - Yerel `pnpm build` geliştirme veritabanı açıkken geçer ve bu hatayı gizler (OY-08).
- **Kesintisiz yayın (`deploy.sh`):** çek → yedekle → migration (hata verirse durur) → boştaki yuvada başlat → `/api/health` sağlıklı olana dek bekle → yeni yuvanın içinde duman testi → eski yuvayı durdur.
  - Son adıma kadar eski yuva hizmettedir; her hata siteyi olduğu gibi bırakır.
  - Duman testi `robots.txt`'nin ortama uygun olduğunu da denetler: canlıda açık, testte kapalı.
- **Geri dönüş:** önceki etiketle `./deploy.sh live-<eski> --no-backup`. Canlıdaki ve geri dönülecek etiket `docs/ilerleme.md`'de yazılı durur.
- **Uzun komut kalıbı:** SSH kopabilir; yayın `nohup … > deploy.log 2>&1 &` ile arka planda çalışır.
  - Kullanıcıya verilen komutlarda `cd` ayrı satırdadır. `cd X && nohup … & tail -f deploy.log` biçiminde `cd` de arka plana gider ve `tail` dosyayı bulamaz.
- **İmajı geliştirici derleyebilir.** GitHub Actions çalışmazsa `scripts/release-image.sh` imajı temiz ve `origin/main`'de olan bir commit'ten, `git archive` ile derler.
  - Yerel klasördeki yok sayılan dosyalar imaja giremez.
- **Sertleştirme:**
  - Ayrı yayın kullanıcısı ve ona ait SSH anahtarı; şifreyle ve root ile giriş kapalı; ayar `sshd -t` ile denetlenmeden servis yeniden başlatılmaz.
  - `ufw` yalnızca 22 / 80 / 443; fail2ban; otomatik güvenlik güncellemeleri.
  - **Docker'ın yayınladığı port `ufw`'yu atlar:** veritabanına ve uygulamaya port verilmez; kurulumdan sonra dışarıdan `nmap` ile denetlenir.
- **Kapasite:** en az 2 vCPU / 4 GB; iki yuva yayın anında birlikte açık durur.
  - Veritabanı konteynerinde `shm_size` (varsayılan 64 MB, paralel rapor sorgularında dolar) ve belleğe uygun `shared_buffers` / `work_mem`.
- **Yedek ([11 §12](11-guvenlik.md#12-yedek-ve-geri-dönüş)):** gecelik `pg_dump` + yüklenen dosyalar, tek arşivde `age` ile şifreli.
  - Gizli anahtar sunucuda durmaz.
  - Sunucu dışı kopya (ör. Backblaze B2, `rclone`); gelmezse haber veren izleyici (healthchecks.io).
  - Aylık geri yükleme provası yeni bir veritabanına yapılır ve kaybolmaması gereken kayıtların sayı / tutar toplamlarını karşılaştırır.
- **Test ortamı aynı sunucuda:** ayrı klasör, `.env`, veritabanı, sırlar ve proje adı; parolalı ve `noindex`.
- **İşletim kitabı:** `docs/runbook.md`'de sunucu kurulumu, her yayın, yedek / prova, yönetici şifresinin sunucudan yenilenmesi ve stres testi kayıtları; kurulum günü bulguları K- kararı olur.

Vercel'e göre fark: önizleme ortamı, anında geri alma ve sıfır bakım yoktur; sertleştirme, yedek, izleme ve güncelleme geliştiricidedir ve teklifte bakım kapsamı olarak yazılır (plan §20).

## 7. Alan adı ve e-posta

- Alan adı müşterinin adına kayıtlı; DNS erişimi müşteride, geliştiriciye yetki verilir.
- `www` → kök (ya da tersi) kalıcı yönlendirme, tek kanonik adres.
- **DNS'e dokunmadan önce bölgenin tamamı dışarıdan kaydedilir** (`dig` ile A, AAAA, MX, TXT, CNAME ve bilinen alt adlar). Panel ekran görüntüsü yetmez: panel yalnızca kendi eklediği kayıtları gösterebilir. Golden'da kayıt firmasının panelinde "DNS bölgesi yönetimi"ni etkinleştirmek alan adını başka ad sunucularına taşıdı ve bölgeyi boşalttı. MX, SPF, DKIM ve A kayıtları düştü, işletmenin e-postası saatlerce kesildi. Kayıtlar eski ad sunucularından okunup geri yazıldı.
- **Yönetici giriş adresi alan adının kendi e-postası olmaz.** DNS ya da barındırma bozulduğunda şifre sıfırlama e-postası da gelmez; işletmenin ayrı bir posta hesabı (ör. Gmail) kullanılır. Giriş adresi panelden değiştirilebilir olmalıdır.
- E-posta gönderimi alt alan adından (`bildirim.{alan}`): SPF, DKIM, DMARC kayıtları; Resend'de doğrulama.
- Yanıt adresi işletmenin gerçek e-postası.
- E-posta sağlayıcısı veriyi nerede tuttuğuna göre seçilir. Resend varsayılandır; verinin AB'de kalması istenirse Brevo (ücretsiz katman günde 300 e-posta) kullanılır. Golden'da yönetici şifre sıfırlama e-postası Brevo'dan gönderildi.
- Alan adında zaten bir SPF kaydı varsa yenisi eklenmez; sağlayıcının `include:` değeri mevcut kayda eklenir.
- Sağlayıcı kurulmadan gönderen adresi dolu bırakılmaz. "İkisi birlikte verilir" kuralı uygulamayı hiç açtırmaz.

## 8. Demodan canlıya geçiş

Kod değişmez; yapılan her şey yapılandırma, içerik ve yasal adımdır. Liste `docs/ilerleme.md`'ye kopyalanır ve işaretlenir:

**Altyapı**
- [ ] Barındırma kararı (Vercel Pro / müşteri hesabı / alternatif) ve hesap devri
- [ ] Canlı Neon projesi (Frankfurt); migration'lar uygulandı; **yalnızca temel seed** (`site_settings`, roller, ilk yönetici); demo verisi yok
- [ ] Veritabanı uykusu kapalı (ücretli plan) ya da soğuk başlangıç süresi ölçüldü ve kabul edildi
- [ ] Ortam değişkenleri canlı değerlerle (yeni gizli anahtarlar; demo anahtarları yeniden kullanılmaz); `DEMO_MODE=false`
- [ ] Alan adı, HTTPS, `www` yönlendirmesi; `NEXT_PUBLIC_SITE_URL`
- [ ] E-posta alan adı doğrulaması; gerçek sağlayıcıyla test gönderimi
- [ ] (Varsa) ödeme sağlayıcısı canlı kip, webhook adresi ve imza anahtarı
- [ ] Yedek, uptime izleme, (S3+) Sentry
- [ ] (VPS) Sunucu sertleştirildi, dışarıdan port taraması yalnızca 22 / 80 / 443; sunucu dışı yedek ve ilk geri yükleme provası yapıldı; `docs/runbook.md` yazıldı
- [ ] (Canlı kullanımlı uygulama) Canlıya çıkacak imajla, sunucu sınırlarında ve gerçek hacimde stres testi ([14 §8](14-test.md#8-hız-hedefleri))

**İçerik**
- [ ] Gerçek firma bilgileri panelden girildi (`site_settings`)
- [ ] Kurgusal metinler, görseller, ekip, yorumlar, referanslar gerçekleriyle değişti ya da kaldırıldı
- [ ] Gerçek görseller orijinal dosyalardan; kabul ölçütleri ve görsel inceleme turu yeniden işletildi ([20 §5, §7](20-gorsel-kalite.md#5-görsel-araştırma-ve-seçim))
- [ ] Görsel lisansları kayıtlı; gerçek kişilerin fotoğrafları için izin alındı
- [ ] Demo şeridi ve "örnek" notları kendiliğinden kalktı (DEMO_MODE) — elle kontrol

**Yasal**
- [ ] Yasal metinler firma bilgileriyle dolduruldu ve hukuk danışmanı onayladı
- [ ] Veri işleyen tablosu kesinleşti; yurt dışı aktarım dayanağı ve (standart sözleşmede) 5 iş günü içinde bildirim
- [ ] Saklama süreleri kesinleşti ve zamanlanmış iş açık
- [ ] (Varsa) İYS, ETBİS, mesafeli satış metinleri

**SEO ve ölçüm**
- [ ] `noindex` kalktı, `robots` açık (canlıda başlık testi)
- [ ] Eski siteden 301 eşlemesi
- [ ] Search Console, Bing Webmaster, site haritası gönderimi; Google İşletme Profili bilgileri NAP ile aynı
- [ ] Analitik ve dönüşüm olayları

**Teslim**
- [ ] Kalite kapıları C bölümü canlı ortamda yeniden işletildi
- [ ] Müşteri yöneticisi hesabı (davetle), 2FA (S3+); demo yöneticisi yok
- [ ] Admin kılavuzu teslim edildi, kısa eğitim yapıldı
- [ ] Bakım ve destek kapsamı yazılı (plan §20)
- [ ] **Anahtar kasası teslimi:** her hesabın (alan adı, sunucu sağlayıcısı, e-posta sağlayıcısı, yedek deposu, izleme, kayıt defteri, Search Console, İşletme Profili) e-postası ve şifresi, kurtarma kodları, yedek şifreleme anahtarı ve SSH anahtarı bir şifre yöneticisi dosyasında (ör. KeePassXC); şifreli iki USB'de, biri işletme sahibinde. Kasa depoya hiçbir zaman girmez. Hangi değerin nerede durduğu kasanın ilk sayfasında yazılıdır
- [ ] Yönetici şifresi unutulursa ne yapılacağı (e-postayla sıfırlama; olmazsa sunucudan) kılavuzda yazılı

## 9. İzleme ve bakım

**Çerçeve güvenlik duyurusu:** Next.js, Better Auth ya da veritabanı sürücüsü için yüksek / kritik açık duyurulursa yayındaki her proje (demo dahil) aynı gün yama dilimine alınır: sürüm yükseltme → `pnpm check` + e2e → yayın. Demo da herkese açık bir sunucudur.

| İş | Sıklık |
|---|---|
| Uptime izleme (ana sayfa + `/api/health`) | Sürekli, 5 dk |
| Hata izleme | Sürekli (S3+) |
| Bağımlılık güncellemeleri | Haftalık Dependabot PR'ları |
| Yedekten geri yükleme denemesi | Aylık (S3+) |
| Search Console ve Core Web Vitals | İlk ay haftalık, sonra aylık |
| Yasal metin ve saklama süreleri gözden geçirme | Yılda bir ya da mevzuat değişince |

## 10. Kararlar

| No | Konu | Karar | Gerekçe |
|---|---|---|---|
| OY-01 | Demo / canlı farkı | Yalnızca ortam değişkeni + veritabanı | Brif: "demo → canlı kod değişmeden". |
| OY-02 | Ticari barındırma | Hobby değil | Vercel Hobby koşulları ticari kullanımı dışlar. |
| OY-03 | Migration zamanı | S1–S3 derleme adımında, S4 ayrı iş | Basitlik ile kontrol dengesi; geriye uyumlu migration şartıyla güvenli. |
| OY-04 | Canlı veritabanı sahipliği | Müşteri hesabı / devredilebilir proje | Teslimden sonra erişim ve faturalama sorunu çıkmaz. |
| OY-05 | Önizleme veritabanı | PR başına Neon dalı | Önizlemede yapılan değişiklik demo verisini bozmaz. |
| OY-06 | Tohum sonrası önbellek | Panelden kaydet ya da yeniden yayın | Tohum etiket güncellemesi yapmaz; Levha'da ayar değişikliği bir saat gecikti (D-055). |
| OY-07 | Uzun bağlantılı / yurt içi verili gerçek işletme | VPS + Docker + Caddy, mavi / yeşil yayın (§6.1) | Sunucusuz fonksiyon kalıcı SSE ve `LISTEN` taşımaz; maliyet sabit; Golden'da canlıda (D-056). |
| OY-08 | Derleme ve veritabanı | Derleme veritabanı okumaz; sayfa değiştiren PR'dan önce veritabanısız imaj derlemesi | Golden'da önbellekli sorgu derlemede çalıştı, `main` yayınlanamadı; yerel derleme açık veritabanıyla geçiyordu (D-057). |
| OY-09 | Test ortamı | Canlıyla aynı sunucuda, ayrı veritabanı ve sırlarla, canlıya çıkacak imajın test kopyası | VPS'te PR önizlemesi yok; işletme sahibi de burada dener (D-056). |

## 11. Değişiklik kaydı

| Tarih | Sürüm | Değişiklik |
|---|---|---|
| 2026-10-16 | v1.0 | İlk sürüm. |
| 2026-10-23 | v1.1 | Neon uykusu (soğuk başlangıç); canlıya geçiş listesine veritabanı uykusu ve gerçek görseller maddeleri. |
| 2026-10-30 | v1.2 | Tohumdan sonra önbellek (OY-06, D-055). |
| 2026-12-23 | v1.3 | VPS varyantı (§6.1, OY-07 – OY-09, `iskelet/deploy-vps`); test ortamı ve tünel notları; e-posta sağlayıcısı seçimi; canlıya geçişte sertleştirme, stres testi ve anahtar kasası teslimi. |
| 2026-12-23 | v1.4 | `vercel.json` bölgesi; önizleme ortamı çalışır ya da kapalı; zamanlanmış işler ve özel depo dakika kotası; Vercel CLI tuzakları (D-024 işlendi) (Mehmet Elmas). |
| 2026-12-30 | v1.5 | Vercel CLI: `.vercelignore` ve `tests`, `maxDuration` (D-095). |
