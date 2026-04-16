import api from './api';

const dashboardService = {
    /**
     * Fetch dashboard metrics from the backend.
     * Returns bookings, contacts, inventory, alerts, and messages stats.
     */
    async getMetrics() {
        const { data } = await api.get('/dashboard');
        return data;
    }
};

export default dashboardService;
