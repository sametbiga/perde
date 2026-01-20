/**
 * Perde Türleri Tanımları
 */

const CURTAIN_TYPES = {
    'tul': {
        id: 'tul',
        name: 'Tül',
        description: 'İnce, şeffaf tül perde',
        defaultOpacity: 0.7,
        texturePattern: 'vertical-wavy', // Render için pattern tipi
        requiresBacking: false // Fon perdesi gerektirir mi?
    },
    'fon': {
        id: 'fon',
        name: 'Fon',
        description: 'Opak fon perdesi',
        defaultOpacity: 0.95,
        texturePattern: 'plain',
        requiresBacking: false
    },
    'stor': {
        id: 'stor',
        name: 'Stor',
        description: 'Alüminyum levha stor perde',
        defaultOpacity: 0.9,
        texturePattern: 'horizontal-slats',
        requiresBacking: false
    },
    'zebra': {
        id: 'zebra',
        name: 'Zebra',
        description: 'Alternatif şeffaf-opak zebra perde',
        defaultOpacity: 0.8,
        texturePattern: 'zebra-stripe',
        requiresBacking: false
    },
    'plise': {
        id: 'plise',
        name: 'Plise',
        description: 'Kıvrımlı plise perde',
        defaultOpacity: 0.9,
        texturePattern: 'pleated-folds',
        requiresBacking: false
    },
    'dikey': {
        id: 'dikey',
        name: 'Dikey',
        description: 'Dikey lamelli perde',
        defaultOpacity: 0.85,
        texturePattern: 'vertical-blinds',
        requiresBacking: false
    }
};

/**
 * Perde türü bilgisini al
 */
function getCurtainType(typeId) {
    return CURTAIN_TYPES[typeId] || null;
}

/**
 * Tüm perde türlerini listele
 */
function getAllCurtainTypes() {
    return Object.values(CURTAIN_TYPES);
}
