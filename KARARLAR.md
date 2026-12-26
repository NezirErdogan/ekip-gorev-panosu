# Kararlar

## 1. Telefonda tek sütun, üstte sütun düğmeleri

- **Karar:** 768 pikselden dar ekranda yalnızca seçilen sütun görünür. Üstte sabit duran To Do, In Progress ve Done düğmeleri sütunu değiştirir ve her sütunun görev sayısını gösterir. Kart taşınınca ekrandaki sütun değişmez; altta görevin nereye gittiği yazar.
- **Neden:** To Do'da 103 görev var. Sütunları alt alta dizseydim Done'a ulaşmak için 150'den fazla kart kaydırmak gerekirdi. Görevler düğmeyle taşındığı için iki sütunu aynı anda görmek de şart değil.
- **Alternatif:** Yana kaydırılan sütunlar. Hangi sütunda olduğun ve ötekilerde kaç görev olduğu kolay kaybolurdu.
- **Bedeli:** Telefonda sütunlar yan yana karşılaştırılamaz. Taşınan kartı görmek için öteki sütuna geçmek gerekir.

## 2. Taşıma kuralları tek fonksiyonda, hedef sütun parametre değil

- **Karar:** Bütün kurallar `domain/moveRules.ts` içindeki `checkMove(task)` fonksiyonunda. Fonksiyon ya gidilecek durumu ya da engelin nedenini döner. Kart, düğmenin durumunu ve açıklamayı buradan alır; reducer da taşımadan önce aynı fonksiyonu çağırır.
- **Neden:** Hedef dışarıdan verilmediği için "To Do'dan Done'a" ya da "geri taşı" isteği kodda yazılamaz bile. Kural iki yere kopyalanmadığı için ekranda yazan nedenle uygulanan kural ayrışamaz.
- **Alternatif:** `moveTask(id, hedef)` yazıp geçersiz hedefleri reddetmek. Sürükle-bırak olsaydı bu gerekirdi, çünkü kullanıcı kartı herhangi bir sütuna bırakabilir.
- **Bedeli:** İleride geri taşımaya izin verilirse fonksiyonun imzası değişir.

## 3. Durum için `useReducer`, ek kütüphane yok

- **Karar:** Panonun verisi `useBoard` içinde tek bir reducer'da. Bileşenler veriyi ve işlemleri prop olarak alır. Redux, Zustand ya da Context kullanmadım.
- **Neden:** Tek ekran ve tek görev listesi var. Prop'lar kısa bir yoldan iniyor (App → Board → TaskCard → SubtaskList). Reducer saf fonksiyon olduğu için kaydedilemeyen taşımanın geri alınmasını ekran açmadan test edebildim.
- **Alternatif:** Gerçek sunucu olsaydı TanStack Query kullanırdım; önbellek, yeniden deneme ve geri alma hazır gelirdi.
- **Bedeli:** Her değişiklikte bütün kartlar yeniden çizilir. 200 görevde sorun görmedim; binlerce görevde kartları `memo` ile sarmak ya da listeyi parça parça çizmek gerekir.

## 4. Düzensiz veriyi düzeltmek yerine göstermek

- **Karar:** Veride 5 görevde atanan kişi, 6 görevde son tarih yok. 3 başlık yaklaşık 200 karakter, bir başlık da boşluk içermeyen uzun bir bağlantı. Eksikler kartta "Atanmamış" ve "Tarih yok" olarak yazar, atanmamış görevler ayrıca filtrelenebilir. Uzun başlıklar kesilmez, alt satıra geçer.
- **Neden:** Sahipsiz görev, ekibin fark etmesi gereken bir bilgidir; varsayılan bir kişi atamak bunu gizlerdi. Benzer başlıklı çok görev olduğu için ("Ödeme formu: …") başlığı kesmek de görevleri ayırt etmeyi zorlaştırırdı.
- **Alternatif:** Bu kayıtları serviste ayıklamak ya da başlığı iki satırda kesmek.
- **Bedeli:** Uzun başlıklı kartlar telefonda çok yer kaplar.

## 5. Taşınamayan görevin düğmesi görünür kalır

