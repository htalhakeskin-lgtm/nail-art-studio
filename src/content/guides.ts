import type { GuideCategory } from "@/config/guides";
import type { Design, Hex, Pattern } from "@/features/designer/client";

/**
 * Demo guides (plan §19, REQ-031): six published, one draft (edge case in the panel). General
 * advice in the studio's voice: no medical claims, no promises, no prices (K-05). Every cover
 * is drawn with the site's own designer.
 */
export type SeedGuide = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: GuideCategory;
  serviceSlug?: string;
  cover: Design;
  isPublished?: boolean;
};

const KOBALT: Hex = "#1f45d8";
const MUREKKEP: Hex = "#14161c";
const ALCI: Hex = "#f3f2ee";
const TEN: Hex = "#e7c4ae";
const SARI: Hex = "#f2c317";
const ORMAN: Hex = "#1d4a3a";
const BETON: Hex = "#8d9096";

type Finger = [base: Hex, pattern?: Pattern, accent?: Hex];
function cover(
  shape: Design["shape"],
  length: Design["length"],
  finish: Design["finish"],
  fingers: [Finger, Finger, Finger, Finger, Finger],
): Design {
  return {
    shape,
    length,
    finish,
    skin: 3,
    nails: fingers.map(([base, pattern = "duz", accent = ALCI]) => ({
      base,
      pattern,
      accent,
    })) as Design["nails"],
  };
}

