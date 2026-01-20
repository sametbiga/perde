/**
 * Photo Handler - Fotoğraf yükleme/düzenleme sistemi
 */

class PhotoHandler {
    constructor(canvasManager, onPhotoLoaded) {
        this.canvasManager = canvasManager;
        this.onPhotoLoaded = onPhotoLoaded || (() => {});
        
        this.currentPhoto = null;
        this.setupEventListeners();
    }

    /**
     * Event listener'ları kur
     */
    setupEventListeners() {
        // Kamera butonu
        const cameraBtn = document.getElementById('camera-btn');
        if (cameraBtn) {
            cameraBtn.addEventListener('click', () => this.openCamera());
        }

        // Galeri butonu
        const galleryBtn = document.getElementById('gallery-btn');
        if (galleryBtn) {
            galleryBtn.addEventListener('click', () => this.openGallery());
        }

        // Fotoğraf kaldır butonu
        const removeBtn = document.getElementById('remove-photo-btn');
        if (removeBtn) {
            removeBtn.addEventListener('click', () => this.removePhoto());
        }

        // File input
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }
    }

    /**
     * Kamera aç
     */
    openCamera() {
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.setAttribute('capture', 'environment'); // Arka kamera
            fileInput.click();
        }
    }

    /**
     * Galeri aç
     */
    openGallery() {
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.removeAttribute('capture'); // Kamera zorlaması yok
            fileInput.click();
        }
    }

    /**
     * Dosya seçim işle
     */
    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Sadece image dosyaları
        if (!file.type.startsWith('image/')) {
            alert('Lütfen bir görsel dosyası seçin');
            return;
        }

        // FileReader ile oku
        const reader = new FileReader();
        
        reader.onload = (e) => {
            this.loadPhotoFromDataUrl(e.target.result);
        };

        reader.onerror = () => {
            alert('Fotoğraf yüklenirken hata oluştu');
        };

        reader.readAsDataURL(file);
    }

    /**
     * Data URL'den fotoğraf yükle
     */
    loadPhotoFromDataUrl(dataUrl) {
        const img = new Image();
        
        img.onload = () => {
            this.currentPhoto = img;
            this.canvasManager.setBackgroundImage(img);
            
            // Overlay'i gizle
            const overlay = document.getElementById('canvas-overlay');
            if (overlay) {
                overlay.classList.add('hidden');
            }

            // Remove button'u aktif et
            const removeBtn = document.getElementById('remove-photo-btn');
            if (removeBtn) {
                removeBtn.disabled = false;
            }

            // Callback
            this.onPhotoLoaded(img);
        };

        img.onerror = () => {
            alert('Fotoğraf yüklenirken hata oluştu');
        };

        img.src = dataUrl;
    }

    /**
     * Fotoğraf kaldır
     */
    removePhoto() {
        this.currentPhoto = null;
        this.canvasManager.clearBackground();
        
        // Overlay'i göster
        const overlay = document.getElementById('canvas-overlay');
        if (overlay) {
            overlay.classList.remove('hidden');
        }

        // Remove button'u pasif et
        const removeBtn = document.getElementById('remove-photo-btn');
        if (removeBtn) {
            removeBtn.disabled = true;
        }
    }

    /**
     * Mevcut fotoğrafı al
     */
    getCurrentPhoto() {
        return this.currentPhoto;
    }

    /**
     * Fotoğraf yüklü mü?
     */
    hasPhoto() {
        return this.currentPhoto !== null;
    }
}