- **Karar:** Açık alt görevi olan kartta "Done’a taşı" düğmesi soluk görünür, yanında "2 alt görev tamamlanmadı" yazar. Düğmede `disabled` yerine `aria-disabled` kullandım.
- **Neden:** `disabled` düğmeye klavyeyle gelinemez; yalnızca klavye kullanan biri görevin neden ilerlemediğini öğrenemezdi. In Progress'teki 49 görevin 29'unda açık alt görev var; bu yüzden neden, tıklamadan önce görünmeli.
- **Alternatif:** Düğmeyi gizlemek ya da nedeni yalnızca tıklayınca söylemek.
- **Bedeli:** Tarayıcı tıklamayı kendisi engellemez. Bu yüzden kural tıklamada yeniden kontrol edilir.

## Düşünme sorusu: Mehmet'in kaydedilemeyen taşıması

**1. Mehmet ekranda ne görmeli?**
Kart kendiliğinden eski sütununa dönmeli ve kapatana kadar kalan bir mesaj çıkmalı: hangi görev, nereye geri döndü ve "Tekrar dene" düğmesi. Kart Done'da kalırsa Mehmet işin bittiğini sanır, ekip ise bitmemiş görür. Mesajsız geri dönerse de Mehmet bunu fark etmeyebilir ya da kendi hatası sanabilir. Cevap beklenirken kartta "Kaydediliyor…" yazar, yani sonucun kesin olmadığı baştan bellidir.

**2. Kodda nasıl yönetirdim?**
Bunu kodladım; `?hata=kaydet` ile görülebilir. `useBoard` içindeki `moveTask` önce `taskMoved` ile kartı taşır, sonra `saveTaskStatus` isteğini gönderir. İstek başarısız olursa `moveReverted` görevi önceki durumuna alır.

Panonun tamamını eski kopyasına döndürmedim, yalnızca o görevin durumunu geri aldım. Yoksa Mehmet'in o 2 saniyede başka görevlerde yaptığı değişiklikler de silinirdi. Cevap gelene kadar aynı kart yeniden taşınamaz; böylece aynı görev için iki istek yarışmaz.

Gerçek sunucuda hatanın türüne de bakardım. Bağlantı koptuysa "Tekrar dene" doğru öneridir; görevi başkası değiştirdiyse önce güncel hali çekmek gerekir.

## Ek özellikler

- **Hemen taşıma ve geri alma:** Yukarıdaki sorunun çalışan hali. Panoda en sık yapılan işlem taşıma olduğu için her seferinde 1 saniye beklemek yorucu olurdu.
- **Filtrelerin adres satırında durması:** `?kisi=2&oncelik=high` gibi bir bağlantı ekipte paylaşılabilir ve sayfa yenilenince filtre kaybolmaz. Kütüphane kullanmadım, tarayıcının `URLSearchParams` nesnesi yetti.
- **TypeScript:** `assigneeId: number | null` gibi tipler, verideki boş alanları kontrol etmeyi derleme sırasında zorunlu kıldı.

## Belgede yazmayan durumlar

- **Done görevin alt görevleri kilitli.** Geri açılabilseydi, tamamlanmamış alt görevi olan bir Done görevi oluşurdu.
- **Atanmamış görev de taşınabilir.** Belgede bunu yasaklayan bir kural yok.
- **Yeni görevde yalnızca başlık zorunlu.** Verideki görevlerde kişi ve tarih boş olabildiği için formda da öyle. Geçmiş tarih kabul edilmez, çünkü görev eklendiği anda gecikmiş olurdu.
- **Kartlar son tarihe göre sıralanır,** tarihsizler sonda. Gecikenler böylece en üstte durur.
- **Arama Türkçe karakterleri eşit sayar:** "odeme" yazınca "Ödeme" bulunur.

## Bilerek yapmadıklarım

- **Sürükle-bırak:** Zorunlu değildi. Düğme hem telefonda hem klavyede aynı şekilde çalışıyor; sürükleme ikinci bir taşıma yolu ve ek kütüphane demekti.
- **Hazır bileşen kütüphanesi:** İhtiyaç bir form penceresi ile birkaç düğmeydi. Form için tarayıcının `<dialog>` öğesi odağı ve Esc tuşunu kendisi yönetiyor.
- **Alt görev ve yeni görev için kayıt isteği:** Sunucu olmadığı için bunlar yalnızca bellekte. İstek akışını en kritik işlem olan taşımada gösterdim.