export const seedGuides: SeedGuide[] = [
  {
    slug: "kalici-oje-jel-protez-farki",
    title: "Kalıcı oje, jel, protez: hangisi size göre?",
    excerpt:
      "Üç uygulama birbirine benzer görünür ama farklı işler yapar. Tırnağınıza ve gününüze göre seçmenin kısa yolu.",
    category: "secim",
    serviceSlug: "jel-guclendirme",
    cover: cover("oval", "orta", "parlak", [
      [KOBALT],
      [KOBALT, "blok", ALCI],
      [MUREKKEP],
      [ALCI, "cizgi", KOBALT],
      [SARI],
    ]),
    body: `Seçimi renk değil, tırnağınızın bugünkü hâli belirler. Üç soruyla başlayın: Uzunluk istiyor musunuz? Tırnağınız kolay kırılıyor mu? Ne sıklıkta stüdyoya gelebilirsiniz?

## Kalıcı oje

Kendi tırnağınızın üzerine sürülen, lambada kuruyan bir ojedir. Uzunluk eklemez, yalnızca rengi taşır.

- **Kime uyar:** Tırnağı sağlam olan, her gün oje tazelemek istemeyen herkese.
- **Ne kadar kalır:** Çoğunlukla 2–3 hafta.
- **Sonrası:** Eritilerek çıkarılır, istenirse aynı gün yenilenir.

## Jel güçlendirme

Kendi tırnağınızın üstüne ince, destekleyici bir katman eklenir. Tırnak yine sizindir, yalnızca daha az esner.

- **Kime uyar:** Ucu çabuk kırılan ya da soyulan tırnaklara, ellerini çok kullananlara.
- **Ne kadar kalır:** 3–4 haftada bir dolguyla sürer.
- **Sonrası:** Dolguda dipteki boşluk kapatılır, form yenilenir.

## Protez tırnak

Tırnağı uzatmak ya da kırık bir tırnağı diğerleriyle eşitlemek için kullanılır.

- **Kime uyar:** Uzunluk ya da belirgin bir form isteyenlere.
- **Ne kadar kalır:** Dolguyla 3–4 haftalık aralarla.
- **Sonrası:** Uzunluk arttıkça alışma süresi de artar; ilk seferde orta boy iyi bir başlangıçtır.

## Kararsızsanız

[Hizmet bul](/hizmet-bul) dört kısa soruyla size bir başlangıç önerir. Son kararı koltukta, tırnağınıza bakarak birlikte veririz.`,
  },
  {
    slug: "tirnak-formu-nasil-secilir",
    title: "Tırnak formu nasıl seçilir?",
    excerpt:
      "Kare, oval, badem, balerin, stiletto: her formun günlük hayatta bir karşılığı var. Elinize ve işinize uyanı bulun.",
    category: "secim",
    cover: cover("badem", "uzun", "mat", [
      [MUREKKEP],
      [ALCI, "french", MUREKKEP],
      [MUREKKEP],
      [ALCI, "yarimay", MUREKKEP],
      [ALCI],
    ]),
    body: `Form, renkten önce fark edilir. Güzel olduğu kadar rahat da olmalı; klavye, eldiven, enstrüman ve cep telefonu bu kararın içindedir.

## Beş form, beş huy

- **Kare:** Ucu düz, kenarı belirgin. Kısa boyda en dayanıklı görünümlerden biridir. Uzun boyda köşeleri takılabilir.
- **Oval:** Doğal tırnağa en yakın form. Hemen her ele uyar, az takılır.
- **Badem:** Ucu incelir, parmağı uzun gösterir. Orta boydan itibaren kendini belli eder.
- **Balerin:** Uzun ve ucu düz kesik. Desen için geniş yüzey verir, genellikle protez ya da jel desteği ister.
- **Stiletto:** Sivri ve gösterişli. Günlük işlerde en çok dikkat isteyen formdur.

## Kısa tırnakta form

Kısa tırnak formsuz demek değildir. Kare ve oval, parmak ucunu geçmeyen boyda bile düzgün bir çizgi verir. Koyu ve mat renkler bu boyda çok iyi durur.

## Parmak yapısına göre

Geniş tırnak yatağında oval ve badem, tırnağı daha ince gösterir. Uzun ve dar tırnakta kare form dengeler. Bunlar kural değil, başlangıç noktasıdır.

## Önce ekranda deneyin

[Tasarla](/tasarla) sayfasında beş formu üç uzunlukta yan yana görebilirsiniz. Beğendiğinizi randevunuza ekleyin; formu elinizde son kez birlikte ayarlarız.`,
  },
  {
    slug: "kalici-oje-bakimi",
    title: "Kalıcı oje daha uzun dayansın: evde bakım",
    excerpt:
      "İlk 24 saat, temizlik işleri, tırnak yağı ve kalkan bir uç. Uygulamanın ömrünü belirleyen küçük alışkanlıklar.",
    category: "bakim",
    serviceSlug: "kalici-oje",
    cover: cover("oval", "kisa", "parlak", [
      [ORMAN],
      [ORMAN],
      ["#d9c9a3", "dalga", ORMAN],
      [ORMAN],
      ["#d9c9a3"],
    ]),
    body: `Uygulamanın yarısı stüdyoda, yarısı evde biter. Aşağıdakilerin hiçbiri zaman almaz.

## İlk gün

Oje lambada kurur ama tırnak yüzeyiyle tam oturması biraz sürer. İlk 24 saatte uzun sıcak duş, sauna ve bulaşık suyundan kaçının.

## Her gün

- Tırnak diplerine günde bir kez tırnak yağı sürün. Yatmadan önce en kolayıdır.
- Temizlik yaparken eldiven takın. Ojeyi en çok yıpratan şey sıcak su ve deterjandır.
- Tırnağı alet gibi kullanmayın: kutu açmak, etiket kazımak uçtan kalkmayı başlatır.

## Bir uç kalkarsa

Koparmayın. Kalkan ojeyle birlikte tırnağın üst tabakası da gelir. Ucu ince bir törpüyle, tek yöne doğru hafifçe düzeltin ve bize yazın.

## Ne zaman yenilemeli?

Dipte 2–3 milimetre boşluk oluştuğunda. Çoğu kişide bu 2–3 haftayı bulur. Daha uzun bekletmek ojeyi dayanıklı kılmaz, tırnağın dengesini bozar.

## Çıkarma

Evde kazımak yerine [çıkarma ve bakım](/hizmetler/kalici-oje-cikarma-ve-bakim) randevusu alın. Ürünü eriterek alır, yüzeyi düzeltir, isterseniz tırnağı bir süre boş bırakırız.`,
  },
  {
    slug: "ellerini-iste-kullananlar-icin",
    title: "Ellerini işte kullananlar için kısa tırnak bakımı",
    excerpt:
      "Mutfak, atölye, klinik, sahne: tırnağın çok çalıştığı işlerde temiz, kısa ve sağlam durması için sade bir düzen.",
    category: "bakim",
    serviceSlug: "ojesiz-bakim-manikuru",
    cover: cover("kare", "kisa", "mat", [[TEN], [TEN], [BETON], [TEN], [TEN, "blok", BETON]]),
    body: `Bakımlı el, ojeli el demek değildir. Aşçılar, müzisyenler, sağlık çalışanları, barista ve tamirciler için ölçü basittir: kısa, düzgün, temiz.

## Doğru boy

Avucunuzu kendinize çevirin; tırnak parmak ucunuzdan taşmıyorsa boy doğrudur. Köşeleri çok hafif yuvarlayın, böylece eldivene ve kumaşa takılmaz.

## Haftada on dakika

- Tırnakları kuru iken, tek yöne törpüleyin.
- Diplerdeki deriyi kesmeyin. Ilık sudan sonra havluyla geri itin.
- Ellerinizi yıkadıkça kremleyin; işe başlamadan değil, bitirdikten sonra.

## Uç hep aynı yerden kırılıyorsa

Çoğunlukla aynı hareket aynı noktaya yük bindirir: gitar teli, bıçak sapı, klavye. İnce bir [jel güçlendirme](/hizmetler/jel-guclendirme) o noktayı destekler; mat ve renksiz bitişle dışarıdan anlaşılmaz.

## İş yerinde oje yasaksa

Ojesiz bakım manikürü şekil, dip bakımı ve parlatmadan oluşur. Üç dört haftada bir yeterlidir. İsterseniz izin gününüz için [Tasarla](/tasarla) sayfasında küçük bir şey deneyin.`,
  },
  {
    slug: "ilk-randevuya-hazirlik",
    title: "İlk randevuya nasıl hazırlanılır?",
    excerpt:
      "Yanınızda ne getirmeli, eski uygulama ne olacak, ne kadar sürer? Kapıdan girmeden önce bilmeniz gerekenler.",
    category: "randevu",
    cover: cover("kare", "orta", "parlak", [
      [SARI],
      [ALCI, "puan", MUREKKEP],
      [SARI],
      [ALCI, "dama", MUREKKEP],
      [MUREKKEP],
    ]),
    body: `İlk randevuda acele yoktur. Önce konuşur, sonra başlarız.

## Gelmeden önce

- Tırnaklarınızı kesmeyin. Boyu birlikte ayarlamak daha kolaydır.
- Ellerinize yağlı krem sürmeyin; yüzey hazırlığını uzatır.
- Üzerinizde başka bir yerde yapılmış uygulama varsa randevu notuna yazın. Çıkarma süresini ekleriz.

## Yanınızda

Beğendiğiniz iki üç görsel yeter. Galeriden bir iş, ekran görüntüsü ya da [kendi çiziminiz](/tasarla) olabilir. Kesin karar vermiş olmanız gerekmez.

## Stüdyoda

1. Tırnağınıza bakar, ne yapıp yapamayacağımızı açıkça söyleriz.
2. Form ve boyu belirleriz.
3. Renkleri elinizin üzerinde deneriz.
4. Uygulamaya geçeriz.

Kalıcı oje yaklaşık bir saat, ayrıntılı nail art iki saate yakın sürer. Net süre [hizmet sayfalarında](/hizmetler) yazar.

## Geç kalırsanız

Yazmanız yeterli. Kalan süreye göre tasarımı sadeleştirir ya da yeni bir gün buluruz. Ayrıntılar: [Randevu ve İptal Koşulları](/randevu-kosullari).

## Alerji ve hassasiyet

Sağlık bilgilerinizi forma yazmayın. Koltukta yüz yüze konuşuruz; şüphe varsa önce doktorunuza danışmanızı rica ederiz.`,
  },
  {
    slug: "tasarimi-nasil-anlatirsiniz",
    title: "Aklınızdaki tasarımı bize nasıl anlatırsınız?",
    excerpt:
      "“Sade ama farklı” herkese başka bir şey söyler. İstediğiniz tırnağı üç cümlede anlatmanın yolu.",
    category: "randevu",
    serviceSlug: "el-boyamasi-nail-art",
    cover: cover("balerin", "uzun", "parlak", [
      ["#e5532d"],
      [ALCI, "cicek", KOBALT],
      [KOBALT, "dalga", SARI],
      [ALCI, "puan", "#e5532d"],
      [KOBALT],
    ]),
    body: `İyi bir tarif uzun değildir. Şu üç şeyi söylemeniz yeter: ne kadar göze çarpsın, hangi renkler olsun, nerede dursun.

## 1. Ne kadar göze çarpsın?

Tek parmakta bir ayrıntı mı, on parmakta desen mi? “İş yerinde kimse fark etmesin” de geçerli bir cevaptır.

## 2. Hangi renkler?

Renk adları kişiden kişiye değişir. [Renk kütüphanesi](/renkler) bu yüzden var: beğendiğiniz tonların adını yazın, aynı şişeden konuşalım. İki ana renk ve bir vurgu çoğu tasarıma yeter.

## 3. Nerede dursun?

Uçta mı, dipte mi, tüm yüzeyde mi? French, yarım ay ve blok bu sorunun farklı cevaplarıdır.

## Görsel gönderirken

Neyi beğendiğinizi de yazın. “Bu fotoğraftaki çizgi, ama mat ve daha kısa” cümlesi fotoğrafın kendisinden çok şey anlatır. Galeride gezdikçe [ilham panonuza](/ilham-panom) ekleyebilir, panoyu tek mesajla gönderebilirsiniz.

## Birebir kopya mı?

Aynı tasarım başka bir elde başka durur. Fikri alır, formunuza ve teninize göre yeniden çizeriz.`,
  },
  {
    slug: "yaz-tatilinde-tirnak-bakimi",
    title: "Yaz tatilinde tırnak bakımı",
    excerpt:
      "Deniz, kum, güneş kremi: tatile çıkmadan önce neyi yaptırmalı, yanınıza ne almalı? Taslak, yaz başında yayımlanacak.",
    category: "bakim",
    serviceSlug: "ayak-kalici-oje",
    cover: cover("oval", "kisa", "parlak", [
      ["#2f7fb8"],
      ["#2f7fb8", "dalga", ALCI],
      [ALCI],
      ["#2f7fb8", "dalga", ALCI],
      [SARI],
    ]),
    isPublished: false,
    body: `Tatilden iki gün önce gelin: uygulama otursun, sıcak ve deniz suyuyla hemen karşılaşmasın.

## Yanınıza alın

- Küçük bir törpü
- Tırnak yağı

## Güneş kremi

Bazı güneş kremleri açık renk ojeyi sarartabilir. Sürdükten sonra tırnak yüzeyini silin.

## Dönüşte

Dipte boşluk oluştuysa yenileme ya da çıkarma için randevu alın.`,
  },
];
