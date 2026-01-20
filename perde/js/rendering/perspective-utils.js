/**
 * Perspective Transformation Utilities
 * Fotoğraf perspektifine uygun transform hesaplamaları
 */

class PerspectiveUtils {
    /**
     * 4 nokta kullanarak perspective transform matrisi oluştur
     * @param {Array} srcPoints - Kaynak 4 köşe noktası [x1,y1, x2,y2, x3,y3, x4,y4]
     * @param {Array} dstPoints - Hedef 4 köşe noktası
     * @returns {Object} Transform parametreleri
     */
    static calculatePerspectiveTransform(srcPoints, dstPoints) {
        // Homogeneous coordinates kullanarak perspective transformation
        // Basitleştirilmiş versiyon: Canvas API'nin doğrudan desteği yok
        // getImageData ve putImageData ile manual interpolation yapılabilir
        
        // Şimdilik basit bir yaklaşım: 
        // Cam çerçevesi köşeleri tespit edildiğinde kullanılacak
        // İlk versiyonda manuel corner selection yerine
        // otomatik corner detection veya default rectangular area
        
        return {
            srcPoints,
            dstPoints,
            // Transform hesaplama (ileride CV veya manual corner selection ile)
            needsTransform: false // İlk versiyonda false
        };
    }

    /**
     * Cam çerçevesi için varsayılan köşe noktaları
     * Fotoğraf boyutuna göre hesaplanır
     */
    static getDefaultWindowCorners(imageWidth, imageHeight) {
        // Fotoğrafın merkezinde, %70 genişlik ve yükseklikte bir dikdörtgen
        const marginX = imageWidth * 0.15;
        const marginY = imageHeight * 0.15;
        const width = imageWidth * 0.7;
        const height = imageHeight * 0.7;

        return [
            marginX, marginY,                    // Sol üst
            marginX + width, marginY,            // Sağ üst
            marginX + width, marginY + height,   // Sağ alt
            marginX, marginY + height            // Sol alt
        ];
    }

    /**
     * Perspective warp uygula (basit versiyon)
     * Canvas API'nin doğrudan perspective desteği olmadığı için
     * basit scaling ve positioning kullanıyoruz
     * İleride WebGL veya manual pixel interpolation ile geliştirilebilir
     */
    static applyPerspectiveWarp(ctx, image, corners, targetWidth, targetHeight) {
        // İlk versiyon: Basit rectangular placement
        // İleride: Gerçek perspective transformation
        
        const [x1, y1, x2, y2, x3, y3, x4, y4] = corners;
        
        // Basit dikdörtgen alan hesaplama
        const minX = Math.min(x1, x2, x3, x4);
        const minY = Math.min(y1, y2, y3, y4);
        const maxX = Math.max(x1, x2, x3, x4);
        const maxY = Math.max(y1, y2, y3, y4);
        
        const width = maxX - minX;
        const height = maxY - minY;

        // Perde görselini bu alana yerleştir
        ctx.drawImage(image, minX, minY, width, height);
    }

    /**
     * Fotoğraftan basit depth map oluştur (gölge için)
     * Cam bölgesi önde, kenarlar arkada varsayılır
     */
    static createSimpleDepthMap(width, height, windowCorners) {
        const depthMap = new Float32Array(width * height);
        
        const [x1, y1, x2, y2, x3, y3, x4, y4] = windowCorners;
        const minX = Math.min(x1, x2, x3, x4);
        const minY = Math.min(y1, y2, y3, y4);
        const maxX = Math.max(x1, x2, x3, x4);
        const maxY = Math.max(y1, y2, y3, y4);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = y * width + x;
                
                // Cam içi bölge: derinlik 1.0 (en önde)
                if (x >= minX && x <= maxX && y >= minY && y <= maxY) {
                    depthMap[index] = 1.0;
                } else {
                    // Kenarlar: mesafeye göre derinlik azalır
                    const distX = Math.min(Math.abs(x - minX), Math.abs(x - maxX));
                    const distY = Math.min(Math.abs(y - minY), Math.abs(y - maxY));
                    const dist = Math.sqrt(distX * distX + distY * distY);
                    const maxDist = Math.max(width, height) * 0.2;
                    depthMap[index] = Math.max(0.3, 1.0 - (dist / maxDist));
                }
            }
        }

        return depthMap;
    }
}
