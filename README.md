# Capella

Kent Trafik Merkezi için, Bursa'daki beş kavşakta **bir saat sonrasının** trafik yoğunluğunu tahmin eden ders projesi (Yapay Zekâya Giriş).

**Canlı site: https://capella-zeta.vercel.app**

- Proje planı: [plan.md](plan.md)
- Veri yapaydır; müşteri dosyasındaki iki örnek satırdan çoğaltılmıştır.
- Test verisi rastgele seçilmez, her zaman eğitim verisinden **sonraki** haftalardır.

## Bilgisayarda çalıştırma

[Node.js](https://nodejs.org) (LTS sürümü) gerekir.

```
npm install
npm run dev
```

Sonra tarayıcıda http://localhost:3000 adresini aç.

Göndermeden önce denetle:

```
npm test
npm run build
```

Veriyi ve modeli yeniden üretmek gerekirse (arayüz için gerekmez):

```
pip install -r requirements.txt
python model/veri_uret.py
python model/egit.py
python -m unittest discover testler
```

## Ajanın yaptığı ve benim reddettiğim adımlar

Bu projede yapay zekâ ajanı olarak Claude Code kullandım.

**Ajanın yaptıkları**

- Müşteri dosyasından proje planını çıkardı ([plan.md](plan.md)).
- Örnek veriyi üretti, tahmin modelini eğitti ve zamana göre test etti.
- Next.js arayüzünü ve testleri yazdı.
- İlk üç takım görevinin tariflerini hazırladı.

**Reddettiğim ya da geri aldırdığım adımlar**

| Ajan ne yaptı ya da önerdi? | Ben ne dedim? | Sonuç |
|---|---|---|
| Arayüzü düz HTML ve JavaScript ile yazdı, GitHub Pages'te yayınlamayı önerdi. | Reddettim. Next.js ile modern bir web uygulaması istedim ve kod yazmadan önce planı anlatmasını şart koştum. | Arayüz baştan yazıldı, site Vercel'de yayınlandı. |
| Depo adı olarak `kent-trafik-merkezi` önerdi. | Projenin adı Capella olduğu için depoyu bu adla kendim açtım. | Proje adı her yerde Capella oldu. |
| 4. görev (yağmur etkisi) için sayfaya boş bölüm ve tarif ekleyip push etti ([2a88e80](https://github.com/picomve/capella/commit/2a88e80)). | Geri aldırdım. Bu görevi takım arkadaşımız kendi PR'ında yapacaktı. | Değişiklik geri alındı ([ced5d80](https://github.com/picomve/capella/commit/ced5d80)), özellik [PR #4](https://github.com/picomve/capella/pull/4) ile geldi. |
| Görünüm iyileştirmelerinin bir kısmına 4. görevin PR'ı gelmeden başlamayı önerdi. | Reddettim. PR birleştikten sonra hepsinin birlikte yapılmasını istedim. | Ajan bekledi, koda dokunmadı. |

**Ajanın gözden kaçırdığı hata:** Ajan kontrolleri denediğini söyledi, ama ben açtığımda gün, kavşak, saat ve oynatma düğmeleri çalışmıyordu. Nasıl çözüldüğü aşağıda, 2. görevde.

## Ajan izleme: düşün, araç, sonuç

Claude Code'a verdiğim çok adımlı iki görevin adımları. "Düşün" sütunu, ajanın o adımdaki gerekçesinin özetidir.

### 1. görev: "Önce plan.md'ye yaz, sonra projeyi geliştir, commit et ve pushla"

| # | Düşün | Araç | Sonuç |
|---|---|---|---|
| 1 | Python modeli aynı kalabilir, yalnızca arayüz değişmeli. | Bash (dosya yazma) | `plan.md` Next.js'e göre yenilendi. |
| 2 | Next.js için Node.js gerekli, bilgisayarda yok. | PowerShell (`winget`) | Node.js 26.15.1 kuruldu. |
| 3 | Hesaplar tek yerde olmalı ki takım da kullanabilsin. | Bash (`npm install`, dosya yazma) | `src/lib/trafik.ts`, üç sayfa ve üç görev klasörü yazıldı. |
| 4 | Derleme ve testler birbirinden bağımsız, aynı anda çalışabilir. | Bash (`next build`, `vitest`, `unittest`) | Derleme başarılı, 22 test geçti. |
| 5 | Harita yalnızca tarayıcıda çalışır, 2. görevin PR'ı hazır teste takılır. | Bash (test dosyasını düzenleme) | Test, haritayı boş kutu sayacak şekilde düzeltildi. |
| 6 | Testler ekranın görünüşünü göstermez, gözle bakmak gerekir. | Tarayıcı (tıklama, ekran görüntüsü) | Masaüstü, telefon genişliği ve koyu tema denendi; grafik ekseni düzeltildi. |
| 7 | Depo boş değil, üzerine yazılmamalı. | Bash (`git fetch`, `git push`) | İlk commit korunarak yüklendi ([827d53b](https://github.com/picomve/capella/commit/827d53b)). |

### 2. görev: "Gün, kavşak, saat ve oynat düğmesi çalışmıyor"

| # | Düşün | Araç | Sonuç |
|---|---|---|---|
| 1 | Dördü birden bozuksa ortak bir neden vardır: JavaScript devreye girmiyor olabilir. | Sunucu kaydı, Bash | Kayıtta `127.0.0.1` için "Blocked cross-origin request" uyarısı bulundu. |
| 2 | Aynı sayfa iki adreste denenirse fark görülür. | Tarayıcı | `localhost` çalışıyor, `127.0.0.1` tepki vermiyor. Hata yeniden oluşturuldu. |
| 3 | Ayarı tahmin etmek yerine sürümün kendi belgesine bakılmalı. | Bash (Next.js belgesini okuma) | Çözümün `allowedDevOrigins` ayarı olduğu doğrulandı. |
| 4 | Ağ adresinden, örneğin telefondan açınca da aynı sorun çıkar. | Bash (`next.config.ts` yazma) | Bilgisayarın kendi adreslerine izin verildi. |
| 5 | Bu kez gerçek fare tıklamalarıyla ve yayın sürümünde de denenmeli. | Tarayıcı | Dört kontrol de `127.0.0.1` adresinde ve yayın sürümünde çalıştı. |
| 6 | Takım arkadaşları da aynı hatayı yaşayabilir. | Bash (`git commit`, `git push`) | Düzeltme yüklendi ([6a2c721](https://github.com/picomve/capella/commit/6a2c721)). |

## Takım arkadaşları için

Üç özellik bilerek boş bırakıldı. Herkes birini alır:

| Görev | Tarif | Çalışılacak klasör |
|---|---|---|
| 1. Olağandışı gün tespiti | [tarif](gorevler/1-olagandisi-gun.md) | `src/ozellikler/olagandisi-gun/` |
| 2. Kavşak haritası | [tarif](gorevler/2-harita.md) | `src/ozellikler/harita/` |
| 3. Yeşil ışık önerisi | [tarif](gorevler/3-isik-suresi.md) | `src/ozellikler/isik-suresi/` |

1. Bu sayfada **Fork** düğmesine bas ve kendi kopyanı bilgisayarına indir (`git clone ...`).
2. Yeni dal aç: `git switch -c gorev-1`
3. Klasörü yapay zekâ aracında aç. Tarifin sonundaki başlangıç metnini yapıştır.
4. Uygulamayı yukarıdaki komutlarla aç, "Bitti sayılması için" listesini kendin dene.
5. Kaydet ve gönder: `git add .`, `git commit -m "Görev 1: olağandışı gün tespiti"`, `git push -u origin gorev-1`
6. GitHub'da **Compare & pull request** düğmesine bas, formu doldur.

PR `main`'e birleşince Vercel siteyi kendiliğinden günceller.

## Klasörler

```
model/            veri üretimi ve model eğitimi (Python)
veri/             15 dakikalık sayımlar (CSV)
testler/          veri, zaman sızıntısı ve sonuç testleri (Python)
src/app/          sayfalar (Next.js)
src/bilesenler/   ekran parçaları
src/lib/          ortak hesaplar
src/ozellikler/   takım arkadaşlarının klasörleri
src/veri/         modelin ürettiği tahminler (elle değiştirilmez)
gorevler/         görev tarifleri
```
