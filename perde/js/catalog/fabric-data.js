/**
 * Kumaş ve Renk Katalogları
 * Gerçekçi, profesyonel renk paletleri
 */

const FABRIC_COLORS = {
    // Beyaz Tonları
    'white': { name: 'Beyaz', hex: '#FFFFFF', rgb: [255, 255, 255], category: 'neutral' },
    'cream': { name: 'Krem', hex: '#F5F5DC', rgb: [245, 245, 220], category: 'neutral' },
    'ivory': { name: 'Fildişi', hex: '#FFFFF0', rgb: [255, 255, 240], category: 'neutral' },
    'beige': { name: 'Bej', hex: '#F5F5DC', rgb: [245, 245, 220], category: 'neutral' },

    // Gri Tonları
    'light-gray': { name: 'Açık Gri', hex: '#E8E8E8', rgb: [232, 232, 232], category: 'neutral' },
    'gray': { name: 'Gri', hex: '#808080', rgb: [128, 128, 128], category: 'neutral' },
    'charcoal': { name: 'Kömür', hex: '#36454F', rgb: [54, 69, 79], category: 'neutral' },

    // Mavi Tonları
    'sky-blue': { name: 'Gökyüzü Mavisi', hex: '#87CEEB', rgb: [135, 206, 235], category: 'cool' },
    'navy': { name: 'Lacivert', hex: '#001F3F', rgb: [0, 31, 63], category: 'cool' },
    'steel-blue': { name: 'Çelik Mavisi', hex: '#4682B4', rgb: [70, 130, 180], category: 'cool' },

    // Yeşil Tonları
    'sage': { name: 'Adaçayı', hex: '#9CAF88', rgb: [156, 175, 136], category: 'cool' },
    'forest': { name: 'Orman', hex: '#228B22', rgb: [34, 139, 34], category: 'cool' },
    'mint': { name: 'Nane', hex: '#98FF98', rgb: [152, 255, 152], category: 'cool' },

    // Sıcak Tonlar
    'terracotta': { name: 'Terakota', hex: '#E2725B', rgb: [226, 114, 91], category: 'warm' },
    'coral': { name: 'Mercan', hex: '#FF7F50', rgb: [255, 127, 80], category: 'warm' },
    'mustard': { name: 'Hardal', hex: '#FFDB58', rgb: [255, 219, 88], category: 'warm' },

    // Kahverengi Tonları
    'tan': { name: 'Bronz', hex: '#D2B48C', rgb: [210, 180, 140], category: 'warm' },
    'cocoa': { name: 'Kakao', hex: '#8B4513', rgb: [139, 69, 19], category: 'warm' },
    'espresso': { name: 'Espresso', hex: '#3C2414', rgb: [60, 36, 20], category: 'warm' },

    // Pastel Olmayan Canlı Tonlar
    'emerald': { name: 'Zümrüt', hex: '#50C878', rgb: [80, 200, 120], category: 'vibrant' },
    'royal-blue': { name: 'Kraliyet Mavisi', hex: '#4169E1', rgb: [65, 105, 225], category: 'vibrant' },
    'burgundy': { name: 'Bordo', hex: '#800020', rgb: [128, 0, 32], category: 'vibrant' },
    'plum': { name: 'Erik', hex: '#8E4585', rgb: [142, 69, 133], category: 'vibrant' }
};

/**
 * Renk bilgisini al
 */
function getFabricColor(colorId) {
    return FABRIC_COLORS[colorId] || FABRIC_COLORS['white'];
}

/**
 * Tüm renkleri listele
 */
function getAllFabricColors() {
    return Object.entries(FABRIC_COLORS).map(([id, color]) => ({
        id,
        ...color
    }));
}

/**
 * Kategoriye göre renkleri listele
 */
function getColorsByCategory(category) {
    return getAllFabricColors().filter(color => color.category === category);
}
