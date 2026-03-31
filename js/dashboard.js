// Логика дашборда OpenClaw

class Dashboard {
    constructor() {
        this.currentPage = 'overview';
        this.init();
    }
    
    init() {
        // Проверяем аутентификацию
        if (!this.checkAuth()) {
            return;
        }
        
        this.setupEventListeners();
        this.loadPage(this.currentPage);
        this.updateLastUpdateTime();
        this.startAutoRefresh();
    }
    
    checkAuth() {
        // Проверяем, есть ли активная сессия
        const sessionData = localStorage.getItem('openclaw_session');
        
        if (!sessionData) {
            window.location.href = 'login.html';
            return false;
        }
        
        try {
            const session = JSON.parse(sessionData);
            
            // Проверяем срок действия сессии
            if (new Date().getTime() > session.expires) {
                localStorage.removeItem('openclaw_session');
                window.location.href = 'login.html';
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('Ошибка при проверке сессии:', error);
            window.location.href = 'login.html';
            return false;
        }
    }
    
    setupEventListeners() {
        // Меню навигации
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                this.switchPage(page);
            });
        });
        
        // Кнопка обновления
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshDashboard());
        }
        
        // Переключение темы
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Меню пользователя
        const userMenuBtn = document.getElementById('userMenuBtn');
        const userDropdown = document.getElementById('userDropdown');
        
        if (userMenuBtn && userDropdown) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('show');
            });
            
            // Закрытие меню при клике вне его
            document.addEventListener('click', () => {
                userDropdown.classList.remove('show');
            });
        }
        
        // Кнопка выхода
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
        
        // Смена пароля
        const changePasswordBtn = document.getElementById('changePasswordBtn');
        if (changePasswordBtn) {
            changePasswordBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showPasswordModal();
            });
        }
        
        // Модальное окно пароля
        const closePasswordModal = document.getElementById('closePasswordModal');
        const cancelPasswordChange = document.getElementById('cancelPasswordChange');
        const savePassword = document.getElementById('savePassword');
        
        if (closePasswordModal) {
            closePasswordModal.addEventListener('click', () => this.hidePasswordModal());
        }
        
        if (cancelPasswordChange) {
            cancelPasswordChange.addEventListener('click', () => this.hidePasswordModal());
        }
        
        if (savePassword) {
            savePassword.addEventListener('click', () => this.changePassword());
        }
        
        // Закрытие модального окна при клике вне его
        const passwordModal = document.getElementById('passwordModal');
        if (passwordModal) {
            passwordModal.addEventListener('click', (e) => {
                if (e.target === passwordModal) {
                    this.hidePasswordModal();
                }
            });
        }
    }
    
    switchPage(page) {
        if (this.currentPage === page) return;
        
        // Обновляем активный пункт меню
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-page') === page) {
                item.classList.add('active');
            }
        });
        
        // Обновляем заголовок страницы
        this.updatePageTitle(page);
        
        // Загружаем контент страницы
        this.loadPage(page);
        
        this.currentPage = page;
    }
    
    updatePageTitle(page) {
        const titles = {
            'overview': 'Обзор системы',
            'status': 'Статус системы',
            'skills': 'Навыки',
            'stats': 'Статистика',
            'settings': 'Настройки'
        };
        
        const subtitles = {
            'overview': 'Мониторинг и управление вашим OpenClaw',
            'status': 'Состояние системы и компонентов',
            'skills': 'Управление навыками и расширениями',
            'stats': 'Аналитика и метрики использования',
            'settings': 'Настройки системы и безопасности'
        };
        
        const titleElement = document.getElementById('pageTitle');
        const subtitleElement = document.getElementById('pageSubtitle');
        
        if (titleElement) titleElement.textContent = titles[page] || 'Страница';
        if (subtitleElement) subtitleElement.textContent = subtitles[page] || '';
    }
    
    loadPage(page) {
        const pageContent = document.getElementById('pageContent');
        
        // Скрываем все страницы
        document.querySelectorAll('.page').forEach(p => {
            p.style.display = 'none';
        });
        
        // Показываем выбранную страницу
        const targetPage = document.getElementById(`${page}Page`);
        if (targetPage) {
            targetPage.style.display = 'block';
        } else {
            // Если страницы нет, загружаем её динамически
            this.loadPageContent(page, pageContent);
        }
        
        // Прокручиваем к верху
        window.scrollTo(0, 0);
    }
    
    loadPageContent(page, container) {
        // Здесь можно загружать контент страницы динамически
        // Для простоты используем статический контент
        
        const content = this.getPageContent(page);
        if (content) {
            container.innerHTML = content;
        }
    }
    
    getPageContent(page) {
        // Статический контент для разных страниц
        const pages = {
            'status': `
                <div class="page" id="statusPage">
                    <div class="status-grid">
                        <div class="status-card success">
                            <div class="status-header">
                                <i class="fas fa-server"></i>
                                <h3>Сервер OpenClaw</h3>
                            </div>
                            <div class="status-body">
                                <p class="status-value">Работает</p>
                                <p class="status-desc">Стабильная работа 24/7</p>
                            </div>
                        </div>
                        
                        <div class="status-card info">
                            <div class="status-header">
                                <i class="fas fa-network-wired"></i>
                                <h3>Сеть</h3>
                            </div>
                            <div class="status-body">
                                <p class="status-value">Доступно</p>
                                <p class="status-desc">Интернет соединение стабильное</p>
                            </div>
                        </div>
                        
                        <div class="status-card warning">
                            <div class="status-header">
                                <i class="fas fa-database"></i>
                                <h3>Память</h3>
                            </div>
                            <div class="status-body">
                                <p class="status-value">65%</p>
                                <p class="status-desc">Использовано 1.2GB из 2GB</p>
                            </div>
                        </div>
                    </div>
                </div>
            `,
            'skills': `
                <div class="page" id="skillsPage">
                    <div class="skills-grid">
                        <div class="skill-card">
                            <div class="skill-icon">
                                <i class="fas fa-code"></i>
                            </div>
                            <h3>Разработка</h3>
                            <p>Навыки для программирования</p>
                            <span class="skill-count">12</span>
                        </div>
                        
                        <div class="skill-card">
                            <div class="skill-icon">
                                <i class="fas fa-comments"></i>
                            </div>
                            <h3>Коммуникация</h3>
                            <p>Мессенджеры и соцсети</p>
                            <span class="skill-count">8</span>
                        </div>
                        
                        <div class="skill-card">
                            <div class="skill-icon">
                                <i class="fas fa-music"></i>
                            </div>
                            <h3>Медиа</h3>
                            <p>Музыка, видео, развлечения</p>
                            <span class="skill-count">6</span>
                        </div>
                        
                        <div class="skill-card">
                            <div class="skill-icon">
                                <i class="fas fa-tools"></i>
                            </div>
                            <h3>Утилиты</h3>
                            <p>Полезные инструменты</p>
                            <span class="skill-count">15+</span>
                        </div>
                    </div>
                </div>
            `,
            'stats': `
                <div class="page" id="statsPage">
                    <div class="stats-container">
                        <div class="stat-chart">
                            <h3><i class="fas fa-chart-line"></i> Активность за неделю</h3>
                            <div class="chart-placeholder">
                                <p>График активности будет отображаться здесь</p>
                                <div class="chart-bars">
                                    <div class="bar" style="height: 60%;"></div>
                                    <div class="bar" style="height: 80%;"></div>
                                    <div class="bar" style="height: 45%;"></div>
                                    <div class="bar" style="height: 90%;"></div>
                                    <div class="bar" style="height: 70%;"></div>
                                    <div class="bar" style="height: 85%;"></div>
                                    <div class="bar" style="height: 50%;"></div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="stat-details">
                            <h3><i class="fas fa-info-circle"></i> Ключевые метрики</h3>
                            <div class="metric-list">
                                <div class="metric">
                                    <span class="metric-label">Всего сессий:</span>
                                    <span class="metric-value">156</span>
                                </div>
                                <div class="metric">
                                    <span class="metric-label">Среднее время:</span>
                                    <span class="metric-value">24 мин</span>
                                </div>
                                <div class="metric">
                                    <span class="metric-label">Пиковая нагрузка:</span>
                                    <span class="metric-value">78%</span>
                                </div>
                                <div class="metric">
                                    <span class="metric-label">Ошибок:</span>
                                    <span class="metric-value">2</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `,
            'settings': `
                <div class="page" id="settingsPage">
                    <div class="settings-grid">
                        <div class="setting-card">
                            <h3><i class="fas fa-shield-alt"></i> Безопасность</h3>
                            <div class="setting-option">
                                <span>Двухфакторная аутентификация</span>
                                <label class="switch">
                                    <input type="checkbox">
                                    <span class="slider"></span>
                                </label>
                            </div>
                            <div class="setting-option">
                                <span>Автоматический выход</span>
                                <select>
                                    <option>15 минут</option>
                                    <option selected>1 час</option>
                                    <option>24 часа</option>
                                    <option>Никогда</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="setting-card">
                            <h3><i class="fas fa-bell"></i> Уведомления</h3>
                            <div class="setting-option">
                                <span>Email уведомления</span>
                                <label class="switch">
                                    <input type="checkbox" checked>
                                    <span class="slider"></span>
                                </label>
                            </div>
                            <div class="setting-option">
                                <span>Push-уведомления</span>
                                <label class="switch">
                                    <input type="checkbox" checked>
                                    <span class="slider"></span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            `
        };
        
        return pages[page];
    }
    
    refreshDashboard() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            const icon = refreshBtn.querySelector('i');
            icon.style.animation = 'spin 1s linear infinite';
            
            // Имитация обновления данных
            setTimeout(() => {
                icon.style.animation = '';
                this.updateLastUpdateTime();
                this.showNotification('Данные обновлены', 'success');
            }, 1000);
        }
    }
    
    toggleTheme() {
        const body = document.body;
        const themeIcon = document.querySelector('#themeToggle i');
        
        if (body.classList.contains('light-theme')) {
            body.classList.remove('light-theme');
            body.classList.add('dark-theme');
            themeIcon.className = 'fas fa-sun';
            localStorage.setItem('openclaw_theme', 'dark');
        } else {
            body.classList.remove('dark-theme');
            body.classList.add('light-theme');
            themeIcon.className = 'fas fa-moon';
            localStorage.setItem('openclaw_theme', 'light');
        }
    }
    
    updateLastUpdateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const dateString = now.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        
        const lastUpdateElement = document.getElementById('lastUpdateTime');
        if (lastUpdateElement) {
            lastUpdateElement.textContent = `Обновлено: ${dateString} ${timeString}`;
        }
    }
    
    startAutoRefresh() {
        // Автоматическое обновление каждые 5 минут
        setInterval(() => {
            this.updateLastUpdateTime();
        }, 5 * 60 * 1000);
    }
    
    showPasswordModal() {
        const modal = document.getElementById('passwordModal');
        if (modal) {
            modal.style.display = 'flex';
            
            // Очищаем поля
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';
        }
    }
    
    hidePasswordModal() {
        const modal = document.getElementById('passwordModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    changePassword() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Простая валидация
        if (!currentPassword || !newPassword || !confirmPassword) {
            this.showNotification('Заполните все поля', 'error');
            return;
        }
        
        if (currentPassword !== '123') {
            this.showNotification('Текущий пароль неверен', 'error');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            this.showNotification('Новые пароли не совпадают', 'error');
            return;
        }
        
        if (newPassword.length < 3) {
            this.showNotification('Пароль должен быть не менее 3 символов', 'error');
            return;
        }
        
        // В реальном приложении здесь был бы запрос к серверу
        // Для демо просто показываем уведомление
        this.showNotification('Пароль успешно изменен!', 'success');
        this.hidePasswordModal();
        
        // Обновляем пароль по умолчанию в localStorage
        localStorage.setItem('openclaw_default_password', newPassword);
    }
    
    logout() {
        localStorage.removeItem('openclaw_session');
        window.location.href = 'login.html';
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
        
        // Добавляем стили, если их еще нет
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 90px;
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
                    border-left-color: var