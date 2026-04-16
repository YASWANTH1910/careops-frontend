import { createContext, useState, useContext, useEffect } from 'react';
import alertService from '../services/alert.service';
import { useAuth } from './AuthContext';

const CareOpsContext = createContext(undefined);

export const CareOpsProvider = ({ children }) => {
    // Derive auth state from AuthContext — single source of truth
    const { user, loading: authLoading } = useAuth();

    // Business display state (mirrors user.business from AuthContext)
    const [business, setBusiness] = useState(null);

    // Workspace / Integrations
    const [workspaceStatus, setWorkspaceStatus] = useState('inactive');
    const [integrations, setIntegrations] = useState({
        email: { connected: false, status: 'disconnected' },
        sms: { connected: false, status: 'disconnected' }
    });

    // Booking config
    const [bookingConfig, setBookingConfig] = useState({
        services: [],
        availability: { days: [], times: [] },
        location: { type: 'in-person', address: '' }
    });

    // Alerts
    const [alerts, setAlerts] = useState([]);

    // ── Sync with AuthContext user ────────────────────────────────────────────
    useEffect(() => {
        if (authLoading) return;

        if (user) {
            setBusiness({
                id: user.id,
                name: user.business?.name || 'My Business',
                email: user.email,
                role: user.role,
                business_id: user.business_id,
                is_onboarded: user.business?.is_onboarded ?? false,
            });
            setWorkspaceStatus('active');
            setIntegrations(prev => ({
                email: { ...prev.email, connected: true, status: 'connected' },
                sms: { ...prev.sms, connected: true, status: 'connected' }
            }));
            // Non-blocking alert fetch
            fetchAlerts();
        } else {
            // User logged out — reset all state
            setBusiness(null);
            setWorkspaceStatus('inactive');
            setAlerts([]);
        }
    }, [user, authLoading]);

    // Alert Methods
    const fetchAlerts = async () => {
        try {
            const data = await alertService.getAlerts();
            setAlerts(data);
        } catch {
            // Silently fail — alerts are non-critical
        }
    };

    const markAlertAsRead = (id) => {
        setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
    };

    // Integration Methods
    const connectIntegration = (type) => setIntegrations(prev => ({
        ...prev, [type]: { connected: true, status: 'connected' }
    }));

    const disconnectIntegration = (type) => setIntegrations(prev => ({
        ...prev, [type]: { connected: false, status: 'disconnected' }
    }));

    const canActivateWorkspace = () => integrations.email.connected || integrations.sms.connected;

    const getActivationChecklist = () => ({
        hasChannel: integrations.email.connected || integrations.sms.connected,
        hasBookingType: bookingConfig.services.length > 0,
        hasAvailability: bookingConfig.availability.days?.length > 0
    });

    return (
        <CareOpsContext.Provider value={{
            business,
            setBusiness,
            // Workspace
            workspaceStatus,
            activateWorkspace: () => setWorkspaceStatus('active'),
            // Integrations
            integrations,
            connectIntegration,
            disconnectIntegration,
            canActivateWorkspace,
            getActivationChecklist,
            // Booking Config
            bookingConfig,
            setBookingConfig,
            // Alerts
            alerts,
            fetchAlerts,
            markAlertAsRead,
            // Loading (combines auth loading)
            loading: authLoading,
        }}>
            {children}
        </CareOpsContext.Provider>
    );
};

export const useCareOps = () => {
    const ctx = useContext(CareOpsContext);
    if (ctx === undefined) throw new Error('useCareOps must be used within CareOpsProvider');
    return ctx;
};
