import api from './api';

const contactService = {
    /**
     * Get all contacts/leads (uses /leads endpoint for full lead fields)
     */
    async getContacts(skip = 0, limit = 100, statusFilter = null) {
        const params = { skip, limit };
        if (statusFilter) params.status_filter = statusFilter;
        const response = await api.get('/leads', { params });
        return response.data;
    },

    /**
     * Get single contact by ID
     */
    async getContact(id) {
        const response = await api.get(`/contacts/${id}`);
        return response.data;
    },

    /**
     * Create a new lead/contact
     */
    async createContact(contactData) {
        const response = await api.post('/leads', {
            name: contactData.name,
            email: contactData.email,
            phone: contactData.phone,
            status: contactData.status || 'New',
            service_interest: contactData.service || contactData.service_interest,
            notes: contactData.notes,
            tags: contactData.tags,
        });
        return response.data;
    },

    /**
     * Create a public contact (no auth required)
     * Used for public booking flows
     */
    async createPublicContact(businessId, name, email, phone) {
        const response = await api.post('/contacts/public', {
            business_id: businessId,
            name,
            email,
            phone: phone || null
        });
        return response.data;
    },

    /**
     * Submit a public lead/contact form (no auth required)
     */
    async createPublicLead(businessId, leadData) {
        const response = await api.post('/leads/public', {
            name: leadData.name,
            email: leadData.email || null,
            phone: leadData.phone || null,
            service_interest: leadData.service_interest || null,
            notes: leadData.notes || null,
        }, {
            params: { business_id: businessId }
        });
        return response.data;
    },

    /**
     * Update contact/lead fields
     */
    async updateContact(id, contactData) {
        const response = await api.patch(`/leads/${id}`, contactData);
        return response.data;
    },

    /**
     * Convert a lead to a booking
     */
    async convertToBooking(leadId, bookingData) {
        const response = await api.post(`/leads/${leadId}/convert`, bookingData);
        return response.data;
    },

    /**
     * Delete contact (admin only)
     */
    async deleteContact(id) {
        await api.delete(`/leads/${id}`);
    },
};

export default contactService;
