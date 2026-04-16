import api from './api';

const businessService = {
    /**
     * Get current business details
     * Fetches from /auth/me which includes business info
     */
    async getBusiness() {
        const { data } = await api.get('/auth/me');
        return data.business;
    },

    /**
     * Get business settings summary
     * Includes onboarding status, plan, integrations setup, etc.
     */
    async getBusinessSettings() {
        const { data } = await api.get('/auth/me');
        const user = data;
        return {
            businessId: user.business_id,
            businessName: user.business?.name,
            businessPlan: user.business?.plan || 'free',
            isOnboarded: user.business?.is_onboarded || false,
            role: user.role,
            email: user.email,
            ownerName: user.name,
            timezone: user.timezone || 'UTC',
        };
    },

    /**
     * Update business name (if backend supports it)
     * Note: This requires backend endpoint implementation
     */
    async updateBusinessName(name) {
        try {
            const { data } = await api.patch('/business', { name });
            return data;
        } catch (error) {
            // If endpoint doesn't exist, throw informative error
            if (error.response?.status === 404 || error.response?.status === 405) {
                throw new Error('Business name update not yet available. Contact support.');
            }
            throw error;
        }
    },

    /**
     * Get notification preferences (if available)
     */
    async getNotificationPreferences() {
        try {
            const { data } = await api.get('/settings/notifications');
            return data;
        } catch (error) {
            // Return defaults if endpoint doesn't exist
            return {
                emailNotifications: true,
                browserAlerts: true,
                smsAlerts: false,
            };
        }
    },

    /**
     * Update notification preferences (if available)
     */
    async updateNotificationPreferences(preferences) {
        try {
            const { data } = await api.patch('/settings/notifications', preferences);
            return data;
        } catch (error) {
            // Silently fail if endpoint doesn't exist
            console.warn('Notification preferences not yet available');
            return preferences;
        }
    },
};

export default businessService;
