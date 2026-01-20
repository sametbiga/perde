/**
 * Layer Manager - Perde katman yönetimi (maksimum 2 katman)
 */

class LayerManager {
    constructor(curtainRenderer, onLayerChange) {
        this.curtainRenderer = curtainRenderer;
        this.onLayerChange = onLayerChange || (() => {});
        this.container = document.getElementById('layer-manager');
        
        this.updateDisplay();
    }

    /**
     * Katman ekle
     */
    addLayer(layerConfig) {
        this.curtainRenderer.addCurtainLayer(layerConfig);
        this.updateDisplay();
        this.onLayerChange();
    }

    /**
     * Katman güncelle
     */
    updateLayer(index, layerConfig) {
        if (index >= 0 && index < this.getLayers().length) {
            this.curtainRenderer.updateCurtainLayer(index, layerConfig);
            this.updateDisplay();
            this.onLayerChange();
        }
    }

    /**
     * Katman kaldır
     */
    removeLayer(index) {
        this.curtainRenderer.removeCurtainLayer(index);
        this.updateDisplay();
        this.onLayerChange();
    }

    /**
     * Tüm katmanları kaldır
     */
    clearAllLayers() {
        this.curtainRenderer.clearAllLayers();
        this.updateDisplay();
        this.onLayerChange();
    }

    /**
     * Katman listesini al
     */
    getLayers() {
        return this.curtainRenderer.curtainLayers || [];
    }

    /**
     * Görüntüyü güncelle
     */
    updateDisplay() {
        if (!this.container) return;

        const layers = this.getLayers();

        // Container'ı temizle
        this.container.innerHTML = '';

        if (layers.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.className = 'placeholder-text';
            emptyMsg.style.fontSize = '14px';
            emptyMsg.style.padding = '8px';
            emptyMsg.textContent = 'Perde eklenmedi';
            this.container.appendChild(emptyMsg);
            return;
        }

        // Her katman için UI oluştur
        layers.forEach((layer, index) => {
            const layerItem = this.createLayerItem(layer, index);
            this.container.appendChild(layerItem);
        });

        // Maksimum katman uyarısı (şimdilik 1 perde)
        if (layers.length >= 1) {
            // Artık uyarı göstermiyoruz, çünkü zaten 1 perde limiti var
        }
    }

    /**
     * Katman item UI oluştur
     */
    createLayerItem(layer, index) {
        const item = document.createElement('div');
        item.className = 'layer-item';

        // Katman bilgisi
        const info = document.createElement('div');
        info.className = 'layer-info';

        const name = document.createElement('div');
        name.className = 'layer-name';
        name.textContent = layer.type?.name || 'Perde';

        const color = document.createElement('div');
        color.className = 'layer-color';
        color.textContent = layer.color?.name || 'Renk';

        info.appendChild(name);
        info.appendChild(color);

        // Katman aksiyonları
        const actions = document.createElement('div');
        actions.className = 'layer-actions';

        // Kaldır butonu
        const removeBtn = document.createElement('button');
        removeBtn.className = 'btn-secondary btn-icon';
        removeBtn.innerHTML = '✕';
        removeBtn.title = 'Kaldır';
        removeBtn.addEventListener('click', () => this.removeLayer(index));

        actions.appendChild(removeBtn);
        item.appendChild(info);
        item.appendChild(actions);

        return item;
    }
}
