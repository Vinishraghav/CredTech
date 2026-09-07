// Theme initialization and persistence
let __themeMediaListener = null;
function applyThemePref(pref) {
    try {
        // Clean up previous listener if switching away from system
        if (__themeMediaListener && pref !== 'system') {
            const mqlOld = window.matchMedia('(prefers-color-scheme: dark)');
            mqlOld.removeEventListener?.('change', __themeMediaListener);
            __themeMediaListener = null;
        }
        if (pref === 'dark') {
            document.documentElement.setAttribute('data-bs-theme', 'dark');
        } else if (pref === 'light') {
            document.documentElement.setAttribute('data-bs-theme', 'light');
        } else {
            const mql = window.matchMedia('(prefers-color-scheme: dark)');
            const setBySystem = () => {
                document.documentElement.setAttribute('data-bs-theme', mql.matches ? 'dark' : 'light');
            };
            setBySystem();
            // React to system changes
            __themeMediaListener = () => setBySystem();
            mql.addEventListener?.('change', __themeMediaListener);
        }
    } catch (_) { /* no-op */ }
}

// Project/type theme
function applyProjectTheme(project) {
    try {
        const valid = ['finance','healthcare','retail','manufacturing','technology','money'];
        const p = valid.includes(project) ? project : 'money';
        document.documentElement.setAttribute('data-project', p);
    } catch (_) { /* no-op */ }
}

function initProjectTheme() {
    try {
        const saved = localStorage.getItem('projectTheme') || 'money';
        applyProjectTheme(saved);
        window.setProjectTheme = (p) => {
            try { localStorage.setItem('projectTheme', p); } catch (_) { /* no-op */ }
            applyProjectTheme(p);
        };
    } catch (_) { /* no-op */ }
}

function initTheme() {
    try {
        const saved = localStorage.getItem('theme') || 'system';
        applyThemePref(saved);
        // Expose for other modules (settings)
        window.applyThemePref = applyThemePref;
    } catch (_) { /* no-op */ }
}
// Using global functions defined in views: loadDashboard, loadAnalytics, loadReports, loadSettings

// Main application script
document.addEventListener('DOMContentLoaded', function() {
    // Initialize auth check
    try {
        if (!(window.auth && typeof auth.isAuthenticated === 'function')) {
            console.warn('Auth module not ready; skipping early redirect');
        } else if (!auth.isAuthenticated() && !window.location.pathname.endsWith('login.html')) {
            window.location.href = 'login.html';
            return;
        }
    } catch (e) {
        console.warn('Auth check failed, continuing without redirect', e);
    }

// Ensure global access for router checks
window.showLoading = showLoading;

    // Initialize themes from saved preferences before rendering UI
    initTheme();
    initProjectTheme();

    // Initialize router
    initRouter();
    
    // Initialize UI components
    initUI();
    
    // Load user data
    loadUserData();

    // Load the current route
    const route = window.location.hash.slice(1) || 'dashboard';
    if (window.router) {
        window.router.navigateTo(route);
    }
    // Watchdog: if no content after 4s, force render current route
    setTimeout(() => {
        try {
            const viewRoot = document.getElementById('viewRoot');
            const loading = document.getElementById('loading');
            const isEmpty = !viewRoot || viewRoot.innerHTML.trim().length === 0;
            if (loading) loading.style.display = 'none';
            if (isEmpty) {
                const r = (window.location.hash.slice(1) || 'dashboard').toLowerCase();
                if (r === 'dashboard' && typeof window.loadDashboard === 'function') window.loadDashboard();
                else if (r === 'analytics' && typeof window.loadAnalytics === 'function') window.loadAnalytics();
                else if (r === 'reports' && typeof window.loadReports === 'function') window.loadReports();
                else if (r === 'settings' && typeof window.loadSettings === 'function') window.loadSettings();
            }
        } catch (e) {
            // noop
        }
    }, 4000);

    // Inject handcrafted site credit (once per page)
    try {
        if (!document.querySelector('.site-credit')) {
            const credit = document.createElement('div');
            credit.className = 'site-credit text-muted';
            credit.innerHTML = '<small>© 2025 Vinish Raghav — Handcrafted web app (no AI-generated site builder).</small>';
            const mount = document.querySelector('.main-content') || document.body;
            mount.appendChild(credit);
        }
    } catch (_) { /* no-op */ }
});

