import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/auth.service';

const AuthContext = createContext(undefined);

/**
 * AuthProvider — manages the global authentication state.
 *
 * Provides:
 *   user    — UserResponse from GET /auth/me
 *   token   — JWT string from localStorage
 *   loading — true during initial session restore
 *   login() — POST /auth/login → GET /auth/me → store + return { user, redirectTo }
 *   logout()— clear storage + reset state
 */
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem('access_token'));
    const [loading, setLoading] = useState(true);

    // ── Session restore on mount ──────────────────────────────────────────────
    useEffect(() => {
        const restore = async () => {
            const stored = localStorage.getItem('access_token');
            if (!stored || authService.isTokenExpired()) {
                authService.logout();
                setToken(null);
                setUser(null);
                setLoading(false);
                return;
            }

            try {
                const me = await authService.getMe();
                setUser(me);
                setToken(stored);
            } catch {
                authService.logout();
                setToken(null);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        restore();
    }, []);

    // ── Listen for 401 from api.js interceptor ────────────────────────────────
    useEffect(() => {
        const handler = () => logout();
        window.addEventListener('careops:session-expired', handler);
        return () => window.removeEventListener('careops:session-expired', handler);
    }, []);

    // ── login ─────────────────────────────────────────────────────────────────
    const login = useCallback(async (email, password) => {
        await authService.login(email, password);
        const me = await authService.getMe();
        setUser(me);
        setToken(localStorage.getItem('access_token'));
        const redirectTo = resolveRedirect(me);
        return { user: me, redirectTo };
    }, []);

    // ── logout ────────────────────────────────────────────────────────────────
    const logout = useCallback(() => {
        authService.logout();
        setUser(null);
        setToken(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

/**
 * Determine where to send an admin after login based on onboarding status.
 *
 * - admin, onboarded     → /dashboard
 * - admin, not onboarded → /onboarding
 */
export function resolveRedirect(user) {
    if (!user) return '/login';
    if (user.role === 'admin') {
        if (user.business?.is_onboarded) return '/dashboard';
        return '/onboarding';
    }
    // Fallback
    return '/dashboard';
}

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (ctx === undefined) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
