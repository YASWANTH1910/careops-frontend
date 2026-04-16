import { Link } from 'react-router-dom';
import { Sparkles, Shield, ArrowRight, LayoutDashboard } from 'lucide-react';

/**
 * LandingPage — Root entry point.
 *
 * Two user paths:
 *   1. "Continue as User"  → /dashboard (no auth, public view)
 *   2. "Admin Login"       → /login (requires JWT)
 */
const LandingPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">

            {/* Decorative background blobs */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

            {/* Logo */}
            <div className="flex items-center gap-3 mb-16">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/50">
                    <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="text-3xl font-extrabold text-white tracking-tight">CareOps</span>
            </div>

            {/* Hero */}
            <div className="text-center mb-14 max-w-xl">
                <h1 className="text-5xl font-extrabold text-white mb-5 leading-tight">
                    Unified Business
                    <span className="block bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                        Operations
                    </span>
                </h1>
                <p className="text-slate-400 text-lg leading-relaxed">
                    Manage your leads, bookings, inventory and more — all in one place.
                </p>
            </div>

            {/* CTA Cards */}
            <div className="flex flex-col sm:flex-row gap-5 w-full max-w-md">

                {/* User path — no auth */}
                <Link
                    to="/browse"
                    className="flex-1 group bg-white/10 hover:bg-white/15 border border-white/20 hover:border-indigo-400/50 backdrop-blur-sm rounded-2xl p-6 flex flex-col items-center gap-3 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/20 hover:-translate-y-1"
                >
                    <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center group-hover:bg-indigo-500/30 transition-colors">
                        <LayoutDashboard className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div className="text-center">
                        <p className="text-white font-bold text-lg">Continue as User</p>
                        <p className="text-slate-400 text-sm mt-1">Browse services & book</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
                </Link>

                {/* Admin path — requires login */}
                <Link
                    to="/login"
                    className="flex-1 group bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-2xl p-6 flex flex-col items-center gap-3 shadow-2xl shadow-indigo-500/40 transition-all duration-300 hover:shadow-indigo-500/60 hover:-translate-y-1"
                >
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-colors">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-center">
                        <p className="text-white font-bold text-lg">Admin Login</p>
                        <p className="text-indigo-200 text-sm mt-1">Full dashboard access</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>

            {/* Footer */}
            <p className="text-slate-600 text-sm mt-16">
                New business?{' '}
                <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                    Register here
                </Link>
            </p>
        </div>
    );
};

export default LandingPage;
