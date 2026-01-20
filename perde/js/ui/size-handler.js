/**
 * Size Handler - Perde pozisyonu ve boyutu yönetimi (sürükle-bırak)
 */

class SizeHandler {
    constructor(canvasManager, curtainRenderer, onSizeChange) {
        this.canvasManager = canvasManager;
        this.curtainRenderer = curtainRenderer;
        this.onSizeChange = onSizeChange || (() => {});
        
        this.isDragging = false;
        this.dragMode = null; // 'move' veya 'resize'
        this.resizeCorner = null; // Hangi köşe sürükleniyor
        this.dragStart = { x: 0, y: 0 };
        this.windowRect = null; // {x, y, width, height} - Perde dikdörtgeni
        this.startRect = null; // Sürükleme başlangıç rect'i
        
        this.setupCanvasHandlers();
    }


    /**
     * Canvas handler'ları kur (drag & drop - perde taşıma)
     */
    setupCanvasHandlers() {
        const canvas = this.canvasManager.getCanvas();
        
        // Mouse events
        canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        canvas.addEventListener('mouseleave', () => this.handleMouseUp(null));
        
        // Touch events (tablet için)
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousedown', {
                clientX: touch.clientX,
                clientY: touch.clientY,
                bubbles: true
            });
            this.handleMouseDown(mouseEvent);
        }, { passive: false });
        
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousemove', {
                clientX: touch.clientX,
                clientY: touch.clientY,
                bubbles: true
            });
            this.handleMouseMove(mouseEvent);
        }, { passive: false });
        
        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.handleMouseUp(null);
        }, { passive: false });
    }

    /**
     * Mouse/Touch koordinatlarını canvas koordinatlarına çevir
     * drawParams koordinat sistemine göre
     */
    getCanvasCoordinates(clientX, clientY) {
        const canvas = this.canvasManager.getCanvas();
        const rect = canvas.getBoundingClientRect();
        const drawParams = this.canvasManager.getDrawParams();
        
        if (!drawParams) {
            return { x: 0, y: 0 };
        }
        
        // Canvas içindeki pixel koordinatları
        const canvasX = clientX - rect.left;
        const canvasY = clientY - rect.top;
        
        // DrawParams bilgileri
        const { offsetX, offsetY, drawWidth, drawHeight } = drawParams;
        
        // Canvas boyutları
        const actualCanvasWidth = rect.width;
        const actualCanvasHeight = rect.height;
        
        // Oran hesapla
        const scaleX = drawWidth / actualCanvasWidth;
        const scaleY = drawHeight / actualCanvasHeight;
        
        // Draw area koordinat sistemine çevir
        const relativeX = (canvasX * scaleX) + offsetX;
        const relativeY = (canvasY * scaleY) + offsetY;
        
        return {
            x: relativeX,
            y: relativeY
        };
    }

    /**
     * Belirtilen koordinat perde alanında mı?
     * x, y zaten drawParams koordinat sisteminde
     */
    isPointInCurtainArea(x, y) {
        if (!this.windowRect) {
            // Eğer windowRect yoksa, load et
            this.loadWindowRect();
            if (!this.windowRect) return false;
        }
        
        const rectX = this.windowRect.x;
        const rectY = this.windowRect.y;
        const rectWidth = this.windowRect.width;
        const rectHeight = this.windowRect.height;
        
        return (x >= rectX && x <= rectX + rectWidth &&
                y >= rectY && y <= rectY + rectHeight);
    }

    /**
     * Mouse down handler
     */
    handleMouseDown(e) {
        // Eğer perde katmanı yoksa taşıma yapma
        if (this.curtainRenderer.curtainLayers.length === 0) return;
        
        const coords = this.getCanvasCoordinates(e.clientX, e.clientY);
        
        if (!this.windowRect) {
            this.loadWindowRect();
        }
        
        if (!this.windowRect) return;
        
        // Köşe noktası kontrolü (boyutlandırma)
        const corner = this.getCornerAt(coords.x, coords.y);
        if (corner) {
            this.isDragging = true;
            this.dragMode = 'resize';
            this.resizeCorner = corner;
            this.dragStart.x = coords.x;
            this.dragStart.y = coords.y;
            this.startRect = { ...this.windowRect };
            
            const canvas = this.canvasManager.getCanvas();
            canvas.style.cursor = this.getResizeCursor(corner);
            e.preventDefault();
            return;
        }
        
        // Perde merkezi kontrolü (taşıma)
        if (this.isPointInCurtainArea(coords.x, coords.y) && !this.isCornerArea(coords.x, coords.y)) {
            this.isDragging = true;
            this.dragMode = 'move';
            this.dragStart.x = coords.x;
            this.dragStart.y = coords.y;
            this.startRect = { ...this.windowRect };
            
            const canvas = this.canvasManager.getCanvas();
            canvas.style.cursor = 'grabbing';
            e.preventDefault();
        }
    }
    
    /**
     * Köşe alanında mı? (köşe çevresinde küçük bir alan)
     */
    isCornerArea(x, y) {
        if (!this.windowRect) return false;
        const cornerRadius = 20; // Piksel cinsinden
        
        const corners = [
            { x: this.windowRect.x, y: this.windowRect.y }, // top-left
            { x: this.windowRect.x + this.windowRect.width, y: this.windowRect.y }, // top-right
            { x: this.windowRect.x, y: this.windowRect.y + this.windowRect.height }, // bottom-left
            { x: this.windowRect.x + this.windowRect.width, y: this.windowRect.y + this.windowRect.height } // bottom-right
        ];
        
        for (const corner of corners) {
            const dist = Math.sqrt(Math.pow(x - corner.x, 2) + Math.pow(y - corner.y, 2));
            if (dist <= cornerRadius) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * Belirtilen koordinatta köşe var mı?
     */
    getCornerAt(x, y) {
        if (!this.windowRect) return null;
        const cornerRadius = 20; // Piksel cinsinden
        
        const corners = [
            { name: 'top-left', x: this.windowRect.x, y: this.windowRect.y },
            { name: 'top-right', x: this.windowRect.x + this.windowRect.width, y: this.windowRect.y },
            { name: 'bottom-left', x: this.windowRect.x, y: this.windowRect.y + this.windowRect.height },
            { name: 'bottom-right', x: this.windowRect.x + this.windowRect.width, y: this.windowRect.y + this.windowRect.height }
        ];
        
        for (const corner of corners) {
            const dist = Math.sqrt(Math.pow(x - corner.x, 2) + Math.pow(y - corner.y, 2));
            if (dist <= cornerRadius) {
                return corner.name;
            }
        }
        return null;
    }
    
    /**
     * Köşe tipine göre cursor
     */
    getResizeCursor(corner) {
        switch (corner) {
            case 'top-left':
            case 'bottom-right':
                return 'nwse-resize';
            case 'top-right':
            case 'bottom-left':
                return 'nesw-resize';
            default:
                return 'move';
        }
    }

    /**
     * Mouse move handler
     * Geliştirilmiş: Daha smooth drag ve performans optimizasyonu
     */
    handleMouseMove(e) {
        const canvas = this.canvasManager.getCanvas();
        const coords = this.getCanvasCoordinates(e.clientX, e.clientY);
        
        // Sürükleme devam ediyorsa
        if (this.isDragging && this.startRect) {
            const drawParams = this.canvasManager.getDrawParams();
            if (!drawParams) return;
            
            // Fare hareket mesafesi
            const deltaX = coords.x - this.dragStart.x;
            const deltaY = coords.y - this.dragStart.y;
            
            if (this.dragMode === 'move') {
                // TAŞIMA: Perdeyi hareket ettir
                let newX = this.startRect.x + deltaX;
                let newY = this.startRect.y + deltaY;
                
                // Canvas sınırları içinde tut
                const maxX = drawParams.drawWidth - this.windowRect.width;
                const maxY = drawParams.drawHeight - this.windowRect.height;
                newX = Math.max(0, Math.min(maxX, newX));
                newY = Math.max(0, Math.min(maxY, newY));
                
                this.windowRect = {
                    x: newX,
                    y: newY,
                    width: this.startRect.width,
                    height: this.startRect.height
                };
            } else if (this.dragMode === 'resize' && this.resizeCorner) {
                // BOYUTLANDIRMA: Köşeden sürükleyerek boyut değiştir
                this.resizeFromCorner(this.resizeCorner, deltaX, deltaY);
            }
            
            // Rect'i uygula (render tetiklenir)
            this.applyRect();
        } else {
            // Hover efekti (sadece perde varsa)
            if (this.curtainRenderer.curtainLayers.length === 0) {
                canvas.style.cursor = 'default';
                return;
            }
            
            if (!this.windowRect) {
                this.loadWindowRect();
            }
            
            if (this.windowRect) {
                const corner = this.getCornerAt(coords.x, coords.y);
                if (corner) {
                    canvas.style.cursor = this.getResizeCursor(corner);
                } else if (this.isPointInCurtainArea(coords.x, coords.y)) {
                    canvas.style.cursor = 'grab';
                } else {
                    canvas.style.cursor = 'default';
                }
            }
        }
    }
    
    /**
     * Köşeden boyutlandır
     * Geliştirilmiş: En-boy oranı koruma ve daha iyi sınır kontrolü
     */
    resizeFromCorner(corner, deltaX, deltaY) {
        if (!this.startRect) return;
        
        const drawParams = this.canvasManager.getDrawParams();
        if (!drawParams) return;
        
        let newX = this.startRect.x;
        let newY = this.startRect.y;
        let newWidth = this.startRect.width;
        let newHeight = this.startRect.height;
        
        // Aspect ratio koruma (Shift tuşu basılı değilse serbest, basılıysa koru)
        // Şimdilik her zaman koruyoruz (tablet için daha iyi UX)
        const maintainAspectRatio = true;
        const aspectRatio = this.startRect.width / this.startRect.height;
        
        switch (corner) {
            case 'top-left':
                newX = this.startRect.x + deltaX;
                newY = this.startRect.y + deltaY;
                newWidth = this.startRect.width - deltaX;
                newHeight = this.startRect.height - deltaY;
                
                if (maintainAspectRatio) {
                    // En-boy oranını koru (daha büyük değişikliği kullan)
                    const widthChange = Math.abs(deltaX);
                    const heightChange = Math.abs(deltaY);
                    if (widthChange > heightChange) {
                        newHeight = newWidth / aspectRatio;
                        newY = this.startRect.y + this.startRect.height - newHeight;
                    } else {
                        newWidth = newHeight * aspectRatio;
                        newX = this.startRect.x + this.startRect.width - newWidth;
                    }
                }
                break;
            case 'top-right':
                newY = this.startRect.y + deltaY;
                newWidth = this.startRect.width + deltaX;
                newHeight = this.startRect.height - deltaY;
                
                if (maintainAspectRatio) {
                    const widthChange = Math.abs(deltaX);
                    const heightChange = Math.abs(deltaY);
                    if (widthChange > heightChange) {
                        newHeight = newWidth / aspectRatio;
                        newY = this.startRect.y + this.startRect.height - newHeight;
                    } else {
                        newWidth = newHeight * aspectRatio;
                    }
                }
                break;
            case 'bottom-left':
                newX = this.startRect.x + deltaX;
                newWidth = this.startRect.width - deltaX;
                newHeight = this.startRect.height + deltaY;
                
                if (maintainAspectRatio) {
                    const widthChange = Math.abs(deltaX);
                    const heightChange = Math.abs(deltaY);
                    if (widthChange > heightChange) {
                        newHeight = newWidth / aspectRatio;
                    } else {
                        newWidth = newHeight * aspectRatio;
                        newX = this.startRect.x + this.startRect.width - newWidth;
                    }
                }
                break;
            case 'bottom-right':
                newWidth = this.startRect.width + deltaX;
                newHeight = this.startRect.height + deltaY;
                
                if (maintainAspectRatio) {
                    const widthChange = Math.abs(deltaX);
                    const heightChange = Math.abs(deltaY);
                    if (widthChange > heightChange) {
                        newHeight = newWidth / aspectRatio;
                    } else {
                        newWidth = newHeight * aspectRatio;
                    }
                }
                break;
        }
        
        // Minimum boyut kontrolü
        const minSize = 80; // Tablet için daha büyük minimum
        if (newWidth < minSize) {
            newWidth = minSize;
            if (maintainAspectRatio) {
                newHeight = newWidth / aspectRatio;
            }
            if (corner === 'top-left' || corner === 'bottom-left') {
                newX = this.startRect.x + this.startRect.width - newWidth;
            }
        }
        if (newHeight < minSize) {
            newHeight = minSize;
            if (maintainAspectRatio) {
                newWidth = newHeight * aspectRatio;
            }
            if (corner === 'top-left' || corner === 'top-right') {
                newY = this.startRect.y + this.startRect.height - newHeight;
            }
        }
        
        // Canvas sınırları içinde tut
        const maxX = drawParams.drawWidth;
        const maxY = drawParams.drawHeight;
        
        if (newX < 0) {
            newWidth += newX;
            newX = 0;
            if (maintainAspectRatio) {
                newHeight = newWidth / aspectRatio;
            }
        }
        if (newY < 0) {
            newHeight += newY;
            newY = 0;
            if (maintainAspectRatio) {
                newWidth = newHeight * aspectRatio;
            }
        }
        if (newX + newWidth > maxX) {
            newWidth = maxX - newX;
            if (maintainAspectRatio) {
                newHeight = newWidth / aspectRatio;
            }
        }
        if (newY + newHeight > maxY) {
            newHeight = maxY - newY;
            if (maintainAspectRatio) {
                newWidth = newHeight * aspectRatio;
            }
        }
        
        this.windowRect = {
            x: newX,
            y: newY,
            width: newWidth,
            height: newHeight
        };
    }

    /**
     * Mouse up handler
     */
    handleMouseUp(e) {
        const canvas = this.canvasManager.getCanvas();
        
        if (this.isDragging) {
            this.isDragging = false;
            this.dragMode = null;
            this.resizeCorner = null;
            this.startRect = null;
            canvas.style.cursor = 'default';
        }
    }


    /**
     * Rect'i render'a uygula
     * Geliştirilmiş: Render'ı tetikle ve state'i güncelle
     * Performans: Render zaten debounce'lu, bu yüzden direkt çağırabiliriz
     */
    applyRect() {
        if (!this.windowRect) return;
        
        const corners = [
            this.windowRect.x,
            this.windowRect.y,
            this.windowRect.x + this.windowRect.width,
            this.windowRect.y,
            this.windowRect.x + this.windowRect.width,
            this.windowRect.y + this.windowRect.height,
            this.windowRect.x,
            this.windowRect.y + this.windowRect.height
        ];
        
        this.curtainRenderer.setCustomWindowCorners(corners);
        
        // Render'ı tetikle (debounce'lu, performanslı)
        this.curtainRenderer.render();
        
        // Callback
        this.onSizeChange();
    }

    /**
     * Otomatik pozisyon ayarla (perde seçildiğinde)
     */
    autoPositionCurtain() {
        const drawParams = this.canvasManager.getDrawParams();
        if (!drawParams) return;
        
        // Varsayılan köşe noktalarını kullan
        const defaultCorners = PerspectiveUtils.getDefaultWindowCorners(
            drawParams.drawWidth,
            drawParams.drawHeight
        );
        
        const x1 = defaultCorners[0];
        const y1 = defaultCorners[1];
        const x2 = defaultCorners[2];
        const y2 = defaultCorners[3];
        const x3 = defaultCorners[4];
        const y3 = defaultCorners[5];
        const x4 = defaultCorners[6];
        const y4 = defaultCorners[7];
        
        const minX = Math.min(x1, x2, x3, x4);
        const minY = Math.min(y1, y2, y3, y4);
        const maxX = Math.max(x1, x2, x3, x4);
        const maxY = Math.max(y1, y2, y3, y4);
        
        this.windowRect = {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY
        };
        
        // Render'a uygula
        this.applyRect();
    }

    /**
     * Window rect'i yükle (mevcut veya varsayılan)
     */
    loadWindowRect() {
        const drawParams = this.canvasManager.getDrawParams();
        if (!drawParams) return;
        
        // Özel köşe noktaları varsa kullan, yoksa varsayılan
        const customCorners = this.curtainRenderer.customWindowCorners;
        if (customCorners && customCorners.length === 8) {
            // Mevcut köşe noktalarından rect hesapla
            const x1 = customCorners[0];
            const y1 = customCorners[1];
            const x2 = customCorners[2];
            const y2 = customCorners[3];
            const x3 = customCorners[4];
            const y3 = customCorners[5];
            const x4 = customCorners[6];
            const y4 = customCorners[7];
            
            const minX = Math.min(x1, x2, x3, x4);
            const minY = Math.min(y1, y2, y3, y4);
            const maxX = Math.max(x1, x2, x3, x4);
            const maxY = Math.max(y1, y2, y3, y4);
            
            this.windowRect = {
                x: minX,
                y: minY,
                width: maxX - minX,
                height: maxY - minY
            };
        } else {
            // Varsayılan rect
            this.autoPositionCurtain();
        }
    }

    /**
     * Boyutu sıfırla
     */
    resetSize() {
        this.cornerPoints = [];
        this.curtainRenderer.resetWindowCorners();
        this.updateUI();
        this.onSizeChange();
    }


}
