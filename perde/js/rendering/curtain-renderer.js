/**
 * Curtain Renderer - Gerçekçi perde render motoru
 * EN KRİTİK MODÜL: Basit PNG overlay değil, gerçekçi compositing
 */

class CurtainRenderer {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.curtainLayers = []; // Maksimum 1 katman (şimdilik)
        this.textureCache = new Map(); // Perde texture cache
        this.customWindowCorners = null; // Kullanıcı tarafından ayarlanan cam köşe noktaları
        this.renderScheduled = false; // Render debounce için
    }

    /**
     * Perde katmanı ekle
     * ÖNEMLİ: Aynı anda maksimum 1 perde (ileride 2 olabilir ama şimdilik 1)
     */
    addCurtainLayer(curtainConfig) {
        // YENİ DAVRANIŞ: Her zaman önce tüm katmanları temizle
        // Aynı anda sadece 1 perde olacak
        this.curtainLayers = [];

        this.curtainLayers.push({
            type: curtainConfig.type,
            color: curtainConfig.color,
            opacity: curtainConfig.opacity || 0.9,
            ...curtainConfig
        });

        this.render();
    }

    /**
     * Perde katmanı kaldır
     */
    removeCurtainLayer(index) {
        if (index >= 0 && index < this.curtainLayers.length) {
            this.curtainLayers.splice(index, 1);
            // Background'u temizle ve yeniden çiz
            this.canvasManager.clear();
            if (this.canvasManager.backgroundImage) {
                this.canvasManager.drawBackground();
            }
            // Kalan katmanları render et
            this.render();
        }
    }

    /**
     * Perde katmanı güncelle
     */
    updateCurtainLayer(index, layerConfig) {
        if (index >= 0 && index < this.curtainLayers.length) {
            // Cache'den eski texture'ı temizle
            const oldLayer = this.curtainLayers[index];
            this.clearLayerCache(oldLayer);
            
            // Katmanı güncelle
            this.curtainLayers[index] = {
                ...layerConfig,
                opacity: layerConfig.opacity || 0.9
            };
            
            // Render et
            this.render();
        }
    }

    /**
     * Belirli bir katmanın cache'ini temizle
     */
    clearLayerCache(layer) {
        // Tüm cache key'lerini kontrol et ve bu katmana ait olanları sil
        const keysToDelete = [];
        for (const key of this.textureCache.keys()) {
            if (key.includes(layer.type?.id) && key.includes(layer.color?.id)) {
                keysToDelete.push(key);
            }
        }
        keysToDelete.forEach(key => this.textureCache.delete(key));
    }

    /**
     * Tüm perde katmanlarını kaldır
     */
    clearAllLayers() {
        this.curtainLayers = [];
        this.render();
    }

    /**
     * Ana render fonksiyonu
     * Performans optimizasyonu: requestAnimationFrame ile debounce
     */
    render() {
        // Debounce: Eğer zaten bir render planlanmışsa, yeni render planlama
        if (this.renderScheduled) {
            return;
        }

        this.renderScheduled = true;
        requestAnimationFrame(() => {
            this.renderScheduled = false;
            this._doRender();
        });
    }

    /**
     * Gerçek render işlemi
     */
    _doRender() {
        const ctx = this.canvasManager.getContext();
        const drawParams = this.canvasManager.getDrawParams();

        if (!drawParams) {
            return;
        }

        // Canvas'ı temizle
        this.canvasManager.clear();

        // Background'u yeniden çiz (her render'da fresh start)
        if (this.canvasManager.backgroundImage) {
            this.canvasManager.drawBackground();
        }

        // Katman yoksa render yapma
        if (this.curtainLayers.length === 0) {
            return;
        }

        // Her katmanı render et
        this.curtainLayers.forEach((layer, index) => {
            this.renderCurtainLayer(ctx, layer, drawParams, index);
        });
    }

    /**
     * Tek bir perde katmanını render et
     */
    renderCurtainLayer(ctx, layer, drawParams, layerIndex) {
        const { offsetX, offsetY, drawWidth, drawHeight } = drawParams;

        // 1. Perde texture'ı oluştur veya cache'den al
        const texture = this.createCurtainTexture(
            Math.ceil(drawWidth),
            Math.ceil(drawHeight),
            layer
        );

        // 2. Cam bölgesi köşe noktaları (özel veya varsayılan)
        let windowCorners;
        if (this.customWindowCorners && this.customWindowCorners.length === 8) {
            // Özel köşe noktaları kullan
            windowCorners = this.customWindowCorners;
        } else {
            // Varsayılan köşe noktaları
            windowCorners = PerspectiveUtils.getDefaultWindowCorners(
                drawWidth,
                drawHeight
            );
        }

        // 3. Canvas state kaydet
        ctx.save();

        // 4. Clip region (cam alanı)
        ctx.beginPath();
        ctx.moveTo(offsetX + windowCorners[0], offsetY + windowCorners[1]);
        ctx.lineTo(offsetX + windowCorners[2], offsetY + windowCorners[3]);
        ctx.lineTo(offsetX + windowCorners[4], offsetY + windowCorners[5]);
        ctx.lineTo(offsetX + windowCorners[6], offsetY + windowCorners[7]);
        ctx.closePath();
        ctx.clip();

        // 5. Base texture layer (perspective-warped perde)
        ctx.save();
        ctx.globalAlpha = layer.opacity;
        
        // Perde texture'ını cam alanına yerleştir
        const [x1, y1, x2, y2, x3, y3, x4, y4] = windowCorners;
        const minX = Math.min(x1, x2, x3, x4);
        const minY = Math.min(y1, y2, y3, y4);
        const maxX = Math.max(x1, x2, x3, x4);
        const maxY = Math.max(y1, y2, y3, y4);
        const width = maxX - minX;
        const height = maxY - minY;

        // Texture'ı düzgün şekilde yerleştir
        // Texture boyutu zaten width x height olarak oluşturuldu
        ctx.drawImage(texture, offsetX + minX, offsetY + minY, width, height);
        
        ctx.restore();

        // 6. Depth layer (kıvrımlar ve derinlik hissi)
        this.renderDepthFolds(ctx, offsetX, offsetY, windowCorners, layer, width, height);

        // 7. Shadow layer (kenar gölgeleri)
        this.renderShadows(ctx, offsetX, offsetY, windowCorners, layer, width, height);

        // 8. Highlight layer (ışık yansıması)
        this.renderHighlights(ctx, offsetX, offsetY, windowCorners, layer, width, height);

        // 9. Canvas state geri yükle (clip region'ı kaldır)
        ctx.restore();
    }

    /**
     * Perde texture oluştur
     * Kumaş rengi ve pattern'e göre texture üretir
     */
    createCurtainTexture(width, height, layer) {
        // Cache key oluştur
        const cacheKey = `${layer.type}_${layer.color.id}_${width}_${height}`;
        
        if (this.textureCache.has(cacheKey)) {
            return this.textureCache.get(cacheKey);
        }

        // Offscreen canvas oluştur
        const textureCanvas = document.createElement('canvas');
        textureCanvas.width = width;
        textureCanvas.height = height;
        const textureCtx = textureCanvas.getContext('2d');

        // Base color
        const rgb = layer.color.rgb;
        textureCtx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
        textureCtx.fillRect(0, 0, width, height);

        // Pattern overlay (perde türüne göre)
        this.applyTexturePattern(textureCtx, width, height, layer);

        // Cache'e kaydet
        this.textureCache.set(cacheKey, textureCanvas);
        
        return textureCanvas;
    }

    /**
     * Texture pattern uygula (perde türüne göre)
     */
    applyTexturePattern(ctx, width, height, layer) {
        if (!layer.type) {
            this.createFabricTexture(ctx, width, height, layer);
            return;
        }

        const patternType = layer.type.texturePattern || 'plain';
        
        switch (patternType) {
            case 'vertical-wavy': // Tül - hafif dalgalı pattern
                this.createWavyPattern(ctx, width, height, layer, 'vertical');
                break;
            
            case 'horizontal-slats': // Stor - yatay çıtalar
                this.createSlatPattern(ctx, width, height, layer, 'horizontal');
                break;
            
            case 'zebra-stripe': // Zebra - alternatif şeffaf-opak çizgiler
                this.createZebraPattern(ctx, width, height, layer);
                break;
            
            case 'pleated-folds': // Plise - kıvrımlı pattern
                this.createPleatedPattern(ctx, width, height, layer);
                break;
            
            case 'vertical-blinds': // Dikey - dikey lameller
                this.createSlatPattern(ctx, width, height, layer, 'vertical');
                break;
            
            default: // Plain - düz renk (Fon)
                // Hafif texture dokusu ekle (gerçekçilik için)
                this.createFabricTexture(ctx, width, height, layer);
                break;
        }
    }

    /**
     * Fabric texture - Gerçekçi kumaş dokusu
     * Geliştirilmiş: Daha gerçekçi weave pattern ve depth
     */
    createFabricTexture(ctx, width, height, layer) {
        const rgb = layer.color.rgb;
        
        // 1. Base noise layer (daha ince dokulu)
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        
        // Perlin noise benzeri daha yumuşak varyasyon
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;
                
                // Weave pattern (kumaş dokusu simülasyonu)
                const weaveX = Math.sin(x / 8) * 0.5;
                const weaveY = Math.sin(y / 8) * 0.5;
                const weave = (weaveX + weaveY) * 3;
                
                // Fine grain noise
                const noise = (Math.random() - 0.5) * 8;
                
                // Combined variation
                const variation = weave + noise;
                
                data[index] = Math.max(0, Math.min(255, rgb[0] + variation));     // R
                data[index + 1] = Math.max(0, Math.min(255, rgb[1] + variation)); // G
                data[index + 2] = Math.max(0, Math.min(255, rgb[2] + variation)); // B
            }
        }
        
        ctx.putImageData(imageData, 0, 0);
        
        // 2. Subtle weave lines (kumaş iplikleri)
        ctx.save();
        ctx.globalAlpha = 0.15;
        ctx.strokeStyle = `rgb(${Math.max(0, rgb[0] - 15)}, ${Math.max(0, rgb[1] - 15)}, ${Math.max(0, rgb[2] - 15)})`;
        ctx.lineWidth = 0.5;
        
        // Yatay iplikler
        for (let y = 0; y < height; y += 4) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        
        // Dikey iplikler
        for (let x = 0; x < width; x += 4) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        
        ctx.restore();
    }

    /**
     * Wavy pattern (Tül için)
     */
    createWavyPattern(ctx, width, height, layer, direction) {
        const rgb = layer.color.rgb;
        ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.3)`;
        ctx.lineWidth = 2;
        
        if (direction === 'vertical') {
            // Daha belirgin dalgalı çizgiler
            for (let x = 0; x < width; x += 25) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                for (let y = 0; y < height; y += 3) {
                    const offset = Math.sin(y / 25) * 3;
                    ctx.lineTo(x + offset, y);
                }
                ctx.stroke();
            }
        }
    }

    /**
     * Slat pattern (Stor/Dikey için)
     */
    createSlatPattern(ctx, width, height, layer, direction) {
        const rgb = layer.color.rgb;
        
        if (direction === 'horizontal') {
            // Stor - yatay çıtalar (daha belirgin)
            const slatHeight = 25;
            for (let y = 0; y < height; y += slatHeight * 2) {
                // Koyu çıta
                ctx.fillStyle = `rgba(${Math.max(0, rgb[0] - 30)}, ${Math.max(0, rgb[1] - 30)}, ${Math.max(0, rgb[2] - 30)}, 0.4)`;
                ctx.fillRect(0, y, width, slatHeight);
                
                // Çıta çizgisi
                ctx.strokeStyle = `rgba(${Math.max(0, rgb[0] - 50)}, ${Math.max(0, rgb[1] - 50)}, ${Math.max(0, rgb[2] - 50)}, 0.6)`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(0, y + slatHeight);
                ctx.lineTo(width, y + slatHeight);
                ctx.stroke();
            }
        } else { // vertical - Dikey lameller
            const slatWidth = 20;
            for (let x = 0; x < width; x += slatWidth * 2) {
                // Koyu çıta
                ctx.fillStyle = `rgba(${Math.max(0, rgb[0] - 30)}, ${Math.max(0, rgb[1] - 30)}, ${Math.max(0, rgb[2] - 30)}, 0.4)`;
                ctx.fillRect(x, 0, slatWidth, height);
                
                // Çıta çizgisi
                ctx.strokeStyle = `rgba(${Math.max(0, rgb[0] - 50)}, ${Math.max(0, rgb[1] - 50)}, ${Math.max(0, rgb[2] - 50)}, 0.6)`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x + slatWidth, 0);
                ctx.lineTo(x + slatWidth, height);
                ctx.stroke();
            }
        }
    }

    /**
     * Zebra pattern
     */
    createZebraPattern(ctx, width, height, layer) {
        const rgb = layer.color.rgb;
        const stripeHeight = 40;
        
        for (let y = 0; y < height; y += stripeHeight * 2) {
            // Opak çizgi (daha belirgin)
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.95)`;
            ctx.fillRect(0, y, width, stripeHeight);
            
            // Şeffaf çizgi (daha belirgin fark)
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.25)`;
            ctx.fillRect(0, y + stripeHeight, width, stripeHeight);
            
            // Çizgi sınırları (daha belirgin)
            ctx.strokeStyle = `rgba(${Math.max(0, rgb[0] - 20)}, ${Math.max(0, rgb[1] - 20)}, ${Math.max(0, rgb[2] - 20)}, 0.3)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, y + stripeHeight);
            ctx.lineTo(width, y + stripeHeight);
            ctx.stroke();
        }
    }

    /**
     * Pleated pattern (Plise için)
     */
    createPleatedPattern(ctx, width, height, layer) {
        const rgb = layer.color.rgb;
        const pleatWidth = 50;
        
        for (let x = 0; x < width; x += pleatWidth) {
            const gradient = ctx.createLinearGradient(x, 0, x + pleatWidth, 0);
            // Daha belirgin kıvrım efekti
            gradient.addColorStop(0, `rgba(${Math.max(0, rgb[0] - 25)}, ${Math.max(0, rgb[1] - 25)}, ${Math.max(0, rgb[2] - 25)}, 0.5)`);
            gradient.addColorStop(0.5, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.1)`);
            gradient.addColorStop(1, `rgba(${Math.max(0, rgb[0] - 25)}, ${Math.max(0, rgb[1] - 25)}, ${Math.max(0, rgb[2] - 25)}, 0.5)`);
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, 0, pleatWidth, height);
            
            // Kıvrım çizgisi (daha belirgin)
            ctx.strokeStyle = `rgba(${Math.max(0, rgb[0] - 40)}, ${Math.max(0, rgb[1] - 40)}, ${Math.max(0, rgb[2] - 40)}, 0.4)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + pleatWidth / 2, 0);
            ctx.lineTo(x + pleatWidth / 2, height);
            ctx.stroke();
        }
    }

    /**
     * Depth folds render (kıvrımlar) - Geliştirilmiş
     * Daha gerçekçi 3D kıvrım efekti
     */
    renderDepthFolds(ctx, offsetX, offsetY, corners, layer, width, height) {
        ctx.save();
        
        const rgb = layer.color.rgb;
        const foldWidth = 50; // Kıvrım genişliği
        const foldCount = Math.floor(width / foldWidth);
        
        // Her kıvrım için
        for (let i = 0; i < foldCount; i++) {
            const foldX = offsetX + corners[0] + (i * foldWidth);
            const foldCenterX = foldX + foldWidth / 2;
            
            // Kıvrım gölgesi (koyu taraf)
            ctx.save();
            ctx.globalCompositeOperation = 'multiply';
            ctx.globalAlpha = 0.4;
            
            const shadowGradient = ctx.createLinearGradient(
                foldX, offsetY + corners[1],
                foldCenterX, offsetY + corners[1]
            );
            shadowGradient.addColorStop(0, `rgba(${Math.max(0, rgb[0] - 50)}, ${Math.max(0, rgb[1] - 50)}, ${Math.max(0, rgb[2] - 50)}, 0.8)`);
            shadowGradient.addColorStop(0.5, `rgba(${Math.max(0, rgb[0] - 30)}, ${Math.max(0, rgb[1] - 30)}, ${Math.max(0, rgb[2] - 30)}, 0.4)`);
            shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = shadowGradient;
            ctx.fillRect(foldX, offsetY + corners[1], foldWidth / 2, height);
            ctx.restore();
            
            // Kıvrım highlight (açık taraf)
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = 0.25;
            
            const highlightGradient = ctx.createLinearGradient(
                foldCenterX, offsetY + corners[1],
                foldX + foldWidth, offsetY + corners[1]
            );
            highlightGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
            highlightGradient.addColorStop(0.5, `rgba(${Math.min(255, rgb[0] + 30)}, ${Math.min(255, rgb[1] + 30)}, ${Math.min(255, rgb[2] + 30)}, 0.5)`);
            highlightGradient.addColorStop(1, `rgba(${Math.min(255, rgb[0] + 20)}, ${Math.min(255, rgb[1] + 20)}, ${Math.min(255, rgb[2] + 20)}, 0.3)`);
            
            ctx.fillStyle = highlightGradient;
            ctx.fillRect(foldCenterX, offsetY + corners[1], foldWidth / 2, height);
            ctx.restore();
            
            // Kıvrım çizgisi (derinlik hissi)
            ctx.save();
            ctx.globalCompositeOperation = 'multiply';
            ctx.globalAlpha = 0.3;
            ctx.strokeStyle = `rgba(${Math.max(0, rgb[0] - 60)}, ${Math.max(0, rgb[1] - 60)}, ${Math.max(0, rgb[2] - 60)}, 0.6)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(foldCenterX, offsetY + corners[1]);
            ctx.lineTo(foldCenterX, offsetY + corners[1] + height);
            ctx.stroke();
            ctx.restore();
        }

        ctx.restore();
    }

    /**
     * Shadows render (kenar gölgeleri) - Geliştirilmiş
     * Daha gerçekçi ambient occlusion ve depth shadows
     */
    renderShadows(ctx, offsetX, offsetY, corners, layer, width, height) {
        ctx.save();
        
        const shadowSize = Math.min(width, height) * 0.08;
        const shadowIntensity = 0.6;

        // Üst gölge (perde üst kenarından gelen gölge)
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = shadowIntensity;
        
        const topGradient = ctx.createLinearGradient(
            offsetX + corners[0], offsetY + corners[1],
            offsetX + corners[2], offsetY + corners[1] + shadowSize * 2
        );
        topGradient.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
        topGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.4)');
        topGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = topGradient;
        ctx.fillRect(offsetX + corners[0], offsetY + corners[1], width, shadowSize * 2);
        ctx.restore();

        // Sol kenar gölge
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = shadowIntensity * 0.7;
        
        const leftGradient = ctx.createLinearGradient(
            offsetX + corners[0], offsetY + corners[1],
            offsetX + corners[0] + shadowSize * 2, offsetY + corners[1]
        );
        leftGradient.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
        leftGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.3)');
        leftGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = leftGradient;
        ctx.fillRect(offsetX + corners[0], offsetY + corners[1], shadowSize * 2, height);
        ctx.restore();

        // Sağ kenar gölge
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = shadowIntensity * 0.7;
        
        const rightGradient = ctx.createLinearGradient(
            offsetX + corners[2], offsetY + corners[3],
            offsetX + corners[2] - shadowSize * 2, offsetY + corners[3]
        );
        rightGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        rightGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.3)');
        rightGradient.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
        ctx.fillStyle = rightGradient;
        ctx.fillRect(offsetX + corners[2] - shadowSize * 2, offsetY + corners[3], shadowSize * 2, height);
        ctx.restore();

        // Alt kenar gölge (hafif)
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = shadowIntensity * 0.4;
        
        const bottomGradient = ctx.createLinearGradient(
            offsetX + corners[6], offsetY + corners[7],
            offsetX + corners[4], offsetY + corners[5] - shadowSize
        );
        bottomGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        bottomGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.2)');
        bottomGradient.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
        ctx.fillStyle = bottomGradient;
        ctx.fillRect(offsetX + corners[6], offsetY + corners[7] - shadowSize, width, shadowSize);
        ctx.restore();

        ctx.restore();
    }

    /**
     * Highlights render (ışık yansıması) - Geliştirilmiş
     * Daha gerçekçi ışık yansıması ve specular highlights
     */
    renderHighlights(ctx, offsetX, offsetY, corners, layer, width, height) {
        ctx.save();
        
        const rgb = layer.color.rgb;
        
        // 1. Ana ışık yansıması (üstten gelen ışık)
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = 0.25;
        
        const centerX = offsetX + corners[0] + width / 2;
        const lightY = offsetY + corners[1] + height * 0.25; // Üst kısımdan ışık
        
        const mainHighlight = ctx.createRadialGradient(
            centerX, lightY,
            0,
            centerX, lightY,
            Math.min(width, height) * 0.5
        );
        
        mainHighlight.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        mainHighlight.addColorStop(0.5, 'rgba(255, 255, 255, 0.15)');
        mainHighlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = mainHighlight;
        ctx.fillRect(offsetX + corners[0], offsetY + corners[1], width, height);
        ctx.restore();
        
        // 2. Kıvrım highlight'ları (kıvrımların açık tarafları)
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.15;
        
        const foldWidth = 50;
        const foldCount = Math.floor(width / foldWidth);
        
        for (let i = 0; i < foldCount; i++) {
            const foldX = offsetX + corners[0] + (i * foldWidth);
            const foldCenterX = foldX + foldWidth / 2;
            
            // Kıvrım highlight (açık taraf)
            const foldHighlight = ctx.createLinearGradient(
                foldCenterX, offsetY + corners[1],
                foldX + foldWidth, offsetY + corners[1]
            );
            foldHighlight.addColorStop(0, 'rgba(255, 255, 255, 0)');
            foldHighlight.addColorStop(0.3, `rgba(${Math.min(255, rgb[0] + 40)}, ${Math.min(255, rgb[1] + 40)}, ${Math.min(255, rgb[2] + 40)}, 0.3)`);
            foldHighlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.fillStyle = foldHighlight;
            ctx.fillRect(foldCenterX, offsetY + corners[1], foldWidth / 2, height);
        }
        
        ctx.restore();
        
        // 3. Kenar highlight (hafif rim light)
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.1;
        
        const rimSize = Math.min(width, height) * 0.02;
        const rimGradient = ctx.createLinearGradient(
            offsetX + corners[0], offsetY + corners[1],
            offsetX + corners[0] + rimSize, offsetY + corners[1]
        );
        rimGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        rimGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = rimGradient;
        // Sol kenar
        ctx.fillRect(offsetX + corners[0], offsetY + corners[1], rimSize, height);
        // Üst kenar
        ctx.fillRect(offsetX + corners[0], offsetY + corners[1], width, rimSize);
        
        ctx.restore();

        ctx.restore();
    }

    /**
     * Texture cache temizle
     */
    clearCache() {
        this.textureCache.clear();
    }

    /**
     * Özel cam köşe noktalarını ayarla
     */
    setCustomWindowCorners(corners) {
        // 8 değer olmalı: [x1, y1, x2, y2, x3, y3, x4, y4]
        if (corners && corners.length === 8) {
            this.customWindowCorners = corners;
            this.render(); // Render'ı güncelle
        }
    }

    /**
     * Özel cam köşe noktalarını sıfırla
     */
    resetWindowCorners() {
        this.customWindowCorners = null;
        this.render(); // Render'ı güncelle
    }
}
