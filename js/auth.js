// Аутентификация для OpenClaw Dashboard

class AuthManager {
    constructor() {
        this.defaultPassword = '123';
        this.sessionKey = 'openclaw_session';
        this.sessionDuration = 24 * 60 * 60 * 1000; // 24 часа
        
        this.init();
    }
    
    init() {
        // Проверяем, есть ли активная сессия
        if (this.isAuthenticated()) {
            this.redirectToDashboard();
            return;
        }
        
        this.setupEventListeners();
        this.showWelcomeMessage();
    }
    
    setupEventListeners() {
        const loginBtn = document.getElementById('loginBtn');
        const passwordInput = document.getElementById('password');
        const togglePasswordBtn = document.getElementById('togglePassword');
        
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.login());
        }
        
        if (passwordInput) {
            passwordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.login();
                }
            });
        }
        
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', () => this.togglePasswordVisibility());
        }
    }
    
    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const toggleIcon = document.querySelector('#togglePassword i');
        
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleIcon.className = 'fas fa-eye-slash';
        } else {
            passwordInput.type = 'password';
            toggleIcon.className = 'fas fa-eye';
        }
    }
    
    login() {
        const passwordInput = document.getElementById('password');
        const password = passwordInput.value.trim();
        
        if (!password) {
            this.showNotification('Введите пароль', 'error');
            passwordInput.focus();
            return;
        }
        
        // Простая проверка пароля
        if (password === this.defaultPassword) {
            this.createSession();
            this.showNotification('Вход выполнен успешно!', 'success');
            
            // Перенаправление с задержкой для показа уведомления
            setTimeout(() => {
                this.redirectToDashboard();
            }, 1000);
        } else {
            this.showNotification('Неверный пароль', 'error');
            passwordInput.value = '';
            passwordInput.focus();
            
            // Анимация ошибки
            passwordInput.style.animation = 'none';
            setTimeout(() => {
                passwordInput.style.animation = 'shake 0.5s';
            }, 10);
        }
    }
    
    createSession() {
        const sessionData = {
            authenticated: true,
            timestamp: new Date().getTime(),
            expires: new Date().getTime() + this.sessionDuration
        };
        
        localStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
    }
    
    isAuthenticated() {
        const sessionData = localStorage.getItem(this.sessionKey);
        
        if (!sessionData) {
            return false;
        }
        
        try {
            const session = JSON.parse(sessionData);
            
            // Проверяем срок действия сессии
            if (new Date().getTime() > session.expires) {
                localStorage.removeItem(this.sessionKey);
                return false;
            }
            
            return session.authenticated === true;
        } catch (error) {
            console.error('Ошибка при проверке сессии:', error);
            return false;
        }
    }
    
    logout() {
        localStorage.removeItem(this.sessionKey);
        window.location.href = 'login.html';
    }
    
    redirectToDashboard() {
        window.location.href = 'dashboard.html';
    }
    
    showWelcomeMessage() {
        console.log('👋 Добро пожаловать в OpenClaw Dashboard!');
        console.log('🔐 Пароль по умолчанию: 123');
        console.log('💡 Совет: После входа вы можете сменить пароль в настройках');
    }
    
    showNotification(message, type = 'info') {
        // Создаем элемент уведомления
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Добавляем стили для уведомления
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 16px 24px;
                border-radius: 12px;
                background: var(--card-bg);
                border-left: 4px solid var(--primary-color);
                box-shadow: var(--card-shadow);
                animation: slideIn 0.3s ease-out;
                z-index: 1000;
                max-width: 400px;
                display: flex;
                align-items: center;
                gap: 12px;
            }
            
            .notification.success {
                border-left-color: var(--success-color);
            }
            
            .notification.error {
                border-left-color: var(--danger-color);
            }
            
            .notification.warning {
                border-left-color: var(--warning-color);
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 12px;
            }
            
            .notification i {
                font-size: 1.2rem;
            }
            
            .success i { color: var(--success-color); }
            .error i { color: var(--danger-color); }
            .warning i { color: var(--warning-color); }
            .info i { color: var(--primary-color); }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                20%, 40%, 60%, 80% { transform: translateX(5px); }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(notification);
        
        // Удаляем уведомление через 3 секунды
        setTimeout(() => {
            notification.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    getNotificationIcon(type) {
        switch (type) {
            case 'success': return 'fa-check-circle';
            case 'error': return 'fa-exclamation-circle';
            case 'warning': return 'fa-exclamation-triangle';
            default: return 'fa-info-circle';
        }
    }
    
    // Статический метод для использования в других файлах
    static checkAuth() {
        const auth = new AuthManager();
        return auth.isAuthenticated();
    }
    
    static logout() {
        const auth = new AuthManager();
        auth.logout();
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});