// Initialize router
function initRouter() {
    // Dashboard route
    window.router.addRoute('dashboard', async () => {
        document.title = 'Dashboard | Credit Risk';
        await window.loadDashboard();
    });
    
    // Analytics route
    window.router.addRoute('analytics', async () => {
        document.title = 'Analytics | Credit Risk';
        await window.loadAnalytics();
    });
    
    // Reports route
    window.router.addRoute('reports', async () => {
        document.title = 'Reports | Credit Risk';
        await window.loadReports();
    });
    
    // Settings route
    window.router.addRoute('settings', async () => {
        document.title = 'Settings | Credit Risk';
        await window.loadSettings();
    });
    
    // Logout route (allows navigating to #logout to force logout)
    window.router.addRoute('logout', async () => {
        try {
            if (window.auth && typeof auth.logout === 'function') {
                auth.logout();
            } else {
                // Fallback
                localStorage.removeItem('authToken');
                localStorage.removeItem('user');
                window.location.href = 'login.html';
            }
        } catch (_) {
            window.location.href = 'login.html';
        }
    });
    
    // Default route (redirect to dashboard if no matching route)
    window.router.addRoute('', async () => {
        window.router.navigateTo('dashboard');
    });
}

// Initialize UI components
function initUI() {
    // Set up logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (window.auth && typeof auth.logout === 'function') {
                auth.logout();
            } else {
                localStorage.removeItem('authToken');
                localStorage.removeItem('user');
                window.location.href = 'login.html';
            }
        });
    }
    // Fallback handler in case the above binding races
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('#logoutBtn');
        if (btn) {
            e.preventDefault();
            if (window.auth && typeof auth.logout === 'function') {
                auth.logout();
            } else {
                localStorage.removeItem('authToken');
                localStorage.removeItem('user');
                window.location.href = 'login.html';
            }
        }
    });
    
    // Set up mobile menu toggle
    const menuToggle = document.querySelector('.navbar-toggler');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            document.querySelector('.sidebar').classList.toggle('show');
        });
    }

    // Robust sidebar navigation: invoke loaders directly and update active link & title
    const sidebar = document.querySelector('aside.sidebar');
    if (sidebar) {
        sidebar.addEventListener('click', (e) => {
            const link = e.target.closest('[data-route]');
            if (!link) return;
            e.preventDefault();
            const route = link.getAttribute('data-route');
            // Update active state
            document.querySelectorAll('[data-route]').forEach(a => a.classList.toggle('active', a === link));
            // Show loader
            if (typeof showLoading === 'function') showLoading(true);
            // Update hash via router and also direct-call loader as a fail-safe
            if (window.router && typeof window.router.navigateTo === 'function') {
                window.router.navigateTo(route);
            } else {
                window.location.hash = `#${route}`;
            }
            // Direct call as fallback to guarantee render
            const map = {
                dashboard: window.loadDashboard,
                analytics: window.loadAnalytics,
                reports: window.loadReports,
                settings: window.loadSettings,
            };
            const titles = { dashboard: 'Dashboard', analytics: 'Analytics', reports: 'Reports', settings: 'Settings' };
            document.title = `${titles[route] || 'Page'} | Credit Risk`;
            if (typeof map[route] === 'function') {
                Promise.resolve(map[route]()).finally(() => {
                    if (typeof showLoading === 'function') showLoading(false);
                });
            } else if (typeof showLoading === 'function') {
                showLoading(false);
            }
        });
    }

    // User dropdown: Profile -> route to settings and show Profile tab
    document.addEventListener('click', (e) => {
        const profileLink = e.target.closest('[data-view="profile"]');
        if (!profileLink) return;
        e.preventDefault();
        if (typeof showLoading === 'function') showLoading(true);
        // Close bootstrap dropdown if present
        try {
            const dropdownEl = document.getElementById('userDropdown');
            if (dropdownEl && window.bootstrap) {
                const inst = window.bootstrap.Dropdown.getOrCreateInstance(dropdownEl);
                inst.hide();
            }
        } catch (_) { /* no-op */ }
        // Navigate to settings with deep-link to Profile tab
        const go = () => {
            const run = async () => {
                const target = 'settings?tab=profile';
                if (window.router && typeof window.router.navigateTo === 'function') {
                    window.router.navigateTo(target);
                } else {
                    window.location.hash = `#${target}`;
                }
            };
            return run();
        };
        Promise.resolve(go()).finally(() => {
            if (typeof showLoading === 'function') showLoading(false);
        });
    });
}

