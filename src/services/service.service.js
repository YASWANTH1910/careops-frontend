import api from './api';

const serviceService = {
    /**
     * Get public services for a business (no authentication required)
     * @param {number} businessId - The business ID to fetch services for
     * @returns {Promise<Array>} List of services for the business
     */
    async getPublicServices(businessId) {
        try {
            console.log('[serviceService] Fetching public services for business ID:', businessId);
            const response = await api.get(`/public/services/${businessId}`);
            console.log('[serviceService] Loaded services:', response.data);
            return response.data;
        } catch (error) {
            console.error('[serviceService] Failed to load services:', error);
            throw error;
        }
    },

    /**
     * Get all services for authenticated business (internal use)
     */
    async getServices(skip = 0, limit = 100) {
        try {
            const response = await api.get('/services', { params: { skip, limit } });
            return response.data;
        } catch (error) {
            console.error('[serviceService] Failed to load services:', error);
            throw error;
        }
    },

    /**
     * Get single service by ID
     */
    async getService(id) {
        try {
            const response = await api.get(`/services/${id}`);
            return response.data;
        } catch (error) {
            console.error('[serviceService] Failed to load service:', error);
            throw error;
        }
    },

    /**
     * Create a new service
     */
    async createService(serviceData) {
        try {
            const response = await api.post('/services', serviceData);
            return response.data;
        } catch (error) {
            console.error('[serviceService] Failed to create service:', error);
            throw error;
        }
    },

    /**
     * Update service
     */
    async updateService(id, serviceData) {
        try {
            const response = await api.put(`/services/${id}`, serviceData);
            return response.data;
        } catch (error) {
            console.error('[serviceService] Failed to update service:', error);
            throw error;
        }
    },

    /**
     * Delete service
     */
    async deleteService(id) {
        try {
            await api.delete(`/services/${id}`);
        } catch (error) {
            console.error('[serviceService] Failed to delete service:', error);
            throw error;
        }
    }
};

export default serviceService;
