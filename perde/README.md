# Perde Profesyonel - Tablet Görselleştirme Sistemi

Perdeci firmaları için profesyonel, tablet odaklı web uygulaması. Müşteri yanında fotoğraf çekip üzerine gerçekçi perde görselleştirmesi yapmanıza olanak sağlar.

## 🎯 Özellikler

- **Tablet Odaklı Tasarım**: Landscape orientation, touch-friendly arayüz
- **Gerçekçi Perde Render**: Basit PNG overlay değil, profesyonel compositing
- **Çoklu Katman**: Aynı anda maksimum 2 perde katmanı (ör: Tül + Fon)
- **6 Perde Türü**: Tül, Fon, Stor, Zebra, Plise, Dikey
- **30+ Profesyonel Renk**: Gerçekçi, profesyonel kumaş renkleri
- **Fotoğraf Yönetimi**: Kamera veya galeriden fotoğraf yükleme

## 🚀 Kurulum

1. Tüm dosyaları web sunucusuna yükleyin
2. Tarayıcıda `index.html` dosyasını açın
3. Veya bir local server kullanın:

```bash
# Python ile
python -m http.server 8000

# Node.js ile (http-server gerekli)
npx http-server
```

## 🔐 Giriş Bilgileri

**Demo Kullanıcı:**
- Kullanıcı Adı: `demo`
- Şifre: `demo123`

**Admin Kullanıcı:**
- Kullanıcı Adı: `admin`
- Şifre: `admin123`

## 📁 Proje Yapısı

```
perde/
├── index.html              # Ana HTML
├── css/                    # Stil dosyaları
│   ├── main.css
│   ├── login.css
│   └── app.css
├── js/
│   ├── core/               # Çekirdek sistemler
│   │   ├── auth.js         # Authentication
│   │   └── router.js       # Routing
│   ├── rendering/          # Render motoru (EN KRİTİK)
│   │   ├── canvas-manager.js
│   │   ├── curtain-renderer.js
│   │   └── perspective-utils.js
│   ├── catalog/            # Perde/kumaş verileri
│   │   ├── curtain-types.js
│   │   └── fabric-data.js
│   ├── ui/                 # UI modülleri
│   │   ├── photo-handler.js
│   │   ├── layer-manager.js
│   │   └── curtain-selector.js
│   └── app.js              # Ana uygulama
└── ARCHITECTURE.md         # Mimari dokümantasyon
```

## 🎨 Perde Render Algoritması

### Gerçekçilik Nasıl Sağlanıyor?

1. **Perspective Transformation**: Cam çerçevesi perspektifine uygun perde yerleştirme
2. **Layered Compositing**: 4 katmanlı gerçekçi render
   - Base texture (perde dokusu)
   - Depth folds (kıvrımlar)
   - Shadows (gölgeler)
   - Highlights (ışık yansıması)
3. **Pattern Mapping**: Her perde türüne özel texture pattern
4. **Blend Modes**: Multiply, overlay, soft-light blend modları

### Teknik Yaklaşım

- **Canvas API**: HTML5 Canvas ile 2D compositing
- **2.5D Rendering**: Gerçekçi derinlik hissi, 3D motor gerektirmez
- **Texture Cache**: Performans için texture önbellekleme
- **Device Pixel Ratio**: Retina ekranlar için yüksek çözünürlük

## 🖼️ Kullanım

1. **Giriş Yap**: Kullanıcı adı ve şifre ile giriş yapın
2. **Fotoğraf Yükle**: Kamera ile çekin veya galeriden seçin
3. **Perde Seç**: Perde türünü ve rengini seçin
4. **Katman Ekle**: İsterseniz ikinci bir perde katmanı ekleyin (maksimum 2)
5. **Görselleştir**: Müşteriye nasıl duracağını gösterin

## 🔧 Teknik Detaylar

- **Framework**: Vanilla JavaScript (ES6+)
- **Render Engine**: HTML5 Canvas API
- **Authentication**: Mock (SHA-256 hash, ileride backend uyumlu)
- **Storage**: LocalStorage (session management)
- **Browser Support**: Modern browsers (Chrome, Safari, Firefox, Edge)

## 📱 Tablet Optimizasyonu

- Landscape orientation sabitleme
- Touch-friendly büyük butonlar
- Responsive canvas sizing
- Fullscreen API desteği

## 🚧 İleride Eklenebilecekler

- Backend API entegrasyonu
- Cloud storage (fotoğraf kayıt)
- AR görüntüleme (WebXR)
- Ölçüm sistemi (CV veya manuel)
- Müşteri panosu
- Sipariş yönetimi

## 📄 Lisans

Ticari ürün - Tüm hakları saklıdır.
