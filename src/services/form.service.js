import api from './api';

export default {
    /**
     * Get all form templates
     * Backend route: GET /forms
     * Optional query params: skip (default 0), limit (default 100)
     */
    async getForms(params = {}) {
        const response = await api.get('/forms', { params });
        return response.data;
    },

    /**
     * Get a single form template by ID
     * Backend route: GET /forms/{form_id}
     */
    async getForm(id) {
        const response = await api.get(`/forms/${id}`);
        return response.data;
    },

    /**
     * Create new form template (owner only)
     * Backend route: POST /forms
     */
    async createForm(data) {
        const response = await api.post('/forms', data);
        return response.data;
    },

    /**
     * Update existing form template (owner only)
     * Backend route: PATCH /forms/{form_id}
     */
    async updateForm(id, data) {
        const response = await api.patch(`/forms/${id}`, data);
        return response.data;
    },

    /**
     * Delete form template (owner only)
     * Backend route: DELETE /forms/{form_id}
     */
    async deleteForm(id) {
        const response = await api.delete(`/forms/${id}`);
        return response.data;
    },

    /**
     * Get all submissions for a specific form
     * Backend route: GET /forms/{form_id}/submissions
     * Optional query params: contact_id
     */
    async getSubmissions(formId, filters = {}) {
        const response = await api.get(`/forms/${formId}/submissions`, { params: filters });
        return response.data;
    },

    /**
     * Submit a form response (requires can_submit_forms permission)
     * Backend route: POST /forms/{form_id}/submit
     */
    async submitForm(formId, data) {
        const response = await api.post(`/forms/${formId}/submit`, data);
        return response.data;
    },

    /**
     * Update a submission (owner only)
     * Backend route: PATCH /forms/submissions/{submission_id}
     */
    async updateSubmission(submissionId, data) {
        const response = await api.patch(`/forms/submissions/${submissionId}`, data);
        return response.data;
    },
};
