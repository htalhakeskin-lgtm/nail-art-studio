# 21 · Hareket ve etkileşim

> **Sürüm:** v1.0 · **Son güncelleme:** 2026-12-30 · **Durum:** Yürürlükte

## 1. Bu belge ne işe yarar

Her sitenin canlı hissettirmesini sağlar: sayfalar birbirine geçer, bölümler gelir, **basılan ve seçilen her şey yanıt verir**. Kullanıcı isteğidir ve her projede zorunludur [Z]. Kod iskelette hazırdır; projede yalnızca konsepte uyarlanır. Kapsamı büyütmez: yeni özellik, tablo ya da ağır kütüphane getirmez.

Hareketin türü konseptten gelir. Aynı katman her projede farklı görünmelidir: kadran konseptinde ibre savrulur, kâğıt konseptinde sayfa açılır, sakin bir klinikte her şey kısa ve yumuşaktır.

## 2. Katmanlar

| Katman | Ne yapar | Seviye | İskelet |
|---|---|---|---|
| 1 Denetimler | Basma, seçme, işaretleme, açma, hata ve bekleme yanıtı (§4) | Tümü [Z] | `lib/touch-motion.ts`, `motion.css` §1 |
| 2 İlk ekran | Başlık kelime kelime, açıklama ve düğmeler sırayla | Tümü [Z] | `split-text.tsx`, `.enter`, `.enter-lead` |
| 3 Bölümler | Görünürken bir kez, sırayla | Tümü [Z] | `data-reveal`, `data-stagger` |
| 4 Sayfa geçişi | Eski sayfa kalkar, yenisi yükselir; görsel listeden ayrıntıya uçar | Tümü [Z] | `page-transition.tsx`, `template.tsx` |
| 5 İmza sahne | Konsepti anlatan **tek** büyük hareket: kaydırmayla ilerleyen süreç, çizilen grafik, canlı nesne | S2+ [Ö], S3+ [Z] | Projeye özgü |
| 6 Fare | Mıknatıslı düğme, eğilen kart, yumuşak kaydırma | S2+ [Ö] | `data-magnetic`, `data-tilt`, `<MotionRuntime smooth />` |
| Panel | Aynı el, daha kısa: 420–460 ms giriş, kayan menü işareti, sayarak gelen rakam | Paneli olan | `.panel-page` |

## 3. Kurulum

1. `globals.css`: `@import "tailwindcss";` satırından sonra `@import "./motion.css";`.
2. Kök ya da bölüm yerleşimi: `<html suppressHydrationWarning>`; gövdenin başında `<MotionScript />` (panelde CSP `nonce` ile), sonunda `<MotionRuntime smooth />` (panelde `smooth` yok) ve `<MotionOffer />`; alt bilgide `<MotionSwitch />`.
3. Her bölümün `template.tsx` dosyası: `export { PageTransition as default } from "@/components/motion/page-transition";`. Listesi ve ayrıntısı olan bölüme de ayrı `template.tsx` konur; kök şablon iç gezinmede yeniden kurulmaz.
4. `motion.css` başındaki dört değer konsepte göre ayarlanır: `--ease-move` (karakter), `--rise` (mesafe), `--tap` (ışık), `--fill` (düğme dolgusu). Dolu düğme kendi `--tap` rengini verir; yoksa halka zeminle aynı renkte kalıp görünmez.
5. Çerez politikasına `hareket` anahtarı yazılır (işlevsel, `localStorage`, yalnızca ziyaretçi seçim yapınca).
6. Plan §11.7'ye konseptin hareket dili ve imza sahnesi yazılır.

## 4. Denetimlerin yanıtı

Tek bir dinleyici bütün sayfayı kapsar; bileşene kod yazılmaz, yeni eklenen denetim unutulmaz.

| An | Yanıt |
|---|---|
| Basma | Denetim parmağın altında esner (`scale`) |
| Tıklama, Enter | Dokunulan noktadan halka yayılır; klavyede ortadan |
| Seçme (`aria-pressed`, `aria-current`, `aria-checked`) | Seçilen yerine oturur; çerçeve eski seçimden yenisine gider |
| Onay kutusu | Tik çizilir, kaldırınca silinir |
| Liste (`select`) | Yeni değer yükselir; kilidi açılan liste kendini belli eder |
| Açılan bölüm, diyalog, menü | Kayarak gelir (`details`, `dialog`, `popover`) |
| Hatalı alan (`aria-invalid`) | Alan hafifçe sallanır; mesaj yine yazıyla durur |
| Gönderme (`data-pending`) | Düğmenin altında çizgi koşar |
| Fareyle üzerine gelme | Düğme soldan dolar, simge işini gösterir (ok ilerler, artı döner), kart kalkar |
| Klavye odağı | Çerçeve dışarıdan yerine oturur |

**Şartlar:**
- Durum gerçek `aria-*` niteliğiyle verilir. Yalnızca sınıf değiştiren seçim ne ekran okuyucuya ne bu katmana görünür.
- Birbirinin yerine geçen seçenekler `role="group"`, `fieldset`, `ul` ya da `nav` içinde durur; çerçeve ancak grup içinde yolculuk eder.
- Denetimde `transition-colors` kullanılmaz, basma hareketini siler. Yerine `.press`.
- Hareket hiçbir işi geciktirmez: eylem tıklandığı anda başlar, animasyon üstünde oynar.
- Efekt katmanı `aria-hidden`, `pointer-events: none` ve iş bitince DOM'dan kalkar.

## 5. Kurallar

