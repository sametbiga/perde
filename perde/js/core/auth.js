/**
 * Authentication System - Mock Implementation
 * İleride backend ile uyumlu olacak şekilde tasarlandı
 */

class AuthManager {
    constructor() {
        this.storageKey = 'perde_prof_auth';
        this.sessionKey = 'perde_prof_session';
        // Mock users - SHA-256 hash'li şifreler
        // Gerçek şifre: "demo123" -> hash: "d3ad9315b7be5dd53b31a273b3b3aba5defe700808305aa16a3062b76658a791"
        this.mockUsers = {
            'demo': {
                passwordHash: 'd3ad9315b7be5dd53b31a273b3b3aba5defe700808305aa16a3062b76658a791',
                name: 'Demo Kullanıcı'
            },
            'admin': {
                // Gerçek şifre: "admin123" -> hash: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9"
                passwordHash: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
                name: 'Admin Kullanıcı'
            }
        };
    }

    /**
     * SHA-256 hash fonksiyonu (basit, production için crypto API kullanılmalı)
     */
    async hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    /**
     * Kullanıcı girişi
     */
    async login(username, password) {
        // Kullanıcı kontrolü
        const user = this.mockUsers[username];
        if (!user) {
            throw new Error('Kullanıcı adı veya şifre hatalı');
        }

        // Şifre kontrolü
        const passwordHash = await this.hashPassword(password);
        if (passwordHash !== user.passwordHash) {
            throw new Error('Kullanıcı adı veya şifre hatalı');
        }

        // Session oluştur
        const session = {
            username,
            name: user.name,
            loginTime: Date.now(),
            sessionId: this.generateSessionId()
        };

        // LocalStorage'a kaydet
        localStorage.setItem(this.sessionKey, JSON.stringify(session));

        return session;
    }

    /**
     * Oturum kontrolü
     */
    getSession() {
        const sessionData = localStorage.getItem(this.sessionKey);
        if (!sessionData) {
            return null;
        }

        try {
            const session = JSON.parse(sessionData);
            // Session timeout kontrolü (24 saat)
            const maxAge = 24 * 60 * 60 * 1000;
            if (Date.now() - session.loginTime > maxAge) {
                this.logout();
                return null;
            }
            return session;
        } catch (e) {
            this.logout();
            return null;
        }
    }

    /**
     * Çıkış
     */
    logout() {
        localStorage.removeItem(this.sessionKey);
    }

    /**
     * Session ID oluştur
     */
    generateSessionId() {
        return 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Giriş yapılmış mı kontrol et
     */
    isAuthenticated() {
        return this.getSession() !== null;
    }
}

// Singleton instance
const authManager = new AuthManager();
