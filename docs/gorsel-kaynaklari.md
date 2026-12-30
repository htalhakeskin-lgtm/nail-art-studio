# Görsel Kaynakları

> Standart: [17-icerik-ve-demo-verisi §5](standartlar/17-icerik-ve-demo-verisi.md#5-görseller) · Kayıt kaynağı: `src/content/demo-images.ts` · Üretim: `pnpm tsx scripts/images/build-demo-images.ts <indirme-klasörü>` (`<klasör>/<pexels-no>/original.jpg`)

Kaynağı belirsiz görsel kullanılmaz. Galeri eserleri bu görsellerden `scripts/seed.ts` ile üretilir (`src/content/gallery.ts`); eser sayfasında "Temsilî görsel" notu ve fotoğrafçı bağlantısı görünür. Buradaki her görsel **temsilîdir**: Bahadır Karasu'nun işi ya da eli olarak sunulmaz; sitede "Görseller temsilîdir" notu bulunur. Canlıya geçişte izinli gerçek fotoğraflarla değiştirilir (Q-02, BR-GLR-003).

## Kurallar

- **Lisans:** [Pexels Lisansı](https://www.pexels.com/license/): ticari kullanım serbest, atıf zorunlu değil; tek başına satılamaz, kişiyi onaylıyormuş gibi gösterilemez. Kaynak sayfa ve fotoğrafçı yine de kaydedilir.
- **Pinterest kullanılmaz (K-28):** Pinterest bir kaynak değil, başkalarının paylaşımlarını toplayan bir pano; görsellerin lisansı yok ve başka sanatçıların işi. Bahadır Karasu'nun sitesinde başkasının tırnak tasarımı onun işi gibi görünür (RSK-01). Gerçek işler, yayın izniyle panelden eklenir (D-09).
- **İçerik:** yüz yok, okunabilir marka logosu yok, tanınabilir kişi yok.
- **Dosyalar:** `public/demo/<ad>-{480,960,1600}.webp`, kaynaktan büyütülmez, EXIF / XMP silinir. Özgün dosyalar depoya girmez.
- **İndirme:** `https://images.pexels.com/photos/<no>/pexels-photo-<no>.jpeg?auto=compress&cs=tinysrgb&w=2000` (filigransız). Fotoğrafçı adı sayfadaki `ImageObject` JSON-LD'sinin `creator.name` alanından okunur.

## Kayıt

| Dosya | Nerede | Kaynak sayfa | Fotoğrafçı | Kırpma | Alt metin |
|---|---|---|---|---|---|
| `herkes-siyah-kazak` | Ana sayfa "Tırnağın cinsiyeti yok" | [Pexels 8259481](https://www.pexels.com/photo/a-person-in-black-long-sleeve-shirt-with-black-nail-polish-8259481/) | Valeriia Miller | 1600×1067, centre | Siyah kazaklı bir el; siyah ojeli kısa tırnaklar ve gümüş yüzükler, açık gri fon |
| `hakkinda-masa` | Hakkında | [Pexels 3997390](https://www.pexels.com/photo/person-wearing-black-gloves-making-nails-3997390/) | cottonbro studio | 1600×2000, centre | Siyah eldivenli eller masada çalışıyor; yanda renk kartelası ve lamba |
| `hakkinda-firca` | Ana sayfa "Stüdyo", Hakkında | [Pexels 3997385](https://www.pexels.com/photo/person-in-black-leather-gloves-holding-red-and-black-tool-3997385/) | cottonbro studio | 1600×2000, centre | Siyah eldivenli el ince fırçayla tırnağa renk sürüyor |
| `hijyen-eldiven` | Hijyen bölümü | [Pexels 3997391](https://www.pexels.com/photo/person-holding-black-hand-spinner-3997391/) | cottonbro studio | 1600×2000, centre | Siyah eldivenli eller temiz bir masada tırnak hazırlığı yapıyor |
| `renk-siseleri` | Renk kütüphanesi | [Pexels 29100882](https://www.pexels.com/photo/colorful-nail-polish-bottles-on-minimalist-background-29100882/) | April Choitz | 1600×2000, south | Yan yana beş oje şişesi: yeşil, bej, gri, mavi ve fuşya |
| `bakim-sise` | Rehber / hizmet | [Pexels 755993](https://www.pexels.com/photo/shallow-focus-photography-of-teal-nail-lacquer-755993/) | Jess Bailey Designs | 1600×2000, centre | Kapağı açık yeşil oje şişesi ve yanında fırçası |
| `bakim-torpu` | Rehber / hizmet | [Pexels 7755212](https://www.pexels.com/photo/close-up-shot-of-a-person-getting-a-nail-file-7755212/) | RDNE Stock project | 1600×2000, attention | Eldivenli el, ojesiz bir tırnağı törpüyle şekillendiriyor |
| `galeri-kobalt-french` | Galeri: Kobalt french | [Pexels 12653044](https://www.pexels.com/photo/close-up-of-woman-hands-12653044/) | Marianna Hambardzumyan | 1600×2000, attention | Doğal zeminde uçları kobalt mavisi french tırnaklar |
| `galeri-serbest-renk` | Galeri: Serbest renk | [Pexels 5871817](https://www.pexels.com/photo/close-up-shot-of-a-hand-with-colorful-nail-polish-5871817/) | cottonbro studio | 1600×2000, attention | Yeşil fonda açık bir el; her tırnakta ayrı renk ve desen |
| `galeri-antrasit` | Galeri: Antrasit | [Pexels 29144422](https://www.pexels.com/photo/close-up-of-hand-on-textured-black-fabric-29144422/) | Meshack Emmanuel Kazanshyi | 1600×2000, attention | Siyah kumaş üzerinde metal parlaklığında antrasit tırnaklar |
| `galeri-siyah-klasik` | Galeri: Klasik siyah | [Pexels 13490006](https://www.pexels.com/photo/grayscale-photo-of-a-hand-with-nail-polish-13490006/) | Olha Mychka | 1600×2000, attention | Siyah beyaz karede parlak siyah ojeli kısa tırnaklar |
| `galeri-sut-beyazi` | Galeri: Süt beyazı | [Pexels 12653042](https://www.pexels.com/photo/a-person-with-white-nail-polish-12653042/) | Marianna Hambardzumyan | 1600×2000, attention | Kısa kare formda süt beyazı tırnaklar |
| `galeri-dogal-ton` | Galeri: Doğal ton | [Pexels 4963818](https://www.pexels.com/photo/close-up-photo-person-s-hand-4963818/) | kaboompics.com | 1600×2000, attention | Gri yeşil kumaş üzerinde doğal tonda, kısa ve bakımlı tırnaklar |
| `galeri-klasik-kirmizi` | Galeri: Klasik kırmızı | [Pexels 3997386](https://www.pexels.com/photo/person-with-red-nail-polish-3997386/) | cottonbro studio | 1600×2000, attention | Beyaz masa üzerinde klasik kırmızı ojeli kısa tırnaklar |
| `galeri-koyu-bordo` | Galeri: Koyu bordo | [Pexels 7020090](https://www.pexels.com/photo/photo-of-a-person-with-nail-polish-touching-her-arm-7020090/) | Yan Krukau | 1600×2000, attention | Bej fonda koyu bordo, badem formda tırnaklar |
| `hero-puantiye` | Galeri: Renkli puantiye | [Pexels 7066298](https://www.pexels.com/photo/a-person-holding-bottles-of-nail-polish-7066298/) | locrifa | 1333×1666, attention | Pembe, sarı, mavi ve beyaz tırnaklarda renkli puantiye nail art |
| `hero-pembe-cicek` | Galeri: Şeker pembesi taşlı (taslak) | [Pexels 20715643](https://www.pexels.com/photo/pink-flower-and-woman-manicure-20715643/) | mehrab zahedbeigi | 1480×1850, attention | Şeker pembesi taşlı tırnaklar ve elin üzerinde pembe bir krizantem |
| `hero-bahar` | Galeri: Pastel turkuaz (taslak) | [Pexels 17323334](https://www.pexels.com/photo/hand-touching-flowers-17323334/) | Valeria Boltneva | 1600×2000, centre | Pastel turkuaz tırnaklar ve pembe bahar çiçekleri |
| `galeri-lila-pembe` | Galeri: Lila pembe (taslak) | [Pexels 939835](https://www.pexels.com/photo/person-s-hand-with-pink-manicure-939835/) | Valeria Boltneva | 1600×2000, attention | Lila pembe kalıcı ojeli badem tırnaklar; yüzük parmağında simli vurgu |
| `galeri-pastel-inci` | Galeri: Pastel inci | [Pexels 36655811](https://www.pexels.com/photo/pastel-manicure-with-a-smoothie-in-hand-36655811/) | N G | 1600×2000, attention | Pastel lila, inci parlaklığında badem tırnaklar |
| `galeri-nude-sim` | Galeri: Nude ve sim | [Pexels 35491156](https://www.pexels.com/photo/elegant-nude-and-glitter-manicure-close-up-35491156/) | Jaki&Kari Jelevi | 1600×2000, attention | Nude ve pembe simli tırnaklar; bir tırnakta ince beyaz çizgi deseni |
| `galeri-altin-cizgili-french` | Galeri: Altın çizgili french | [Pexels 31744665](https://www.pexels.com/photo/elegant-nail-art-with-gold-details-in-natural-light-31744665/) | Анастасія | 1600×2000, attention | Uzun kare tırnaklarda beyaz french ve ince altın çizgiler |
| `galeri-klasik-french` | Galeri: Klasik french | [Pexels 34997575](https://www.pexels.com/photo/elegant-hand-with-french-manicure-and-jewelry-34997575/) | Salim Da | 1600×2000, attention | Kırmızı peluş üzerinde klasik beyaz french manikür |
| `galeri-cicekli-baby-boomer` | Galeri: Çiçekli baby boomer | [Pexels 17471377](https://www.pexels.com/photo/hands-with-professional-manicure-17471377/) | abolfazl zarghami | 1600×2000, attention | Pembeden beyaza geçişli tırnaklarda beyaz çiçek çizimleri |
| `galeri-altin-sim` | Galeri: Altın sim | [Pexels 10632142](https://www.pexels.com/photo/person-s-hands-with-gold-glitter-nails-10632142/) | Pexels User | 1600×2000, attention | Altın simli kalıcı oje ve renkli pullar |
| `galeri-lila-simli-uclar` | Galeri: Lila simli uçlar (taslak) | [Pexels 34835280](https://www.pexels.com/photo/elegant-hand-with-nail-art-on-red-fur-34835280/) | Salim Da | 1600×2000, attention | Açık pembe tırnakların uçlarında lila sim |
| `galeri-turkuaz-badem` | Galeri: Turkuaz badem | [Pexels 10420563](https://www.pexels.com/photo/a-person-with-manicured-nails-while-wearing-silver-rings-10420563/) | PabloKlik | 1600×2000, attention | Uzun badem tırnaklarda turkuaz geçişli renk ve gümüş yüzükler |
| `galeri-pembe-simli-gecis` | Galeri: Pembe simli geçiş (taslak) | [Pexels 34835283](https://www.pexels.com/photo/close-up-of-artistic-pink-manicure-with-glitter-34835283/) | Salim Da | 1600×2000, attention | Pembe tırnakların uçlarına doğru yoğunlaşan lila sim |
| `galeri-baby-boomer` | Galeri: Baby boomer | [Pexels 5871914](https://www.pexels.com/photo/a-hand-touching-shaving-foam-5871914/) | cottonbro studio | 1600×2000, attention | Köpük üzerinde nudeden beyaza geçişli baby boomer tırnaklar |
| `galeri-kirmizi-dalga` | Galeri: Kırmızı dalga | [Pexels 34871560](https://www.pexels.com/photo/elegant-red-and-white-manicure-on-hand-34871560/) | Salim Da | 1600×2000, attention | Kırmızı ve beyaz dalga desenli tırnaklar, koyu mavi fon |
| `galeri-leopar` | Galeri: Leopar ve siyah | [Pexels 34835304](https://www.pexels.com/photo/stylish-leopard-print-and-black-nail-art-34835304/) | Salim Da | 1600×2000, attention | Leopar desenli ve siyah tırnakların karışımı |
| `galeri-turkuaz-mermer` | Galeri: Turkuaz mermer | [Pexels 34971940](https://www.pexels.com/photo/close-up-of-stylish-turquoise-nail-art-34971940/) | Salim Da | 1600×2000, attention | Uzun badem tırnaklarda turkuaz mermer deseni |
| `galeri-siyah-beyaz-girdap` | Ana sayfa girişi, Galeri: Siyah beyaz girdap | [Pexels 5875946](https://www.pexels.com/photo/hand-holdin-5875946/) | cottonbro studio | 1600×2000, south | Mavi muz heykeli tutan elde siyah, beyaz ve sarı girdap desenli kısa tırnaklar |
| `galeri-sari-benekli` | Galeri: Sarı benekli | [Pexels 13277178](https://www.pexels.com/photo/a-hand-with-colorful-nail-art-holding-green-leaf-13277178/) | Дарина Ритомская | 1600×2000, attention | Nude tırnaklarda sarı lekeler ve siyah benekler; elde yeşil yaprak |
| `galeri-takili-siyah-beyaz` | Galeri: Siyah-beyaz, metal takılı ve 3D süslemeli kısa tırnak tasarımı | [Pexels 18730147](https://www.pexels.com/photo/close-up-of-woman-manicure-18730147/) | honggyu kim | 1600×2000, attention | Kısa tırnaklarda siyah ve beyaz oje, haç biçimli metal takılar |
| `galeri-kirmizi-kalpler` | Galeri: Kırmızı kalpler (taslak) | [Pexels 15343609](https://www.pexels.com/photo/woman-holding-a-white-carnation-flower-15343609/) | Mariam Gab | 1600×2000, attention | Açık pembe tırnaklarda küçük kırmızı kalpler; elde beyaz karanfil |
| `galeri-pembe-sade` | Galeri: Şeker pembesi sade (taslak) | [Pexels 20758448](https://www.pexels.com/photo/pink-flower-on-hand-with-polished-nails-20758448/) | mehrab zahedbeigi | 1600×2000, attention | Şeker pembesi sade tırnaklar ve elin üzerinde pembe çiçek |
| `galeri-minimal-cizim` | Galeri: Minimal çizim | [Pexels 7664093](https://www.pexels.com/photo/a-hand-with-manicured-nails-on-white-textile-7664093/) | solod_sha Content creator | 1600×2000, attention | Nude ve lavanta tırnaklarda ince siyah çizgi çizimler |
| `galeri-mandalina` | Galeri: Mandalina | [Pexels 11124899](https://www.pexels.com/photo/close-up-photo-of-manicured-nails-11124899/) | Anna Shvets | 1600×2000, attention | Sarı fonda yeşil kazaklı elde mandalina turuncusu tırnaklar |
| `galeri-her-tirnak-bir-renk` | Galeri: Her tırnak bir renk | [Pexels 11124918](https://www.pexels.com/photo/a-woman-with-colorful-nails-11124918/) | Anna Shvets | 1600×2000, attention | Her tırnağı farklı renkte kısa tırnaklar: kırmızı, mercan, gri, bordo |
| `galeri-op-art` | Galeri: Op art (taslak) | [Pexels 5871219](https://www.pexels.com/photo/fingers-with-nail-polish-5871219/) | cottonbro studio | 1600×2000, attention | Sarı fonda siyah beyaz op-art girdap desenli tırnaklar |
| `galeri-gokkusagi-stiletto` | Galeri: Gökkuşağı stiletto | [Pexels 28713174](https://www.pexels.com/photo/vibrant-stiletto-nail-art-design-close-up-28713174/) | Sebastian Balog | 1600×2000, attention | Uzun pembe stiletto tırnaklar; birinde gökkuşağı renklerinde çizgiler |

**Arama yolu (2026-10-22):** Unsplash otomatik tarayıcıya 403 veriyor; Pexels yalnızca görünür (headed) tarayıcıyla açılıyor. "nail art", "colorful nails", "pastel manicure", "french manicure", "glitter nails" aramalarından 138 aday çıktı, 29'u seçildi. Elenenler: yüz görünenler, marka logolu şişeler, bulanık ya da tırnağın küçük kaldığı kareler. Önceki rawpixel CC0 görselleri (D-01a) soluk bulundu ve kaldırıldı.

**Yenileme (2026-12-30, K-45):** seri 1600 × 2000 (4:5) kırpmayla yeniden üretildi; ekranda büyütülen görsel kalmadı (`tests/e2e/gorsel-kalitesi.spec.ts`). Cinsiyetsiz seçki için aranan sözcükler: "black nail polish", "man manicure", "blue french nails", "nail polish bottles", "manicure gloves". Pexels sayfaları otomatik tarayıcıya kapalı olduğundan kaynak sayfa ve fotoğrafçı web aramasından, dosya `images.pexels.com`'dan alındı. Elenen: 28784006 (çıplak ten), pembe / taşlı 8 eser (taslağa çekildi).

## Yazı tipleri

| Yazı tipi | Lisans | Dosya |
|---|---|---|
| Bricolage Grotesque (Mathieu Triay) | SIL Open Font License 1.1 (`src/app/fonts/bricolage-OFL.txt`) | `src/app/fonts/bricolage-tr.woff2`: Latin + Türkçe alt küme, `opsz` 64 ve `wdth` 96 sabit, `wght` 500–800 |
| Manrope | SIL Open Font License 1.1 | `next/font/google` (derlemede indirilir) |
