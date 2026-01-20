/**
 * Ana Uygulama Kontrolü
 * Sistemin başlatılması ve koordinasyonu
 */

class PerdeApp {
    constructor() {
        this.canvasManager = null;
        this.curtainRenderer = null;
        this.photoHandler = null;
        this.layerManager = null;
        this.curtainSelector = null;

        this.init();
    }

    /**
     * Uygulamayı başlat
     */
    init() {
        // Authentication kontrolü
        this.checkAuthentication();

        // Login form event'i
        this.setupLoginForm();

        // Logout event'i
        this.setupLogout();

        // Eğer giriş yapılmışsa uygulamayı başlat
        if (authManager.isAuthenticated()) {
            this.startApp();
        }
    }

    /**
     * Authentication kontrolü
     */
    checkAuthentication() {
        const session = authManager.getSession();
        if (session) {
            router.navigateTo('app');
        } else {
            router.navigateTo('login');
        }
    }

    /**
     * Login form setup
     */
    setupLoginForm() {
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const username = document.getElementById('username').value.trim();
                const password = document.getElementById('password').value;

                const errorDiv = document.getElementById('login-error');
                
                try {
                    // Login
                    await authManager.login(username, password);
                    
                    // Hata mesajını temizle
                    if (errorDiv) {
                        errorDiv.textContent = '';
                        errorDiv.classList.add('hidden');
                    }

                    // Uygulamayı başlat
                    this.startApp();
                    
                } catch (error) {
                    // Hata mesajını göster
                    if (errorDiv) {
                        errorDiv.textContent = error.message || 'Giriş başarısız';
                        errorDiv.classList.remove('hidden');
                    }
                }
            });
        }
    }

    /**
     * Logout setup
     */
    setupLogout() {
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                authManager.logout();
                router.navigateTo('login');
                
                // Form'u temizle
                const loginForm = document.getElementById('login-form');
                if (loginForm) {
                    loginForm.reset();
                }
            });
        }
    }

    /**
     * Uygulamayı başlat
     */
    startApp() {
        router.navigateTo('app');

        // Canvas Manager oluştur
        this.canvasManager = new CanvasManager('main-canvas');

        // Curtain Renderer oluştur
        this.curtainRenderer = new CurtainRenderer(this.canvasManager);

        // Photo Handler oluştur
        this.photoHandler = new PhotoHandler(
            this.canvasManager,
            (photo) => {
                // Fotoğraf yüklendiğinde render'ı yenile
                if (this.curtainRenderer) {
                    this.curtainRenderer.render();
                }
            }
        );

        // Layer Manager oluştur
        this.layerManager = new LayerManager(
            this.curtainRenderer,
            () => {
                // Katman değiştiğinde render'ı yenile
                if (this.curtainRenderer) {
                    this.curtainRenderer.render();
                }
            }
        );

        // Curtain Selector oluştur
        this.curtainSelector = new CurtainSelector(
            this.layerManager,
            (layerConfig) => {
                // Perde seçildiğinde render'ı yenile (layer manager zaten hallediyor)
            }
        );

        // Size Handler oluştur
        this.sizeHandler = new SizeHandler(
            this.canvasManager,
            this.curtainRenderer,
            () => {
                // Pozisyon değiştiğinde render'ı yenile
                if (this.curtainRenderer) {
                    this.curtainRenderer.render();
                }
            }
        );

        // Canvas resize handler (ResizeObserver zaten canvas-manager'da)
        window.addEventListener('resize', () => {
            // Debounce ile render yenile
            if (this.resizeTimeout) {
                clearTimeout(this.resizeTimeout);
            }
            
            this.resizeTimeout = setTimeout(() => {
                if (this.curtainRenderer) {
                    this.curtainRenderer.render();
                }
            }, 250);
        });
    }
}

// Uygulamayı başlat
let app;
window.app = null; // Global erişim için

document.addEventListener('DOMContentLoaded', () => {
    app = new PerdeApp();
    window.app = app; // Global erişim
});
