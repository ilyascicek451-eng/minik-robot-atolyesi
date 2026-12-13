# 🤖 Minik Robot Atölyesi

4–8 yaş çocuklar için **robot tasarlama + ok dizme bulmacası** oyunu.
Phaser 3 + TypeScript + Vite ile yazıldı; Capacitor ile Android'e paketlenebilir.
Tamamen çevrimdışı çalışır; kişisel veri toplamaz, reklam göstermez, sohbet içermez.

---

## 🎮 Oyun Özeti

1. **Atölye:** Çocuk kafa, gövde, kol, tekerlek, anten ve renk parçalarını sürükleyerek kendi robotunu oluşturur. Robot hazır olunca göz kırpar ve dans eder.
2. **Harita:** 6 ada × 10 bölüm = 60 bulmaca. İlk 2 ada ücretsizdir; 3–6 arası adalar tek seferlik satın almayla açılır.
3. **Bulmaca:** Çocuk ok taşlarını (ileri, sol, sağ, zıpla, tekrar et) sıraya dizer, **Başlat**'a basar, robot yolu yürür ve yıldız toplar. Kaybetme/ceza yoktur; yanlışta robot şaşırıp kafasını kaşır.
4. **İlerleme:** Yıldızlar ve tamamlanan bölümler cihazda saklanır; yeterli yıldızla yeni robot parçaları açılır.

---

## 📁 Klasör Yapısı

```

minik-robot-atolyesi/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── capacitor.config.ts
├── README.md
├── CREDITS.md
├── .gitignore
├── public/
│   └── assets/
│       ├── kenney/
│       │   ├── robot-pack/
│       │   ├── puzzle-pack/
│       │   └── ui-pack/
│       └── audio/
└── src/
├── main.ts
├── phaser/
│   ├── config.ts
│   ├── scenes/
│   ├── objects/
│   ├── systems/
│   └── data/
└── styles/

```

---

## 🚀 Geliştirme Ortamı Kurulumu

