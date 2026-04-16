import api from './api';

const TOKEN_KEY = 'access_token';
const USER_KEY = 'careops_user';

/** Decode JWT payload without verifying signature (client-side expiry check only). */
function decodeJwtPayload(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const json = decodeURIComponent(
            atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
}

const authService = {
    /** POST /auth/register — owner self-registration. Stores token on success. */
    async register(payload) {
        const { data } = await api.post('/auth/register', payload);
        if (data.access_token) {
            localStorage.setItem(TOKEN_KEY, data.access_token);
            if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        }
        return data;
    },

    /** POST /auth/login — admin login. Stores token on success. */
    async login(email, password) {
        const { data } = await api.post('/auth/login', { email, password });
        if (data.access_token) {
            localStorage.setItem(TOKEN_KEY, data.access_token);
            if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        }
        return data;
    },

    /** GET /auth/me — returns full UserResponse including business.is_onboarded. */
    async getMe() {
        const { data } = await api.get('/auth/me');
        return data;
    },

    /** PATCH /business/onboard — marks owner's business as onboarded. */
    async onboard() {
        const { data } = await api.patch('/business/onboard');
        return data; // BusinessResponse with is_onboarded: true
    },

    /** Clear token + user from localStorage. */
    logout() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    },

    getToken() {
        return localStorage.getItem(TOKEN_KEY);
    },

    getCurrentUser() {
        const s = localStorage.getItem(USER_KEY);
        return s ? JSON.parse(s) : null;
    },

    isTokenExpired() {
        const token = this.getToken();
        if (!token) return true;
        const payload = decodeJwtPayload(token);
        if (!payload?.exp) return true;
        return payload.exp < Math.floor(Date.now() / 1000);
    },

    isAuthenticated() {
        return !!this.getToken() && !this.isTokenExpired();
    },
};

export default authService;
