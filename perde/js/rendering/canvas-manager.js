/**
 * Canvas Manager - Canvas lifecycle ve resize yönetimi
 */

class CanvasManager {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            throw new Error(`Canvas not found: ${canvasId}`);
        }

        this.ctx = this.canvas.getContext('2d', {
            alpha: true,
            willReadFrequently: false
        });

        this.backgroundImage = null;
        this.backgroundImageData = null; // Cached image data

        this.setupResizeHandler();
    }

    /**
     * Canvas resize handler
     */
    setupResizeHandler() {
        // ResizeObserver kullanarak container boyutunu izle
        const container = this.canvas.parentElement;
        
        const resizeObserver = new ResizeObserver(() => {
            this.resizeCanvas();
        });

        resizeObserver.observe(container);

        // İlk resize
        this.resizeCanvas();
    }

    /**
     * Canvas'ı container'a göre resize et
     */
    resizeCanvas() {
        const container = this.canvas.parentElement;
        const containerRect = container.getBoundingClientRect();

        // Canvas display size
        this.canvas.style.width = containerRect.width + 'px';
        this.canvas.style.height = containerRect.height + 'px';

        // Canvas internal size (device pixel ratio için)
        const dpr = window.devicePixelRatio || 1;
        const displayWidth = containerRect.width;
        const displayHeight = containerRect.height;

        // Internal resolution
        this.canvas.width = displayWidth * dpr;
        this.canvas.height = displayHeight * dpr;

        // Context scale
        this.ctx.scale(dpr, dpr);

        // Background image varsa yeniden çiz
        if (this.backgroundImage) {
            this.drawBackground();
        }
    }

    /**
     * Background image ayarla
     */
    setBackgroundImage(image) {
        this.backgroundImage = image;
        this.drawBackground();
    }

    /**
     * Background image çiz
     */
    drawBackground() {
        if (!this.backgroundImage) return;

        const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
        const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);

        // Clear canvas
        this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // Calculate aspect-fit dimensions
        const imgAspect = this.backgroundImage.width / this.backgroundImage.height;
        const canvasAspect = canvasWidth / canvasHeight;

        let drawWidth, drawHeight, offsetX, offsetY;

        if (imgAspect > canvasAspect) {
            // Image is wider
            drawWidth = canvasWidth;
            drawHeight = canvasWidth / imgAspect;
            offsetX = 0;
            offsetY = (canvasHeight - drawHeight) / 2;
        } else {
            // Image is taller
            drawHeight = canvasHeight;
            drawWidth = canvasHeight * imgAspect;
            offsetX = (canvasWidth - drawWidth) / 2;
            offsetY = 0;
        }

        // Draw background
        this.ctx.drawImage(
            this.backgroundImage,
            offsetX,
            offsetY,
            drawWidth,
            drawHeight
        );

        // Store draw parameters for curtain rendering
        this.drawParams = {
            offsetX,
            offsetY,
            drawWidth,
            drawHeight,
            canvasWidth: canvasWidth,
            canvasHeight: canvasHeight
        };

        // Cache image data (ilk sürümde basit tutuyoruz)
        this.backgroundImageData = this.ctx.getImageData(0, 0, canvasWidth, canvasHeight);
    }

    /**
     * Background image kaldır
     */
    clearBackground() {
        this.backgroundImage = null;
        this.backgroundImageData = null;
        
        const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
        const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);
        
        this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    }

    /**
     * Canvas'ı temizle
     */
    clear() {
        const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
        const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);
        this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    }

    /**
     * Draw parameters al (curtain renderer için)
     */
    getDrawParams() {
        return this.drawParams || null;
    }

    /**
     * Context al
     */
    getContext() {
        return this.ctx;
    }

    /**
     * Canvas element al
     */
    getCanvas() {
        return this.canvas;
    }
}
