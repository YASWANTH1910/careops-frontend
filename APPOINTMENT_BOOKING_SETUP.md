# Appointment Booking System Setup Guide

## Overview
This guide walks you through setting up the appointment booking system with dynamic time slot generation, clinic hours configuration, and Dental Service initialization.

---

## ✅ What Has Been Implemented

### 1. **Frontend - Dynamic Time Slot Generation** 
**File**: `src/utils/timeSlotGenerator.js`

Features:
- Generates time slots based on clinic working hours
- Supports configurable service durations
- Automatically skips lunch break (1:00 PM - 2:00 PM)
- Excludes slots that extend beyond clinic closing time
- Validates future-only slots (no past slots)

**Clinic Configuration**:
```javascript
START_TIME: 9      // 09:00 AM
END_TIME: 18       // 06:00 PM
LUNCH_START: 13    // 01:00 PM
LUNCH_END: 14      // 02:00 PM
```

**Example Output for 60-minute service**:
```
09:00 AM
10:00 AM
11:00 AM
12:00 PM
14:00 PM (skips 13:00 - lunch)
15:00 PM
16:00 PM
17:00 PM
```

---

### 2. **Frontend - Booking Page Updates**
**File**: `src/pages/public/PublicBookingPage.jsx`

Changes:
- ✅ Imports time slot generator utility
- ✅ Added `timeSlots` state for dynamically generated slots
- ✅ Service selection now generates initial time slots
- ✅ Date changes regenerate slots automatically
- ✅ Passes dynamic slots to DateTimeSelection component
- ✅ DateTimeSelection properly handles undefined/empty slots
- ✅ Console logging for debugging

**Key Flow**:
1. User selects service → Time slots generated based on service duration
2. User selects date → Time slots regenerated for that specific date
3. Time slots filter out lunch break and past times
4. User selects time → Booking confirmed

---

### 3. **Backend - Dental Service Initialization Script**
**File**: `backend/init_dental_service.py`

Purpose: Initialize or update the Dental Service for business_id=2

Configuration:
```python
Name: "Dental Service"
Duration: 60 minutes
Description: "Professional dental cleaning that removes plaque and tartar buildup, 
helps prevent cavities and gum disease, and keeps teeth and gums healthy. 
Recommended every 6 months for good oral hygiene."
Price: 0.0
Status: Active
```

---

## 🚀 Setup Steps

### Step 1: Verify Frontend Files
Check these files are in place:
- `src/utils/timeSlotGenerator.js` ✅
- `src/pages/public/PublicBookingPage.jsx` (updated) ✅

### Step 2: Initialize Dental Service
Run this command in the backend directory:

```bash
cd backend
python init_dental_service.py
```

Expected Output:
```
✅ Dental Service initialized successfully!
   Name: Dental Service
   Duration: 60 minutes
   Description: Professional dental cleaning...
```

### Step 3: Verify in Backend
Check the services endpoint:
```bash
# Terminal 1: Start the backend
cd backend
uvicorn app.main:app --reload
```

Then test in browser or API client:
```
GET http://localhost:8000/public/services/2
```

Expected Response:
```json
[
  {
    "id": 1,
    "name": "Dental Service",
    "description": "Professional dental cleaning...",
    "duration_minutes": 60,
    "price": 0.0,
    "is_active": true
  }
]
```

### Step 4: Start Frontend
```bash
# Terminal 2: Start the frontend
npm run dev
```

### Step 5: Test the Booking Page
1. Navigate to: `http://localhost:5173/book/your-business`
2. Should see "Dental Service" in the service list
3. Click on Dental Service
4. Verify time slots generated:
   - Should show times like "09:00 AM", "10:00 AM", etc.
   - Should skip 13:00 (lunch break)
   - Should have 8 slots for a 60-minute service
5. Select a date
6. Verify time slots update for that date
7. Complete the booking flow

---

## 🔧 Configuration (Customizable)

### Modify Clinic Hours
**File**: `src/utils/timeSlotGenerator.js`

```javascript
export const CLINIC_CONFIG = {
    START_TIME: 9,      // Change to 8 for 8:00 AM start
    END_TIME: 18,       // Change to 20 for 8:00 PM end
    LUNCH_START: 13,    // Change lunch start time
    LUNCH_END: 14,      // Change lunch end time
};
```

### Modify Dental Service Details
**File**: `backend/init_dental_service.py`

```python
DENTAL_SERVICE_DATA = {
    "name": "Dental Service",
    "description": "Your custom description",
    "duration_minutes": 60,  # Change to 30, 45, 90, etc.
    "price": 0.0,
    "is_active": True,
}
```

---

## 📋 Debugging

### Check Browser Console
The booking page logs timing information:
```javascript
[PublicBookingPage] Service selected: Dental Service Duration: 60 Slots: [...]
[timeSlotGenerator] Generating slots: { date, serviceDuration, clinicStart, ... }
[PublicBookingPage] Date changed, regenerating slots: [...]
```

### Check Backend Logs
The Dental Service initialization logs:
```
✅ Dental Service initialized successfully!
   Name: Dental Service
   Duration: 60 minutes
   Description: Professional dental cleaning...
```

### Common Issues

**Issue**: No time slots displayed
- ✅ Check that service has `duration_minutes` set
- ✅ Check browser console for errors
- ✅ Verify clinic hours are correct

**Issue**: "No available time slots" message
- ✅ May indicate all slots are in the past
- ✅ Try selecting a future date
- ✅ Check CLINIC_CONFIG times

**Issue**: Lunch break not skipped
- ✅ Verify LUNCH_START and LUNCH_END are set (13-14)
- ✅ Check time slot generation logic

---

## ✨ Key Features

✅ **Dynamic Time Slots** - Generated based on service duration  
✅ **Lunch Break Support** - Automatically skips lunch hours  
✅ **Future-Only Slots** - No past appointments available  
✅ **Responsive UI** - Works on desktop and mobile  
✅ **Clean Architecture** - Separated concerns, reusable utilities  
✅ **Proper State Management** - React hooks best practices  
✅ **Error Handling** - Graceful degradation when slots unavailable  
✅ **Logging/Debugging** - Comprehensive console logs for troubleshooting  

---

## 📚 API Integration

The booking system uses these endpoints:

```
GET /public/services/{business_id}
  → Returns list of services with duration_minutes
  
GET /public/services/2
  → Returns services for business 2 (Dental Service)
```

Time slots are generated client-side using the service's `duration_minutes` value.

---

## 🎯 Next Steps

1. ✅ Run `python backend/init_dental_service.py`
2. ✅ Start backend: `uvicorn app.main:app --reload`
3. ✅ Start frontend: `npm run dev`
4. ✅ Visit `/book/dental-clinic` or appropriate route
5. ✅ Test the full booking flow
6. ✅ Customize clinic hours if needed
7. ✅ Add more services as needed

---

## 📝 Notes

- Time slots are generated in real-time based on service duration
- Lunch break (1:00 PM - 2:00 PM) is hardcoded but easily configurable
- Slots automatically update when service duration changes
- Frontend validation prevents booking slots in the past
- All times are displayed in 12-hour format (AM/PM)