// Load user data
function loadUserData() {
    const user = (window.auth && typeof auth.getCurrentUser === 'function') ? auth.getCurrentUser() : null;
    if (user) {
        const usernameDisplay = document.getElementById('usernameDisplay');
        if (usernameDisplay) {
            usernameDisplay.textContent = user.username;
        }
    }
}

// View loader functions are defined in js/views/*.js and exposed on window (e.g., window.loadDashboard)

// Show loading state
let __loadingAutoHideTimer = null;
let __loadingHardKillTimer = null;
function showLoading(show, options = {}) {
    const loadingElement = document.getElementById('loading');
    if (!loadingElement) return;
    // Clear any previous timers
    if (__loadingAutoHideTimer) {
        clearTimeout(__loadingAutoHideTimer);
        __loadingAutoHideTimer = null;
    }
    if (__loadingHardKillTimer) {
        clearTimeout(__loadingHardKillTimer);
        __loadingHardKillTimer = null;
    }
    if (show) {
        // Apply options
        try {
            const { message, overlay } = options || {};
            const msgEl = loadingElement.querySelector('span');
            if (msgEl && typeof message === 'string' && message.trim().length > 0) {
                msgEl.textContent = message;
            } else if (msgEl) {
                msgEl.textContent = 'Loading...';
            }
            loadingElement.classList.toggle('loading-overlay', !!overlay);
        } catch (_) { /* no-op */ }
        loadingElement.style.display = 'flex';
        // Defensive auto-hide after 4s to avoid stuck spinner
        __loadingAutoHideTimer = setTimeout(() => {
            loadingElement.style.display = 'none';
        }, 4000);
        // Hard kill after 10s regardless of state
        __loadingHardKillTimer = setTimeout(() => {
            loadingElement.style.display = 'none';
        }, 10000);
    } else {
        loadingElement.style.display = 'none';
        // Reset message to default when hiding
        try {
            const msgEl = loadingElement.querySelector('span');
            if (msgEl) msgEl.textContent = 'Loading...';
            loadingElement.classList.remove('loading-overlay');
        } catch (_) { /* no-op */ }
    }
}

// Show error message
function showError(message) {
    console.error(message);
    // You could show a toast or alert here
    alert(message);
}

// Toast helper (Bootstrap 5 toast with graceful fallback)
function showToast(message, type = 'info', options = {}) {
    try {
        const delay = options.delay ?? 2500;
        // Ensure container exists
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'position-fixed bottom-0 end-0 p-3';
            container.style.zIndex = '1080';
            document.body.appendChild(container);
        }

        // Build toast element
        const toast = document.createElement('div');
        const bg = ['primary','secondary','success','danger','warning','info','light','dark'].includes(type) ? type : 'info';
        toast.className = `toast align-items-center text-bg-${bg} border-0`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        toast.setAttribute('aria-atomic', 'true');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>`;
        container.appendChild(toast);

        // Use Bootstrap Toast if available
        if (window.bootstrap && window.bootstrap.Toast) {
            const inst = window.bootstrap.Toast.getOrCreateInstance(toast, { delay, autohide: true });
            inst.show();
            // Cleanup node after it hides
            toast.addEventListener('hidden.bs.toast', () => toast.remove());
        } else {
            // Fallback
            setTimeout(() => toast.remove(), delay);
            alert(message);
        }
    } catch (e) {
        // Ultimate fallback
        alert(message);
    }
}

// Global error handler to ensure spinner is hidden on unexpected errors
window.addEventListener('error', () => showLoading(false));
window.addEventListener('unhandledrejection', () => showLoading(false));

// Note: App initialization is handled in the DOMContentLoaded listener at the top.
