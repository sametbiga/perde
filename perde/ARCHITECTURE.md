# Perde Uygulaması - Mimari Dokümantasyon

## 🏗️ Genel Mimari

### Teknoloji Stack
- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Render Motoru**: HTML5 Canvas API
- **Storage**: LocalStorage (mock authentication için)
- **Platform**: Tablet odaklı web uygulaması (landscape orientation)

### Proje Yapısı

```
perde/
├── index.html              # Ana giriş noktası
├── css/
│   ├── main.css           # Global stiller
│   ├── login.css          # Login ekranı stilleri
│   └── app.css            # Ana uygulama stilleri
├── js/
│   ├── core/              # Çekirdek sistemler
│   │   ├── auth.js        # Authentication yönetimi
│   │   └── router.js      # Basit client-side routing
│   ├── rendering/         # Render motoru (EN KRİTİK)
│   │   ├── canvas-manager.js      # Canvas lifecycle yönetimi
│   │   ├── curtain-renderer.js    # Perde render algoritması
│   │   └── perspective-utils.js   # Perspektif matematikleri
│   ├── catalog/           # Perde/kumaş verileri
│   │   ├── curtain-types.js       # Perde türleri tanımları
│   │   └── fabric-data.js         # Kumaş/renk katalogları
│   ├── ui/                # Kullanıcı arayüzü modülleri
│   │   ├── photo-handler.js       # Fotoğraf yükleme/düzenleme
│   │   ├── curtain-selector.js    # Perde seçim arayüzü
│   │   └── layer-manager.js       # Katman yönetim sistemi
│   └── app.js             # Ana uygulama kontrolü
└── assets/
    ├── curtains/          # Perde texture görselleri
    └── fabrics/           # Kumaş pattern görselleri
```

## 🎨 Perde Render Algoritması

### Neden Bu Yaklaşım?

**GERÇEKÇİLİK İHTİYACI**: Basit PNG overlay yetersiz çünkü:
- Perspektif uyumsuzluğu oluşur
- Kumaş dokusu gerçekçi görünmez
- Derinlik ve hacim eksik kalır
- Işık-gölge ilişkisi yanlış olur

**ÇÖZÜM: 2.5D Layered Compositing**

1. **Perspektif Analizi**
   - Giriş fotoğrafından vanishing point tespiti
   - Cam çerçevesi köşe noktaları tespiti (manuel veya otomatik)
   - Depth map oluşturma (basit yaklaşım: cam bölgesi foreground)

2. **Perde Texture Mapping**
   - Perde texture'ını perspektife uygun transform
   - Canvas `drawImage()` ile perspective transformation
   - 4 köşe noktası kullanarak perspective warp

3. **Gerçekçilik Katmanları**
   - **Katman 1 (Base)**: Perspective-warped perde texture
   - **Katman 2 (Depth)**: Gradient mask ile kıvrım hissi
   - **Katman 3 (Shadow)**: Gaussian blur + opacity ile gölge
   - **Katman 4 (Highlight)**: Linear gradient ile ışık yansıması

4. **Compositing Pipeline**
   ```
   Background Photo
   → [Optional: Pre-processing (brightness/contrast)]
   → Perde Layer 1 (Base texture, perspective-warped)
   → Perde Layer 2 (Depth folds, multiply blend)
   → Perde Layer 3 (Shadows, soft-light blend)
   → Perde Layer 4 (Highlights, overlay blend)
   → [Optional: Post-processing (color correction)]
   → Final Output
   ```

### Teknik Detaylar

**Perspective Transformation:**
- Canvas API'nin doğrudan perspective desteği yok
- Çözüm: Homogeneous coordinates kullanarak custom transformation
- Veya: WebGL ile texture mapping (ama basit tutmak için Canvas tercih)

**Gölge Hesaplama:**
- Perde kenarlarına yakın bölgelerde opacity gradient
- Gaussian blur filter ile soft shadow
- Orijinal fotoğrafın ışık yönüne göre dinamik gölge yönü

**Kıvrım Efektleri:**
- Perde texture'ı üzerine vertical/wavy gradient overlay
- Opacity map ile derinlik hissi
- Blend mode: multiply veya overlay

## 🔐 Authentication Sistemi

**İlk Versiyon (Mock):**
- LocalStorage'da hash'lenmiş şifreler
- SHA-256 hash (ilkel ama yeterli, ileride backend uyumlu)
- Session management (localStorage'dan session key)

**İleride (Backend Uyumlu):**
- JWT token sistemi
- REST API entegrasyonu
- Güvenli cookie management

## 📱 Tablet Optimizasyonu

- Landscape orientation sabitleme
- Touch gesture desteği
- Büyük butonlar (parmak dostu)
- Responsive canvas sizing
- Fullscreen API desteği

## 🎯 Performans Optimizasyonları

- Canvas render'ı sadece değişiklik olduğunda
- Texture cache (yüklenen perde görselleri memory'de)
- Debounce/throttle kullanıcı etkileşimlerinde
- Lazy loading perde katalogları
- Web Workers (ileride: perspective hesaplamaları)

## 🔄 Genişletilebilirlik

**İleride Eklenebilecekler:**
- Backend API entegrasyonu
- Cloud storage (fotoğraf kayıt)
- AR görüntüleme (WebXR)
- Ölçüm sistemi (manuel veya CV)
- Müşteri panosu
- Sipariş yönetimi

**Mimari Tasarım Prensipleri:**
- Modüler yapı (her modül bağımsız)
- Dependency injection pattern (test edilebilirlik)
- Event-driven architecture (loose coupling)
- Plugin system (perde render efektleri)
