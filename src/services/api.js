import axios from 'axios';

// API Base URL from environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT || 10000;

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ── Request Interceptor ──────────────────────────────────────────────────────
// Automatically attach Bearer token to every outgoing request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ── Response Interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;

        if (status === 401) {
            // Token expired or invalid — clear session and redirect to login
            localStorage.removeItem('access_token');
            localStorage.removeItem('careops_user');
            console.warn('[Auth] Session expired — redirecting to /login');

            // Notify context so it can reset state
            window.dispatchEvent(new CustomEvent('careops:session-expired'));

            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }

        // 403 Forbidden — permission denied, do NOT redirect (just let the page handle it)
        if (!error.response) {
            console.error('[Network] Backend may be offline or unreachable');
        }

        return Promise.reject(error);
    }
);

export default api;
