import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CareOpsProvider } from './context/CareOpsContext';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import OnboardingGuard from './components/OnboardingGuard';

// Landing
import LandingPage from './pages/LandingPage';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';
import TokenSetup from './pages/TokenSetup';

// Onboarding
import Onboarding from './pages/Onboarding';

// Dashboard pages
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Settings from './pages/Settings';
import Inbox from './pages/Inbox';
import Bookings from './pages/Bookings';
import Forms from './pages/Forms';
import Inventory from './pages/Inventory';
import Integrations from './pages/Integrations';

// Public (no auth)
import PublicContactForm from './pages/public/PublicContactForm';
import PublicBookingPage from './pages/public/PublicBookingPage';
import PublicUserView from './pages/public/PublicUserView';

function App() {
    return (
        <AuthProvider>
            <CareOpsProvider>
                <Router>
                    <Routes>
                        {/* Root — Landing Page */}
                        <Route path="/" element={<LandingPage />} />

                        {/* ── Public / Auth Routes ───────────────────────────── */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/token-setup" element={<TokenSetup />} />

                        {/* ── Publicly accessible (no JWT needed) ──────────── */}
                        <Route path="/browse" element={<PublicUserView />} />
                        <Route path="/contact/:businessId?" element={<PublicContactForm />} />
                        <Route path="/book/:businessId?" element={<PublicBookingPage />} />

                        {/*
                         * ── Onboarding ─────────────────────────────────────
                         * OnboardingGuard: authenticated admin + !is_onboarded
                         */}
                        <Route element={<OnboardingGuard />}>
                            <Route path="/onboarding" element={<Onboarding />} />
                        </Route>

                        {/*
                         * ── Protected Admin Dashboard Routes ────────────────
                         * ProtectedRoute: requires valid JWT + user in AuthContext
                         * Redirects to /login if missing.
                         */}
                        <Route element={<ProtectedRoute />}>
                            <Route element={<DashboardLayout />}>
                                <Route path="/dashboard" element={<Dashboard />} />
                                <Route path="/leads" element={<Leads />} />
                                <Route path="/settings" element={<Settings />} />
                                <Route path="/inbox" element={<Inbox />} />
                                <Route path="/bookings" element={<Bookings />} />
                                <Route path="/forms" element={<Forms />} />
                                <Route path="/inventory" element={<Inventory />} />
                                <Route path="/integrations" element={<Integrations />} />
                            </Route>
                        </Route>

                        {/* Catch-all */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Router>
            </CareOpsProvider>
        </AuthProvider>
    );
}

export default App;
