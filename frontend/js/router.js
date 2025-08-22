// Router for handling client-side routing
class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = '';
        this.init();
    }

    // Initialize router
    init() {
        // Handle popstate (back/forward buttons)
        window.addEventListener('popstate', (e) => {
            this.loadRoute(window.location.hash.slice(1));
        });

        // Handle hash changes (e.g., clicking anchors or manual edits)
        window.addEventListener('hashchange', () => {
            const route = window.location.hash.slice(1) || 'dashboard';
            this.loadRoute(route);
        });

        // Handle initial load
        window.addEventListener('load', () => {
            const route = window.location.hash.slice(1) || 'dashboard';
            this.loadRoute(route);
        });

        // Handle navigation links
        document.addEventListener('click', (e) => {
            const link = e.target.closest('[data-route]');
            if (link) {
                e.preventDefault();
                const route = link.getAttribute('data-route');
                this.navigateTo(route);
            }
        });
    }

    // Add route
    addRoute(path, callback) {
        this.routes[path] = callback;
    }

    // Navigate to route
    navigateTo(route) {
        if (route === this.currentRoute) return;
        
        // Update URL
        window.history.pushState({}, '', `#${route}`);
        
        // Load the route
        this.loadRoute(route);
    }

    // Load route (supports query e.g. settings?tab=profile)
    async loadRoute(route) {
        const full = route || '';
        const [path, queryString] = full.split('?');
        const routePath = path || 'dashboard';
        this.currentRoute = routePath;
        
        // Update active navigation
        document.querySelectorAll('[data-route]').forEach(link => {
            if (link.getAttribute('data-route') === routePath) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Show loader defensively with message
        if (typeof window.showLoading === 'function') {
            const titles = { dashboard: 'Dashboard', analytics: 'Analytics', reports: 'Reports', settings: 'Settings' };
            const title = titles[routePath] || 'Page';
            window.showLoading(true, { message: `Loading ${title}...`, overlay: true });
        }
        
        try {
            // Execute route callback if it exists
            if (this.routes[routePath]) {
                await this.routes[routePath]();
                // Animate view in
                const rootEl = document.getElementById('viewRoot') || document.querySelector('.main-content');
                if (rootEl) {
                    rootEl.classList.remove('animate-in');
                    void rootEl.offsetWidth; // reflow to restart animation
                    rootEl.classList.add('animate-in');
                }
            } else {
                // Default to dashboard if route not found
                this.navigateTo('dashboard');
            }
        } catch (err) {
            console.error('Route load error:', err);
        } finally {
            if (typeof window.showLoading === 'function') {
                window.showLoading(false);
            }
            // If nothing rendered, inject a non-blocking placeholder so navigation always shows something
            try {
                const rootEl = document.getElementById('viewRoot') || document.querySelector('.main-content');
                if (rootEl && (!rootEl.innerHTML || rootEl.innerHTML.trim().length === 0)) {
                    const titles = { dashboard: 'Dashboard', analytics: 'Analytics', reports: 'Reports', settings: 'Settings' };
                    const title = titles[routePath] || 'Page';
                    rootEl.innerHTML = `
                        <div class="container py-4">
                            <h1 class="h3 mb-3">${title}</h1>
                            <div class="alert alert-info">Loading data failed or took too long. Showing placeholder.</div>
                        </div>`;
                }
            } catch (_) { /* no-op */ }
        }
    }
}

// Create and export router instance
const router = new Router();
window.router = router;
