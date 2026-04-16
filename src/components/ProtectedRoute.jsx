import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from 'lucide-react';

/**
 * ProtectedRoute — guards all dashboard routes.
 *
 * - loading    → full-screen spinner (auth is still being restored from localStorage)
 * - no token   → redirect to /login
 * - has token  → render child routes
 *
 * Note: 401 handling (session expiry mid-session) is done by the api.js interceptor,
 * which dispatches 'careops:session-expired' → AuthContext clears user + token.
 */
const ProtectedRoute = () => {
    const { user, token, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
                <div className="flex flex-col items-center gap-3">
                    <Loader className="w-8 h-8 text-indigo-600 animate-spin" />
                    <p className="text-slate-500 text-sm font-medium">Loading your workspace...</p>
                </div>
            </div>
        );
    }

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
