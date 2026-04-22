/**
 * Time Slot Generator Utility
 * Generates available time slots based on clinic working hours, lunch break, and service duration
 */

// Clinic Configuration
export const CLINIC_CONFIG = {
    START_TIME: 9, // 09:00 AM
    END_TIME: 18, // 06:00 PM
    LUNCH_START: 13, // 01:00 PM
    LUNCH_END: 14, // 02:00 PM
};

/**
 * Converts time string (HH:MM) to minutes since midnight
 * @param {string} timeStr - Time string in format "HH:MM" or "HH"
 * @returns {number} Minutes since midnight
 */
const timeToMinutes = (timeStr) => {
    const [hours, minutes = 0] = timeStr.toString().split(':').map(Number);
    return hours * 60 + minutes;
};

/**
 * Converts minutes since midnight to time string (HH:MM)
 * @param {number} minutes - Minutes since midnight
 * @returns {string} Time string in format "HH:MM"
 */
const minutesToTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

/**
 * Converts time string to 12-hour format (HH:MM AM/PM)
 * @param {string} timeStr24 - Time string in 24-hour format (HH:MM)
 * @returns {string} Time string in 12-hour format
 */
const to12HourFormat = (timeStr24) => {
    const [hours, minutes] = timeStr24.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
};

/**
 * Generates available time slots for a given date and service duration
 * 
 * Rules:
 * - Clinic hours: 09:00 - 18:00
 * - Lunch break: 13:00 - 14:00 (skipped)
 * - Slots are generated based on service duration
 * - Each slot represents the start time of an appointment
 * - Slots that would end after clinic closing time are excluded
 * 
 * @param {Date} date - The date to generate slots for
 * @param {number} serviceDuration - Service duration in minutes
 * @returns {Array<string>} Array of time slots in 12-hour format (e.g., ["09:00 AM", "10:00 AM"])
 */
export const generateTimeSlots = (date, serviceDuration = 60) => {
    if (!date || !serviceDuration || serviceDuration <= 0) {
        console.warn('[timeSlotGenerator] Invalid inputs:', { date, serviceDuration });
        return [];
    }

    const slots = [];
    const clinicStartMinutes = CLINIC_CONFIG.START_TIME * 60; // 540 minutes (9:00 AM)
    const clinicEndMinutes = CLINIC_CONFIG.END_TIME * 60; // 1080 minutes (6:00 PM)
    const lunchStartMinutes = CLINIC_CONFIG.LUNCH_START * 60; // 780 minutes (1:00 PM)
    const lunchEndMinutes = CLINIC_CONFIG.LUNCH_END * 60; // 840 minutes (2:00 PM)

    console.log('[timeSlotGenerator] Generating slots:', {
        date: date?.toDateString(),
        serviceDuration,
        clinicStart: minutesToTime(clinicStartMinutes),
        clinicEnd: minutesToTime(clinicEndMinutes),
        lunchStart: minutesToTime(lunchStartMinutes),
        lunchEnd: minutesToTime(lunchEndMinutes),
    });

    // Generate slots starting from clinic opening time
    for (let currentMinutes = clinicStartMinutes; currentMinutes < clinicEndMinutes; currentMinutes += serviceDuration) {
        const slotEndMinutes = currentMinutes + serviceDuration;

        // Check if slot extends beyond clinic hours
        if (slotEndMinutes > clinicEndMinutes) {
            console.log('[timeSlotGenerator] Slot extends beyond clinic hours:', minutesToTime(currentMinutes));
            continue;
        }

        // Check if slot is during lunch break
        if (currentMinutes >= lunchStartMinutes && currentMinutes < lunchEndMinutes) {
            console.log('[timeSlotGenerator] Skipping slot during lunch:', minutesToTime(currentMinutes));
            continue;
        }

        // Check if slot overlaps with lunch break
        if (currentMinutes < lunchStartMinutes && slotEndMinutes > lunchStartMinutes) {
            console.log('[timeSlotGenerator] Slot overlaps lunch break:', minutesToTime(currentMinutes));
            continue;
        }

        const timeStr24 = minutesToTime(currentMinutes);
        const timeStr12 = to12HourFormat(timeStr24);
        slots.push(timeStr12);
    }

    console.log('[timeSlotGenerator] Generated slots:', slots);
    return slots;
};

/**
 * Validates if a time slot is still valid (not in the past)
 * @param {Date} date - The appointment date
 * @param {string} timeSlot - The time slot (12-hour format)
 * @returns {boolean} True if the slot is in the future
 */
export const isValidFutureSlot = (date, timeSlot) => {
    if (!date || !timeSlot) return false;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const slotDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    // If the date is in the past, slot is invalid
    if (slotDate < today) return false;

    // If the date is today, check if the time is in the future
    if (slotDate.getTime() === today.getTime()) {
        const [timeStr] = timeSlot.split(' '); // Extract "HH:MM" from "HH:MM AM/PM"
        const [slotHours, slotMinutes] = timeStr.split(':').map(Number);
        const isPM = timeSlot.includes('PM') && slotHours !== 12;
        const isAM = timeSlot.includes('AM') && slotHours === 12;
        const slot24Hours = isPM ? slotHours + 12 : (isAM ? 0 : slotHours);
        const slotTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), slot24Hours, slotMinutes);

        return slotTime > now;
    }

    return true;
};

/**
 * Gets available slots for a given date and service duration
 * Filters out past slots
 * @param {Date} date - The appointment date
 * @param {number} serviceDuration - Service duration in minutes
 * @returns {Array<string>} Array of valid time slots
 */
export const getAvailableSlots = (date, serviceDuration = 60) => {
    const allSlots = generateTimeSlots(date, serviceDuration);
    return allSlots.filter(slot => isValidFutureSlot(date, slot));
};