### 1. Gereksinimler
- **Node.js 18+** ([nodejs.org](https://nodejs.org))
- **npm 9+** (Node ile gelir)
- **Git** (opsiyonel)
- Android için: **Android Studio** (Hedgehog veya üstü) + **JDK 17**

### 2. Kurulum

```bash
# Depoyu klonla (ya da ZIP'ten çıkar)
cd minik-robot-atolyesi

# Bağımlılıkları kur
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

Tarayıcıda http://localhost:5173 adresini açın. Telefon görünümü için
DevTools → cihaz modu → iPhone 12 Pro veya benzer bir dikey görünüm seçin.

3. Üretim Derlemesi

```bash
npm run build
# → dist/ klasöründe statik dosyalar üretilir
npm run preview   # derlenmiş sürümü önizle
```

---

🎨 Grafik ve Ses Varlıkları

Proje varlık olmadan da çalışır: tüm görsel öğeler Phaser'ın
Graphics API'siyle yumuşak, çocuk dostu şekiller olarak çizilir. Bu,
geliştirici dostu bir varsayılan sağlar. Ancak profesyonel görünüm için
CC0 lisanslı Kenney paketlerini eklemeniz önerilir.

Kenney paketlerini ekleme

1. kenney.nl/assets adresinden aşağıdaki paketleri indirin:
   · Robot Pack (CC0)
   · Puzzle Pack (CC0)
   · UI Pack (CC0)
   · Interface Sounds / UI Audio (CC0)
2. ZIP'ten çıkan PNG'leri public/assets/kenney/robot-pack/ altına,
   oyun kodunda beklenen isimlerle kopyalayın (aşağıdaki tabloya bakın).
3. Ses dosyalarını public/assets/audio/ altına kopyalayın.

Beklenen dosya adları

public/assets/kenney/robot-pack/

Dosya Kullanım
head_a.png … head_e.png Kafa varyantları
body_a.png … body_e.png Gövde varyantları
arm_a.png … arm_d.png Kol varyantları
wheel_a.png … wheel_e.png Tekerlek varyantları
antenna_a.png … antenna_e.png Anten varyantları

Kenney Robot Pack'te isimler farklıysa src/phaser/scenes/BootScene.ts
içindeki ROBOT_ASSETS listesindeki file alanlarını gerçek dosya
adlarıyla değiştirin.

public/assets/audio/

Dosya Kullanım
tap.ogg Buton dokunuşu
drop.ogg Parça/ok bırakma
star.ogg Yıldız toplama
success.ogg Bölüm tamamlama
confetti.ogg Konfeti anı
error_soft.ogg Yumuşak hata (kafa kaşıma)
robot_happy.ogg Robot sevinç sesi
unlock.ogg Yeni içerik açılması

Dosyalar yoksa oyun sessiz çalışır — hata vermez.

---

🕹️ Oynanış Akışı

```
BootScene (yükleme)
   ↓
WorkshopScene (robot atölyesi) ←──────┐
   ↓                                  │
MapScene (6 ada haritası)             │
   ↓                                  │
PuzzleScene (bulmaca)                 │
   ↓                                  │
[kazanma → yıldızlar] → MapScene ─────┘
```

---

🛡️ Çocuk Güvenliği (Google Play "Families")

Bu oyun aşağıdaki kurallara uyacak şekilde tasarlandı:

· ✅ Kişisel veri toplanmaz. Hiçbir analitik yok, hiçbir izleme yok.
· ✅ Reklam yok. Hiçbir reklam SDK'sı entegre değil.
· ✅ Sohbet yok. Kullanıcılar arası iletişim yok.
· ✅ Satın alma ebeveyn kapısının arkasında. Mağazayı açmak için
  "12 × 3 = ?" gibi bir çarpma sorusu yanıtlanmalı (ParentalGate.ts).
· ✅ İnternet gerekmez. İlk kurulumdan sonra tüm varlıklar cihazda.
· ✅ Kaybetme yok. Yanlış hamlede ceza yok; sadece nazik geri bildirim.

Yayına almadan önce:

· Google Play Console'da Target audience: Children ve
  Families Policy kategorilerini doğru işaretleyin.
· Ads: No, In-app purchases: Yes seçin.
· Data safety formunda: "veri toplanmıyor" işaretleyin.
· Gerçek ödeme ekleyecekseniz ParentalGate'i koruyun ve Google
  Play Billing Library kullanın (UIScene.ts içindeki fakePurchase
  metodunu değiştirin).

---

📱 Android'e Çevirme (Capacitor)

1. Hazırlık

```bash
# Capacitor CLI'yi ve Android platformunu kur
npm install
npm run build          # dist/ üret
npx cap add android    # android/ klasörünü oluşturur
```

2. Android Studio ile aç

```bash
npx cap open android
```

3. Android Studio'da

1. Gradle sync bitene kadar bekleyin.
2. Bir emülatör ya da gerçek cihaz seçin.
3. Run ▶ düğmesine basın. Uygulama cihazda açılır.

4. Kod değişikliğinden sonra her seferinde

```bash
npm run build
npx cap sync
```

5. İmzalı sürüm üretme (yayına hazırlık)

android/app/build.gradle içine imza yapılandırması ekleyin:

```gradle
android {
    signingConfigs {
        release {
            storeFile file("../keystore/release.keystore")
            storePassword "PAROLA"
            keyAlias "minik-robot"
            keyPassword "PAROLA"
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            shrinkResources false
        }
    }
}
```

Sonra:

```bash
cd android
./gradlew bundleRelease
# → android/app/build/outputs/bundle/release/app-release.aab
```

Bu .aab dosyasını Google Play Console'a yükleyebilirsiniz.

6. Uygulama kimliği / adı

capacitor.config.ts:

```ts
appId: 'com.minikrobot.atolye',   // Play Console ile eşleşmeli
appName: 'Minik Robot Atölyesi'
```

---

💾 Kayıt Sistemi

İlerleme localStorage üzerinde tek bir JSON blob'unda saklanır
(minik_robot_atolyesi_save_v1). Hiçbir sunucuya gönderilmez.

Kaydedilenler:

· Toplam yıldız
· Tamamlanan bölümler
· Açılan parçalar
· Seçili robot parçaları
· Premium satın alma durumu
· Ses / titreşim tercihleri

Sıfırlamak için (test sırasında): DevTools Konsolu'nda

```js
localStorage.removeItem('minik_robot_atolyesi_save_v1');
location.reload();
```

---

💰 Para Modeli

· İlk 2 ada ücretsiz (20 bölüm)
· Diğer 4 ada + özel parçalar tek seferlik satın almayla açılır
· Abonelik yok.
· Reklam yok.

Satın alma akışını gerçek ödeme sistemine bağlamak için
src/phaser/scenes/UIScene.ts içindeki fakePurchase() metodunu
Google Play Billing / Capacitor Purchases çağrısıyla değiştirin.
Başarılı yanıtta SaveSystem.setPremium() çağırın.

---

🧪 Test İpuçları

· Dev sunucusu: npm run dev (hot-reload)
· Derlenmiş test: npm run build && npm run preview
· Yıldız ekleme (konsolda):
  ```js
  // main.ts'de global __game olarak açıldı
  const save = __game.registry; // registry kullanılırsa
  ```
  Alternatif: DevTools → Application → Local Storage → değeri düzenleyin.

---

🐛 Bilinen Sınırlar / Yol Haritası

☐ Gerçek Google Play Billing entegrasyonu (fakePurchase yerine)
☐ Titreşim (Haptics) desteği (@capacitor/haptics paketi kurulu)
☐ Daha fazla robot parçası (Kenney dışı CC0 paketler)
☐ Arka plan müziği (yumuşak, döngüsel)
☐ Çoklu dil (EN, DE, FR) — şu anda yalnızca Türkçe
☐ Bölüm düzenleyici (level editor) — topluluk içeriği için

---

📜 Lisans

· Kod: MIT (bkz. LICENSE ekleyebilirsiniz)
· Kenney varlıkları: CC0 1.0 (bkz. CREDITS.md)
· Diğer CC0 varlıklar: CREDITS.md'de listelenmiştir

---

🤝 Katkı

Bu proje eğitim amaçlı bir şablondur. Çatallayıp kendi çocuk oyununuzu
yapabilirsiniz. Lütfen:

· Çocuk güvenliği kurallarına uyun (veri/reklam/sohbet yok).
· Yeni varlık eklerken CC0 veya uyumlu lisans seçin ve CREDITS.md'yi güncelleyin.
· Pull request'lerde test adımlarını yazın.

---

📞 Destek

· Phaser belgeleri: https://phaser.io/docs
· Capacitor belgeleri: https://capacitorjs.com/docs
· Kenney varlıkları: https://kenney.nl/assets

İyi oyunlar! 🎉
