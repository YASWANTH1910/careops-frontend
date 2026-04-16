"""
Dashboard Service — Business logic for dashboard statistics and aggregations.

All complex queries and aggregations are centralized here.
Multi-tenant isolation ensures all queries filter by business_id.
"""
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.models.booking import Booking, BookingStatus
from app.models.contact import Contact
from app.models.inventory import Inventory
from app.models.alert import Alert
from app.models.message import Message, MessageDirection, MessageStatus
from app.core.logger import log_info


class DashboardService:
    """Service for aggregating dashboard metrics with multi-tenant isolation."""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_dashboard_stats(self, business_id: int) -> dict:
        """
        Get all dashboard statistics for a business.
        
        Returns a dictionary with booking, contact, inventory, alert, and message stats.
        
        Multi-tenant isolation: all queries filtered by business_id.
        """
        log_info(f"[SERVICE] Fetching dashboard stats for business {business_id}")
        
        return {
            "bookings": self._get_booking_stats(business_id),
            "contacts": self._get_contact_stats(business_id),
            "inventory": self._get_inventory_stats(business_id),
            "alerts": self._get_alert_stats(business_id),
            "messages": self._get_message_stats(business_id),
        }
    
    def _get_booking_stats(self, business_id: int) -> dict:
        """Get booking-related statistics."""
        today = datetime.utcnow().date()
        now = datetime.utcnow()
        
        total_bookings = self.db.query(Booking).filter(
            Booking.business_id == business_id
        ).count()
        
        todays_bookings = self.db.query(Booking).filter(
            Booking.business_id == business_id,
            func.date(Booking.start_time) == today
        ).count()
        
        upcoming_bookings = self.db.query(Booking).filter(
            Booking.business_id == business_id,
            Booking.start_time > now,
            Booking.status.in_([BookingStatus.PENDING, BookingStatus.CONFIRMED])
        ).count()
        
        return {
            "total": total_bookings,
            "today": todays_bookings,
            "upcoming": upcoming_bookings
        }
    
    def _get_contact_stats(self, business_id: int) -> dict:
        """Get contact-related statistics."""
        week_ago = datetime.utcnow() - timedelta(days=7)
        
        total_contacts = self.db.query(Contact).filter(
            Contact.business_id == business_id
        ).count()
        
        new_contacts_this_week = self.db.query(Contact).filter(
            Contact.business_id == business_id,
            Contact.created_at >= week_ago
        ).count()
        
        return {
            "total": total_contacts,
            "new_this_week": new_contacts_this_week
        }
    
    def _get_inventory_stats(self, business_id: int) -> dict:
        """Get inventory-related statistics."""
        total_inventory_items = self.db.query(Inventory).filter(
            Inventory.business_id == business_id
        ).count()
        
        low_stock_items = self.db.query(Inventory).filter(
            Inventory.business_id == business_id,
            Inventory.quantity < Inventory.threshold
        ).count()
        
        return {
            "total_items": total_inventory_items,
            "low_stock_items": low_stock_items
        }
    
    def _get_alert_stats(self, business_id: int) -> dict:
        """Get alert-related statistics."""
        active_alerts = self.db.query(Alert).filter(
            Alert.business_id == business_id,
            Alert.is_dismissed == False
        ).count()
        
        critical_alerts = self.db.query(Alert).filter(
            Alert.business_id == business_id,
            Alert.is_dismissed == False,
            Alert.severity == "CRITICAL"
        ).count()
        
        return {
            "active": active_alerts,
            "critical": critical_alerts
        }
    
    def _get_message_stats(self, business_id: int) -> dict:
        """Get message-related statistics."""
        total_messages = self.db.query(Message).filter(
            Message.business_id == business_id
        ).count()
        
        # Get unread incoming messages
        unread_messages = self.db.query(Message).filter(
            Message.business_id == business_id,
            Message.direction == MessageDirection.INCOMING,
            Message.status == MessageStatus.UNREAD
        ).count()
        
        return {
            "total": total_messages,
            "unread": unread_messages
        }
    
    def get_booking_stats(self, business_id: int) -> dict:
        """Get booking statistics only."""
        return self._get_booking_stats(business_id)
    
    def get_contact_stats(self, business_id: int) -> dict:
        """Get contact statistics only."""
        return self._get_contact_stats(business_id)
    
    def get_inventory_stats(self, business_id: int) -> dict:
        """Get inventory statistics only."""
        return self._get_inventory_stats(business_id)
    
    def get_alert_stats(self, business_id: int) -> dict:
        """Get alert statistics only."""
        return self._get_alert_stats(business_id)
    
    def get_message_stats(self, business_id: int) -> dict:
        """Get message statistics only."""
        return self._get_message_stats(business_id)
