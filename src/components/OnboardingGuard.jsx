import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from 'lucide-react';

/**
 * OnboardingGuard — protects /onboarding route.
 *
 * Rules:
 *   - loading              → spinner
 *   - not authenticated    → /login
 *   - already onboarded    → /dashboard
 *   - admin + !onboarded   → render onboarding page
 */
const OnboardingGuard = () => {
    const { user, token, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
                <Loader className="w-8 h-8 text-indigo-600 animate-spin" />
            </div>
        );
    }

    if (!token || !user) return <Navigate to="/login" replace />;
    if (user.business?.is_onboarded) return <Navigate to="/dashboard" replace />;

    return <Outlet />;
};

export default OnboardingGuard;
