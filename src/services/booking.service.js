import api from './api';

const bookingService = {
    /**
     * Get all bookings with optional filters
     */
    async getBookings(skip = 0, limit = 100, status = null) {
        const params = { skip, limit };
        if (status) {
            params.status = status;
        }
        const response = await api.get('/bookings', { params });
        return response.data;
    },

    /**
     * Get single booking by ID
     */
    async getBooking(id) {
        const response = await api.get(`/bookings/${id}`);
        return response.data;
    },

    /**
     * Create new booking (triggers confirmation message)
     */
    async createBooking(bookingData) {
        const response = await api.post('/bookings', bookingData);
        return response.data;
    },

    /**
     * Create a public booking (no auth required)
     * Used for public booking form submissions
     * Expects contact_id (contact should be created first via createPublicContact)
     */
    async createPublicBooking(businessId, contactId, startTime, endTime, serviceType, notes = null) {
        const response = await api.post('/bookings/public', {
            business_id: businessId,
            contact_id: contactId,
            start_time: startTime,
            end_time: endTime,
            service_type: serviceType,
            notes: notes
        });
        return response.data;
    },

    /**
     * Update booking
     */
    async updateBooking(id, bookingData) {
        const response = await api.patch(`/bookings/${id}`, bookingData);
        return response.data;
    },

    /**
     * Send booking reminder manually
     */
    async sendReminder(id) {
        const response = await api.post(`/bookings/${id}/send-reminder`);
        return response.data;
    },

    /**
     * Send form reminder manually
     */
    async sendFormReminder(id) {
        const response = await api.post(`/bookings/${id}/send-form-reminder`);
        return response.data;
    },

    /**
     * Delete booking
     */
    async deleteBooking(id) {
        await api.delete(`/bookings/${id}`);
    },
};

export default bookingService;
