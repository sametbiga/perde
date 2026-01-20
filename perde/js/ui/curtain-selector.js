/**
 * Curtain Selector - Perde seçim UI'ı
 */

class CurtainSelector {
    constructor(layerManager, onCurtainSelected) {
        this.layerManager = layerManager;
        this.onCurtainSelected = onCurtainSelected || (() => {});
        
        this.selectedType = null;
        this.selectedColor = null;
        
        this.setupEventListeners();
        this.renderColorSelector();
    }

    /**
     * Event listener'ları kur
     */
    setupEventListeners() {
        // Perde türü select
        const typeSelect = document.getElementById('curtain-type-select');
        if (typeSelect) {
            typeSelect.addEventListener('change', (e) => {
                this.handleTypeChange(e.target.value);
            });
        }
    }

    /**
     * Perde türü değişti
     */
    handleTypeChange(typeId) {
        if (!typeId) {
            this.selectedType = null;
            this.hideColorSelector();
            return;
        }

        const curtainType = getCurtainType(typeId);
        if (!curtainType) {
            console.error(`Curtain type not found: ${typeId}`);
            return;
        }

        this.selectedType = curtainType;
        this.showColorSelector();
    }

    /**
     * Renk seçildi
     */
    handleColorSelect(colorId) {
        const color = getFabricColor(colorId);
        if (!color) {
            console.error(`Color not found: ${colorId}`);
            return;
        }

        this.selectedColor = color;

        // UI güncelle (seçili renk işaretle)
        this.updateColorSelector();

        // Eğer perde türü de seçilmişse, katmana ekle/güncelle
        if (this.selectedType) {
            this.addCurtainToLayer();
        }
    }

    /**
     * Perdeyi katmana ekle veya güncelle
     * ÖNEMLİ: Aynı anda maksimum 1 perde olacak şekilde düzenlendi
     */
    addCurtainToLayer() {
        if (!this.selectedType || !this.selectedColor) {
            return;
        }

        const layers = this.layerManager.getLayers();
        
        // YENİ DAVRANIŞ: Her zaman önce tüm katmanları temizle
        // Aynı anda sadece 1 perde olacak
        if (layers.length > 0) {
            this.layerManager.clearAllLayers();
        }

        const layerConfig = {
            type: this.selectedType,
            color: this.selectedColor,
            opacity: this.selectedType.defaultOpacity || 0.9
        };

        // Yeni katman ekle (artık her zaman yeni, çünkü önce temizledik)
        this.layerManager.addLayer(layerConfig);

        // Otomatik pozisyon ayarla
        if (window.app && window.app.sizeHandler) {
            setTimeout(() => {
                window.app.sizeHandler.autoPositionCurtain();
            }, 100);
        }

        // Callback
        this.onCurtainSelected(layerConfig);
    }

    /**
     * Renk seçiciyi göster
     */
    showColorSelector() {
        const selector = document.getElementById('color-selector');
        if (selector) {
            selector.classList.remove('hidden');
        }
    }

    /**
     * Renk seçiciyi gizle
     */
    hideColorSelector() {
        const selector = document.getElementById('color-selector');
        if (selector) {
            selector.classList.add('hidden');
        }
    }

    /**
     * Renk seçiciyi render et
     */
    renderColorSelector() {
        const container = document.getElementById('color-selector');
        if (!container) return;

        const colors = getAllFabricColors();

        // Container'ı temizle
        container.innerHTML = '';

        // Her renk için item oluştur
        colors.forEach(color => {
            const colorItem = document.createElement('div');
            colorItem.className = 'color-item';
            colorItem.style.backgroundColor = color.hex;
            colorItem.dataset.colorId = color.id;
            colorItem.title = color.name;

            // Tıklama eventi
            colorItem.addEventListener('click', () => {
                this.handleColorSelect(color.id);
            });

            container.appendChild(colorItem);
        });
    }

    /**
     * Renk seçici UI'ını güncelle
     */
    updateColorSelector() {
        const container = document.getElementById('color-selector');
        if (!container) return;

        // Tüm color item'larından active class'ı kaldır
        const items = container.querySelectorAll('.color-item');
        items.forEach(item => {
            item.classList.remove('active');
        });

        // Seçili renge active class ekle
        if (this.selectedColor) {
            const selectedItem = container.querySelector(
                `[data-color-id="${this.selectedColor.id}"]`
            );
            if (selectedItem) {
                selectedItem.classList.add('active');
            }
        }
    }

    /**
     * Seçimleri temizle
     */
    clearSelection() {
        this.selectedType = null;
        this.selectedColor = null;
        
        const typeSelect = document.getElementById('curtain-type-select');
        if (typeSelect) {
            typeSelect.value = '';
        }
        
        this.hideColorSelector();
        this.updateColorSelector();
    }
}
