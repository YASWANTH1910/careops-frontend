import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCareOps } from '../context/CareOpsContext';
import dashboardService from '../services/dashboard.service';
import {
    Users,
    Calendar,
    MessageSquare,
    Package,
    Sparkles,
    ArrowRight,
    TrendingUp,
    Bell
} from 'lucide-react';
import StatCard from '../components/StatCard';
import ActivityFeed from '../components/ActivityFeed';
import QuickActions from '../components/QuickActions';

const Dashboard = () => {
    const {
        business,
        workspaceStatus,
        canActivateWorkspace,
        alerts,
        loading: globalLoading
    } = useCareOps();

    const navigate = useNavigate();
    const [loadingMetrics, setLoadingMetrics] = useState(true);
    const [stats, setStats] = useState({
        bookingsToday: 0,
        bookingsUpcoming: 0,
        totalBookings: 0,
        totalContacts: 0,
        newContactsThisWeek: 0,
        inventoryAlerts: 0,
        unreadMessages: 0,
        pendingForms: 0,
        activeAlerts: 0,
    });

    useEffect(() => {
        if (!globalLoading && workspaceStatus === 'active') {
            fetchDashboardData();
        } else if (!globalLoading && workspaceStatus !== 'active') {
            setLoadingMetrics(false);
        }
    }, [workspaceStatus, globalLoading]);

    const fetchDashboardData = async () => {
        try {
            setLoadingMetrics(true);
            const data = await dashboardService.getMetrics();
            setStats({
                bookingsToday: data.bookings?.today ?? 0,
                bookingsUpcoming: data.bookings?.upcoming ?? 0,
                totalBookings: data.bookings?.total ?? 0,
                totalContacts: data.contacts?.total ?? 0,
                newContactsThisWeek: data.contacts?.new_this_week ?? 0,
                inventoryAlerts: data.inventory?.low_stock_items ?? 0,
                unreadMessages: data.messages?.unanswered ?? 0,
                pendingForms: 0, // extend when forms API is ready
                activeAlerts: data.alerts?.active ?? 0,
            });
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoadingMetrics(false);
        }
    };

    // Global loading spinner
    if (globalLoading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    // No business/user context → session expired or not logged in
    if (!business) {
        return (
            <div className="flex h-[80vh] items-center justify-center flex-col gap-4">
                <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-2">
                    <Bell className="w-8 h-8 text-red-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-800">Session Expired</h2>
                <p className="text-slate-500 text-sm">Please log in again to continue.</p>
                <button
                    onClick={() => navigate('/onboarding')}
                    className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:bg-indigo-700 transition-all"
                >
                    Go to Login
                </button>
            </div>
        );
    }

    // Workspace inactive → show activation prompt
    if (workspaceStatus === 'inactive') {
        return (
            <div className="min-h-[80vh] flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl mb-6 shadow-lg rotate-3 hover:rotate-6 transition-transform">
                        <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome to CareOps!</h1>
                    <p className="text-slate-600 mb-8">
                        Your workspace is almost ready. Complete the setup to unlock the full dashboard.
                    </p>
                    <button
                        onClick={() => navigate(canActivateWorkspace() ? '/activate' : '/onboarding')}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center space-x-2"
                    >
                        <span>{canActivateWorkspace() ? 'Activate Workspace' : 'Continue Setup'}</span>
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        );
    }

    // Loading metrics spinner (separate from global loading)
    if (loadingMetrics) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">Fetching your stats...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            {/* Welcome Section */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">
                        Welcome back, {business?.name?.split(' ')[0] || 'there'} 👋
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Here's what's happening with your business today.
                    </p>
                </div>
                <div className="hidden sm:flex items-center gap-3">
                    {stats.activeAlerts > 0 && (
                        <button
                            onClick={() => navigate('/alerts')}
                            className="flex items-center gap-1.5 text-sm text-red-600 bg-red-50 px-3 py-1.5 rounded-full border border-red-100 font-medium hover:bg-red-100 transition-colors"
                        >
                            <Bell className="w-3.5 h-3.5" />
                            {stats.activeAlerts} alert{stats.activeAlerts !== 1 ? 's' : ''}
                        </button>
                    )}
                    <div className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                        {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                </div>
            </div>

            {/* Top Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                <StatCard
                    title="Today's Bookings"
                    value={stats.bookingsToday}
                    icon={Calendar}
                    color="indigo"
                    onClick={() => navigate('/bookings')}
                />
                <StatCard
                    title="Upcoming"
                    value={stats.bookingsUpcoming}
                    icon={Calendar}
                    color="purple"
                    onClick={() => navigate('/bookings')}
                />
                <StatCard
                    title="Total Contacts"
                    value={stats.totalContacts}
                    icon={Users}
                    color="blue"
                    onClick={() => navigate('/leads')}
                />
                <StatCard
                    title="Unread Messages"
                    value={stats.unreadMessages}
                    icon={MessageSquare}
                    color="yellow"
                    onClick={() => navigate('/inbox')}
                />
                <StatCard
                    title="Inventory Alerts"
                    value={stats.inventoryAlerts}
                    icon={Package}
                    color={stats.inventoryAlerts > 0 ? 'red' : 'green'}
                    onClick={() => navigate('/inventory')}
                />
            </div>

            {/* New Contacts This Week Banner */}
            {stats.newContactsThisWeek > 0 && (
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-4 flex items-center justify-between text-white shadow-lg shadow-indigo-200">
                    <div className="flex items-center gap-3">
                        <TrendingUp className="w-5 h-5" />
                        <span className="font-semibold">
                            {stats.newContactsThisWeek} new contact{stats.newContactsThisWeek !== 1 ? 's' : ''} this week!
                        </span>
                    </div>
                    <button
                        onClick={() => navigate('/leads')}
                        className="text-sm font-medium bg-white/20 hover:bg-white/30 px-4 py-1.5 rounded-full transition-all flex items-center gap-1"
                    >
                        View <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                </div>
            )}

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Activity Feed (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-50 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-slate-900">Activity Feed</h2>
                            <button className="text-sm text-indigo-600 font-medium hover:text-indigo-800">
                                View All
                            </button>
                        </div>
                        <div className="p-2">
                            <ActivityFeed maxItems={8} />
                        </div>
                    </div>
                </div>

                {/* Right Column: Quick Actions & Summary (1/3 width) */}
                <div className="space-y-6">
                    <QuickActions />

                    {/* Mini CRM Summary */}
                    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Contact Overview</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-600">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <span className="font-medium text-slate-700">Total Contacts</span>
                                </div>
                                <span className="font-bold text-slate-900">{stats.totalContacts}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-white rounded-lg shadow-sm text-green-600">
                                        <TrendingUp className="w-5 h-5" />
                                    </div>
                                    <span className="font-medium text-slate-700">New This Week</span>
                                </div>
                                <span className="font-bold text-slate-900">{stats.newContactsThisWeek}</span>
                            </div>
                            <button
                                onClick={() => navigate('/leads')}
                                className="w-full py-2 text-sm text-center text-slate-500 hover:text-indigo-600 font-medium border border-dashed border-slate-300 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-all"
                            >
                                View all contacts →
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
