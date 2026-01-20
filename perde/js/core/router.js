/**
 * Simple Client-Side Router
 * Ekranlar arası geçiş yönetimi
 */

class Router {
    constructor() {
        this.screens = {
            'login': document.getElementById('login-screen'),
            'app': document.getElementById('app-screen')
        };
    }

    /**
     * Belirtilen ekrana geçiş yap
     */
    navigateTo(screenName) {
        // Tüm ekranları gizle
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });

        // Hedef ekranı göster
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('active');
        } else {
            console.error(`Screen not found: ${screenName}`);
        }
    }

    /**
     * Mevcut ekranı döndür
     */
    getCurrentScreen() {
        for (const [name, screen] of Object.entries(this.screens)) {
            if (screen.classList.contains('active')) {
                return name;
            }
        }
        return null;
    }
}

// Singleton instance
const router = new Router();
