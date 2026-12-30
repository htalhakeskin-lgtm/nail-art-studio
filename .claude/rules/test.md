---
paths:
  - "tests/**"
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
---

# Testler (test dosyası düzenlemesinde)

Tam kurallar: docs/standartlar/14-test.md

- Kural testinin adı kural numarasıyla başlar: `BR-RND-003: rejects overlapping appointment for the same staff`.
- Davranış test edilir; CSS sınıfı ve iç durum sorgulanmaz. Öğeler rol ve erişilebilir adla bulunur.
- Veritabanı sahte değildir: entegrasyon testleri gerçek PostgreSQL'de çalışır. Sahte nesne yalnızca dış servisler ve zaman için.
- Zaman sabitlenir (`vi.setSystemTime` / `now` parametresi). Sabit süreli bekleme yok; Playwright'ın bekleyen doğrulamaları kullanılır.
- Entegrasyon testi tohuma dayanmaz (CI veritabanı boş): kullandığı hizmet / ayar / şablon kaydını kendisi kurar.
- Değişebilen değer (içerik sürümü, fiyat, ayar) testte elle yazılmaz; kaynağından okunur. Tohum ya da içerik değişince tam e2e paketi koşulur.
- Her test kendi verisini oluşturur; testler birbirine dayanmaz. Paralel koşu varsayılır: paylaşılan tablo `TRUNCATE` edilmez, yalnızca kendi kayıtları kimlikle silinir; çakışan kaynak (personel, gün, e-posta) `workerIndex` ile ayrılır.
- e2e'de sunucu saati sahtelenemez: "bugün / yarın"a bağlı sonuç bekleme; en az 7 gün sonrasını seç ya da beklenen değeri sayfadan oku.
- Anlık görüntü (snapshot) testi yazılmaz.
- E2E: tarayıcı saat dilimi UTC, dil `tr-TR`; arayüz yine de İstanbul saatini göstermelidir. Mobil testler `@mobile`, taşma testleri `@responsive` etiketlidir.
- Hata düzeltmesinde önce hatayı yeniden üreten test yazılır.
- Zaman penceresiyle sorgulanan kolon (`sent_at` "son 10 dk") eylemin `ctx.now`'ından yazılır; `vi.setSystemTime` veritabanının `now()`'ını değiştirmez.
- Adım adım akışta önce yeni adımın bir öğesi ya da `toHaveURL` beklenir; seçici adımın kendi bölgesine daraltılır. Başka kullanıcıyla girmek için `browser.newContext({ storageState: { cookies: [], origins: [] } })`.
- Zaman aşımında "ağ yavaş" demeden önce bekleyen istekler listelenir; görünmeyen (`display: none`) tembel görsel hiç yüklenmez, "decode bekle" yardımcıları onu süzer.
- `sr-only` onay kutusu / radyo: etikete tıkla, `toBeChecked()` ile doğrula. Boyut ölçümünde yarım piksel tolerans.
