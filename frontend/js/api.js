// API Service for handling all API calls
const API_BASE_URL = 'http://localhost:8000';

class ApiService {
    constructor() {
        this.token = localStorage.getItem('authToken');
        this.defaultTimeoutMs = 3000; // fail fast to allow frontend fallbacks
        // Runtime toggle to enable/disable backend requests. Default disabled to avoid 404 noise.
        this.enabled = (localStorage.getItem('useBackend') === 'true');
    }

    // Enable/disable backend calls and persist preference
    setBackendEnabled(enabled) {
        this.enabled = !!enabled;
        localStorage.setItem('useBackend', String(this.enabled));
    }
    isBackendEnabled() { return this.enabled; }

    // Set auth token
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('authToken', token);
        } else {
            localStorage.removeItem('authToken');
        }
    }

    // Make an authenticated request
    async request(endpoint, options = {}) {
        if (!this.enabled) {
            // Backend disabled: skip network entirely to avoid console/network errors
            return null;
        }
        const timeoutMs = options.timeoutMs || this.defaultTimeoutMs;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers,
                signal: controller.signal
            });

            // Handle 401 Unauthorized
            if (response.status === 401) {
                // Token expired or invalid, redirect to login
                localStorage.removeItem('authToken');
                window.location.href = 'login.html';
                return null;
            }

            // Try to parse JSON, but tolerate empty bodies on errors
            let data = null;
            try {
                data = await response.json();
            } catch (_) {
                // no-op
            }

            if (!response.ok) {
                // Downgrade to debug and return null so callers can fall back to mock data
                console.debug('API non-OK response', { endpoint, status: response.status, data });
                return null;
            }

            return data;
        } catch (error) {
            // Downgrade network/timeout errors to debug; return null to allow graceful fallback
            console.debug('API Error (network/timeout):', error);
            return null;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    // Auth API
    async login(username, password) {
        return this.request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
    }

    // Dashboard API
    async getDashboardData() {
        return this.request('/api/dashboard');
    }

    // Reports API
    async getReports() {
        return this.request('/api/reports');
    }

    async generateReport(params) {
        return this.request('/api/reports/generate', {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }

    // Analytics API
    async getAnalyticsData() {
        return this.request('/api/analytics');
    }

    // Settings API
    async getSettings() {
        return this.request('/api/settings');
    }
    async updateSettings(settings) {
        return this.request('/api/settings', {
            method: 'PUT',
            body: JSON.stringify(settings)
        });
    }
}

// Create and export API service instance
const apiService = new ApiService();
window.api = apiService;
