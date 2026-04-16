import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowLeft, Settings as SettingsIcon, Shield, Globe, Bell, Lock, Key, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { useCareOps } from '../context/CareOpsContext';
import businessService from '../services/business.service';

const Settings = () => {
    const navigate = useNavigate();
    const { business } = useCareOps();
    
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notificationPrefs, setNotificationPrefs] = useState({
        emailNotifications: true,
        browserAlerts: true,
    });
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState('');

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const data = await businessService.getBusinessSettings();
            setSettings(data);
            
            const prefs = await businessService.getNotificationPreferences();
            setNotificationPrefs(prefs);
        } catch (err) {
            console.error('Failed to load settings:', err);
            setError(err?.response?.data?.detail || 'Failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleNotification = async (key) => {
        const newPrefs = { ...notificationPrefs, [key]: !notificationPrefs[key] };
        setNotificationPrefs(newPrefs);
        
        setIsSaving(true);
        try {
            await businessService.updateNotificationPreferences(newPrefs);
            setSaveSuccess('Settings saved successfully!');
            setTimeout(() => setSaveSuccess(''), 3000);
        } catch (err) {
            console.warn('Could not save notification preferences:', err);
            // Revert on error
            setNotificationPrefs(prev => ({ ...prev, [key]: !prev[key] }));
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">Loading settings...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
            {/* Header */}
            <header className="bg-white shadow-lg border-b border-slate-100 sticky top-0 z-50 backdrop-blur-sm bg-white/95">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5 text-slate-600" />
                            </button>
                            <div className="bg-gradient-to-br from-slate-700 to-slate-900 p-3 rounded-2xl shadow-lg">
                                <SettingsIcon className="text-white w-6 h-6" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent">
                                    System Settings
                                </h1>
                                <p className="text-xs text-slate-500">Configure your workspace</p>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

                {/* Error Alert */}
                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                        <p className="text-red-800 text-sm font-medium">{error}</p>
                    </div>
                )}

                {/* Success Alert */}
                {saveSuccess && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <p className="text-green-800 text-sm font-medium">{saveSuccess}</p>
                    </div>
                )}

                {/* General Settings - Owner Only */}
                <SettingsSection
                    title="General Settings"
                    icon={<Globe className="w-5 h-5" />}
                    ownerOnly={settings?.role === 'admin'}
                >
                    <div className="space-y-4">
                        <div className="flex flex-col">
                            <label className="text-sm font-bold text-slate-700 mb-1">Business Name</label>
                            <input 
                                type="text" 
                                value={settings?.businessName || ''} 
                                disabled 
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700" 
                            />
                            <p className="text-xs text-slate-500 mt-1">Read-only. Contact support to change.</p>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm font-bold text-slate-700 mb-1">Business Plan</label>
                            <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium">
                                <span className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-semibold uppercase">
                                    {settings?.businessPlan || 'Free'}
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm font-bold text-slate-700 mb-1">Onboarding Status</label>
                            <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
                                {settings?.isOnboarded ? (
                                    <span className="flex items-center gap-2 text-green-700 font-medium">
                                        <CheckCircle className="w-4 h-4" />
                                        Workspace Activated
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2 text-amber-700 font-medium">
                                        <AlertCircle className="w-4 h-4" />
                                        Setup Incomplete
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </SettingsSection>

                {/* Account Settings */}
                <SettingsSection
                    title="Account Information"
                    icon={<Shield className="w-5 h-5" />}
                    ownerOnly={false}
                >
                    <div className="space-y-4">
                        <div className="flex flex-col">
                            <label className="text-sm font-bold text-slate-700 mb-1">Your Name</label>
                            <input 
                                type="text" 
                                value={settings?.ownerName || ''} 
                                disabled 
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700" 
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm font-bold text-slate-700 mb-1">Email Address</label>
                            <input 
                                type="email" 
                                value={settings?.email || ''} 
                                disabled 
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700" 
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm font-bold text-slate-700 mb-1">Role</label>
                            <input 
                                type="text" 
                                value={(settings?.role || '').toUpperCase()} 
                                disabled 
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700" 
                            />
                        </div>
                    </div>
                </SettingsSection>

                {/* Notifications */}
                <SettingsSection
                    title="Notifications"
                    icon={<Bell className="w-5 h-5" />}
                    ownerOnly={false}
                >
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-slate-700 font-medium block">Email Notifications</span>
                                <p className="text-xs text-slate-500 mt-0.5">Receive updates and alerts via email</p>
                            </div>
                            <button
                                onClick={() => handleToggleNotification('emailNotifications')}
                                disabled={isSaving}
                                className={`relative w-11 h-6 rounded-full transition-colors ${notificationPrefs.emailNotifications ? 'bg-indigo-600' : 'bg-slate-300'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${notificationPrefs.emailNotifications ? 'right-1' : 'left-1'}`}></div>
                            </button>
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-slate-700 font-medium block">Browser Alerts</span>
                                <p className="text-xs text-slate-500 mt-0.5">Show notifications in your browser</p>
                            </div>
                            <button
                                onClick={() => handleToggleNotification('browserAlerts')}
                                disabled={isSaving}
                                className={`relative w-11 h-6 rounded-full transition-colors ${notificationPrefs.browserAlerts ? 'bg-indigo-600' : 'bg-slate-300'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${notificationPrefs.browserAlerts ? 'right-1' : 'left-1'}`}></div>
                            </button>
                        </div>
                    </div>
                </SettingsSection>

                {/* Integrations - Owner Only */}
                {settings?.role === 'admin' && (
                    <SettingsSection
                        title="Integrations & API"
                        icon={<Key className="w-5 h-5" />}
                        ownerOnly={true}
                    >
                        <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200 text-center">
                            <p className="text-indigo-900 text-sm mb-3">Manage API keys and third-party connections.</p>
                            <button 
                                onClick={() => navigate('/integrations')}
                                className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center mx-auto space-x-2"
                            >
                                <Lock className="w-4 h-4" />
                                <span>Manage Integrations</span>
                            </button>
                        </div>
                    </SettingsSection>
                )}

            </main>
        </div>
    );
};

const SettingsSection = ({ title, icon, children, ownerOnly }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${ownerOnly ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
                    {icon}
                </div>
                <h2 className="text-lg font-bold text-slate-800">{title}</h2>
            </div>
            {ownerOnly && (
                <div className="flex items-center space-x-1 px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full uppercase tracking-wider border border-amber-200">
                    <Shield className="w-3 h-3" />
                    <span>Admin Only</span>
                </div>
            )}
        </div>
        <div className="p-6">
            {children}
        </div>
    </div>
);

export default Settings;
