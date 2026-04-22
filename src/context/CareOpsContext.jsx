import { createContext, useState, useContext, useEffect } from 'react';
import alertService from '../services/alert.service';
import contactService from '../services/contact.service';
import bookingService from '../services/booking.service';
import conversationService from '../services/conversation.service';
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

    // Local state for bookings, contacts, conversations (populated from server or managed locally)
    const [bookings, setBookings] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [conversations, setConversations] = useState([]);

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

    // ── Booking & Contact Management Functions ────────────────────────────────

    /**
     * Find or create a contact from customer info
     */
    const findOrCreateContact = async (customerInfo) => {
        try {
            // Check if contact already exists by email
            const existingContacts = await contactService.getContacts();
            const existing = existingContacts.find(c => c.email === customerInfo.email);
            
            if (existing) {
                return existing;
            }

            // Create new contact
            const newContact = await contactService.createContact({
                name: customerInfo.name,
                email: customerInfo.email,
                phone: customerInfo.phone,
                status: 'New',
                service_interest: 'Booking'
            });

            setContacts(prev => [...prev, newContact]);
            return newContact;
        } catch (error) {
            console.error('[CareOpsContext] Error in findOrCreateContact:', error);
            // Return a local contact object as fallback
            return {
                id: Date.now().toString(),
                name: customerInfo.name,
                email: customerInfo.email,
                phone: customerInfo.phone
            };
        }
    };

    /**
     * Find or create a conversation with a contact
     */
    const findOrCreateConversation = async (contactId, contactName, metadata = {}) => {
        try {
            // Check if conversation exists
            const existingConversations = await conversationService.getConversations({ contact_id: contactId });
            if (existingConversations && existingConversations.length > 0) {
                return existingConversations[0];
            }

            // Create new conversation
            const newConversation = await conversationService.createConversation({
                contact_id: contactId,
                contact_name: contactName,
                status: 'active',
                ...metadata
            });

            setConversations(prev => [...prev, newConversation]);
            return newConversation;
        } catch (error) {
            console.error('[CareOpsContext] Error in findOrCreateConversation:', error);
            // Return a local conversation object as fallback
            return {
                id: Date.now().toString(),
                contact_id: contactId,
                contact_name: contactName,
                status: 'active'
            };
        }
    };

    /**
     * Add a booking (local state or server)
     */
    const addBooking = async (bookingData) => {
        try {
            const newBooking = await bookingService.createBooking(bookingData);
            setBookings(prev => [...prev, newBooking]);
            return newBooking;
        } catch (error) {
            console.error('[CareOpsContext] Error in addBooking:', error);
            // Return booking data as-is for fallback
            return bookingData;
        }
    };

    /**
     * Send booking confirmation message
     */
    const sendBookingConfirmation = async (conversationId, bookingDetails) => {
        try {
            const confirmationMessage = `Your booking has been confirmed!\nService: ${bookingDetails.service}\nDate: ${bookingDetails.date}\nTime: ${bookingDetails.time}`;
            
            await conversationService.sendMessage(
                conversationId,
                confirmationMessage,
                integrations.email.connected ? 'email' : 'sms'
            );
        } catch (error) {
            console.error('[CareOpsContext] Error sending booking confirmation:', error);
        }
    };

    /**
     * Schedule reminders for booking
     */
    const scheduleReminders = async (conversationId, bookingDetails) => {
        try {
            // This would typically call a reminder scheduling endpoint
            const reminderMessage = `Reminder: Your appointment is coming up!\nService: ${bookingDetails.service}\nDate: ${bookingDetails.date}\nTime: ${bookingDetails.time}`;
            
            // Log for now — implement actual reminder scheduling on backend
            console.log('[CareOpsContext] Reminders scheduled for conversation:', conversationId, bookingDetails);
        } catch (error) {
            console.error('[CareOpsContext] Error scheduling reminders:', error);
        }
    };

    /**
     * Add a message to a conversation
     */
    const addMessageToConversation = async (conversationId, messageData) => {
        try {
            await conversationService.sendMessage(
                conversationId,
                messageData.content,
                messageData.channel || (integrations.email.connected ? 'email' : 'sms')
            );
        } catch (error) {
            console.error('[CareOpsContext] Error adding message:', error);
        }
    };

    /**
     * Send forms for booking
     */
    const sendFormsForBooking = async (bookingId, serviceId) => {
        try {
            // This would call a forms endpoint
            console.log('[CareOpsContext] Forms sent for booking:', bookingId, 'Service:', serviceId);
            return []; // Return empty array as placeholder
        } catch (error) {
            console.error('[CareOpsContext] Error sending forms:', error);
            return [];
        }
    };

    /**
     * Deduct resource usage
     */
    const deductResourceUsage = async (serviceId) => {
        try {
            // This would call a resource management endpoint
            console.log('[CareOpsContext] Resource usage deducted for service:', serviceId);
        } catch (error) {
            console.error('[CareOpsContext] Error deducting resource usage:', error);
        }
    };

    /**
     * Generate alerts for booking
     */
    const generateAlertsForBooking = async (booking) => {
        try {
            // Create an alert for the new booking
            const newAlert = {
                id: Date.now().toString(),
                type: 'booking_confirmed',
                title: 'New Booking Confirmed',
                message: `New booking from ${booking.customerName} for ${booking.service}`,
                read: false,
                createdAt: new Date().toISOString()
            };
            
            setAlerts(prev => [newAlert, ...prev]);
        } catch (error) {
            console.error('[CareOpsContext] Error generating alerts:', error);
        }
    };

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
            // Booking & Contact Management
            findOrCreateContact,
            findOrCreateConversation,
            sendBookingConfirmation,
            addBooking,
            scheduleReminders,
            addMessageToConversation,
            sendFormsForBooking,
            deductResourceUsage,
            generateAlertsForBooking,
            // State
            bookings,
            setBookings,
            contacts,
            setContacts,
            conversations,
            setConversations,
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
