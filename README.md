# Ekip Görev Panosu

Küçük bir yazılım ekibinin görevlerini To Do, In Progress ve Done sütunlarında takip ettiği pano. Intellium frontend dönem stajı vaka çalışması için React ve TypeScript ile geliştirildi. Backend yoktur; veri `src/api/gorevler.json` dosyasından gelir ve değişiklikler sayfa yenilenince sıfırlanır.

| Bilgisayar | Telefon (375 px) |
| --- | --- |
| ![Üç sütunlu bilgisayar görünümü](docs/bilgisayar.png) | <img src="docs/telefon.png" alt="Tek sütunlu telefon görünümü" width="260"> |

## Kurulum ve çalıştırma

Gereken: [Node.js](https://nodejs.org) 22.13+ ya da 24, ve npm.

```bash
git clone https://github.com/NezirErdogan/ekip-gorev-panosu.git
cd ekip-gorev-panosu
npm ci
npm run dev
```

Pano http://localhost:5173 adresinde açılır.

| Komut | Ne yapar |
| --- | --- |
| `npm test` | Testleri çalıştırır |
| `npm run build` | Tip kontrolü yapar ve `dist` klasörüne derler |
| `npm run preview` | Derlenen sürümü açar |
| `npm run lint` | Kod kontrolü yapar |

## Hataları görmek

Servis her istekte yaklaşık 1 saniye bekler. Hatalar adres satırından açılır:

| Adres | Sonuç |
| --- | --- |
| `http://localhost:5173/?hata=1` | Görevler yüklenemez, "Tekrar dene" ekranı çıkar. Parametre durdukça her deneme hata verir; normale dönmek için adresten sil. |
| `http://localhost:5173/?hata=kaydet` | Taşınan kart hemen yer değiştirir, 1 saniye sonra kaydedilemediği için eski sütununa döner. |

## Neler yapılabiliyor

- Görevleri birer adım ilerletmek. Açık alt görevi olan görev Done yapılamaz; nedeni kartta yazar.
- Alt görevleri açıp tamamlandı olarak işaretlemek.
- Yeni görev eklemek. Yalnızca başlık zorunludur.
- Başlığa göre aramak, kişiye ve önceliğe göre filtrelemek. Filtreler adres satırında durur ve yenilemede korunur.
- Hepsini yalnızca klavyeyle yapmak: Tab ile gezilir, Enter ile basılır, Boşluk ile alt görev işaretlenir, Esc ile form kapanır.

## Kod düzeni

```
src/
  api/         Veriyi gecikmeyle veren, hata taklit edebilen servis
  domain/      React'ten bağımsız kurallar: taşıma, tarih, filtre, doğrulama
  state/       Panonun durumu, filtreler ve bildirimler
  components/  Ekran parçaları ve stilleri
  App.tsx      Parçaları birbirine bağlar
```

Testler ilgili dosyanın yanındadır: `domain` ve `state` için birim testleri, `App.test.tsx` içinde ekran davranışları.

Verdiğim kararlar ve nedenleri: [KARARLAR.md](KARARLAR.md)