| No | Kural |
|---|---|
| HR-01 | Canlandırılan özellik `transform`, `translate`, `scale`, `rotate`, `opacity`. Küçük alanda `clip-path`, `stroke-dashoffset` ve renk geçişi de olur. Düzen kaydıran özellik (width, height, top, margin) olmaz. |
| HR-02 | Her düğme, liste, açılır başlık ve onay satırı basmaya yanıt verir; `interaction.spec.ts` her sayfada denetler. |
| HR-03 | Süreler: basma 150–250 ms, seçme 400–650 ms, giriş 700–1.000 ms, imza sahne serbest. Panelde giriş en çok 460 ms. Aynı anda gelenlerin arası 30–90 ms, toplam gecikme en çok 0,7 sn. |
| HR-04 | **İlk ekranın en büyük metni solarak gelmez**, yalnızca kayar (`.enter-lead`). Solan metin, animasyon bitene kadar "görünmemiş" sayılır: LCP 3,9 sn'den 2,4 sn'ye bu değişiklikle indi. |
| HR-05 | Betik gelmezse hiçbir şey gizli kalmaz: gizleme yalnızca `data-motion="full"` iken geçerlidir, dört saniyede açılmayan sayfa her şeyi gösterir. Yazdırmada giriş gizlemesi yoktur. |
| HR-06 | Cihaz "az hareket" istiyorsa site sakin açılır: yolculuk yok, kısa solma var. Bir kez, küçük bir şeritle "Sitede aç" önerilir; alt bilgideki düğme her zaman çalışır; `?hareket=acik` bağlantısı açık başlatır. |
| HR-07 | 5 saniyeden uzun süren her hareket durdurulabilir (WCAG 2.2.2). Büyük sahne ekran dışında ve sekme arkadayken durur. |
| HR-08 | Bir ekranda tek büyük sahne (GK-18). Denetim yanıtları ve girişler bu sayıya girmez. |
| HR-09 | Yumuşak kaydırma ve fareye eğilme yalnızca `pointer: fine` cihazda; dokunmatikte cihazın kendi kaydırması kalır. |
| HR-10 | Etkileşim katmanı ve Lenis ilk yüke girmez, sayfa hazır olunca ayrı parça olarak iner. JS bütçesi [12 §3](12-performans.md#3-bütçeler) aynen geçerlidir. |

## 6. "Animasyon görünmüyor" denirse

Önce kod değil cihaz: tarayıcıda `matchMedia("(prefers-reduced-motion: reduce)").matches`. Windows'ta Ayarlar → Erişilebilirlik → Görsel efektler → Animasyon efektleri kapalıysa her site hareketsiz görünür; sahibi çoğu zaman farkında değildir. Gösterimde müşteriye `?hareket=acik` bağlantısı verilir, kullanıcının sistem ayarı değiştirilmez.

## 7. Test ve inceleme

| Konu | Nasıl |
|---|---|
| Kapsama | `interaction.spec.ts`: her sayfada yanıtsız denetim yok; halka çizilir ve silinir; sakin kipte yolculuk yok; JS'siz sayfada gizli öğe yok |
| Kontrast | axe, girişler bittikten sonra çalışır. Beklemenin üst sınırı olur (2,5 sn): kapalı `details` içindeki animasyon hiç bitmez |
| Görünüm | Script animasyonları 8 kat yavaşlatılıp (`Element.prototype.animate` sarmalanır) ara kare görüntüsü alınır ve bakılır. Beyaz düğmede beyaz halka ancak böyle görüldü |
| Hız | Yavaş telefon benzetimi (1,6 Mbit, 4× işlemci): LCP ≤ 2,5 sn, kayma ≤ 0,1 |

## 8. Tuzaklar

- Next.js önceki sayfayı gizli tutar (Activity). `body:has(.tema)` gibi seçiciler gizli sayfayı da görür; panel siyah zeminle açıldı. Seçici `:not([style*="display"])` ile daraltılır.
- Ayrıntı sayfasına uçan öğeye ayrıca giriş animasyonu verilmez; ikisi üst üste binince öğe soluk kalır.
- Mıknatıslı düğme `transform`'u satır içinde taşır; basma bu yüzden `scale` özelliğiyle yapılır.
- `<dialog>` ve `popover` sayfanın üst katmanındadır; halka `body`'ye eklenirse arkalarında kalır.
- Sunucuda ve hidrasyonda hareket açık varsayılır; `data-motion` ilk boyamadan önce betikle yazılır, bu yüzden `<html>` üzerinde `suppressHydrationWarning` gerekir.

## 9. Kararlar

| No | Konu | Karar | Gerekçe |
|---|---|---|---|
| HK-01 | Zorunluluk | Katman 1–4 her projede | Kullanıcı isteği (2026-12-30): "her sitemde olsun, tıkladığım ve seçtiğim her şey hareketli olsun". |
| HK-02 | Yöntem | Sayfa başına tek dinleyici + nitelikler; bileşene kod yok | Tek tek süslenen düğmelerden biri hep unutuluyordu; test de tek kuralı denetliyor. **[+]** |
| HK-03 | Kütüphane | CSS + Web Animations + React `ViewTransition`; yalnızca Lenis eklenir | Bütçe. Motion, sürükleme ya da yay fiziği gerekirse. |
| HK-04 | Azaltılmış hareket | Cihaz tercihi + sitede görünür açma yolu | Tercih çoğu zaman bilinmeden açık; saygı duyulur ama ziyaretçi seçebilir. **[+]** |

## 10. Değişiklik kaydı

| Tarih | Sürüm | Değişiklik |
|---|---|---|
| 2026-12-30 | v1.0 | İlk sürüm (Kadran Oto Yazılım; ilham Mehmet Elmas Erkek Berberi). |
