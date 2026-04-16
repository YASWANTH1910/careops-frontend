"""
Contact Service — Business logic for contact management.

Multi-tenant isolation ensures all queries filter by business_id.
"""
from sqlalchemy.orm import Session
from app.models.contact import Contact
from app.schemas.contact_schema import ContactCreate, ContactUpdate
from app.core.logger import log_info


class ContactService:
    """Service for managing contacts with multi-tenant isolation."""
    
    def __init__(self, db: Session):
        self.db = db
    
    def create_contact(self, contact_data: ContactCreate, business_id: int) -> Contact:
        """
        Create a new contact scoped to business_id.
        
        Args:
            contact_data: ContactCreate schema
            business_id: Tenant ID from authenticated user
            
        Returns:
            Created Contact model
        """
        log_info(f"[SERVICE] Creating contact: {contact_data.name} for business {business_id}")
        
        contact = Contact(
            **contact_data.model_dump(),
            business_id=business_id
        )
        self.db.add(contact)
        self.db.commit()
        self.db.refresh(contact)
        
        log_info(f"[SERVICE] Contact created: id={contact.id}, business={business_id}")
        return contact
    
    def get_contacts(self, business_id: int, skip: int = 0, limit: int = 100) -> list[Contact]:
        """
        Get all contacts for a business with pagination.
        
        Multi-tenant isolation: filtered by business_id.
        """
        return self.db.query(Contact).filter(
            Contact.business_id == business_id
        ).offset(skip).limit(limit).all()
    
    def get_contact(self, contact_id: int, business_id: int) -> Contact:
        """
        Get a contact by ID, scoped to business_id.
        
        Returns None if contact doesn't exist or belongs to another tenant.
        
        Multi-tenant isolation: filtered by business_id.
        """
        return self.db.query(Contact).filter(
            Contact.id == contact_id,
            Contact.business_id == business_id
        ).first()
    
    def update_contact(self, contact_id: int, contact_data: ContactUpdate, business_id: int) -> Contact:
        """
        Update a contact, scoped to business_id.
        
        Raises ValueError if contact not found.
        
        Multi-tenant isolation: filtered by business_id.
        """
        log_info(f"[SERVICE] Updating contact {contact_id} for business {business_id}")
        
        contact = self.get_contact(contact_id, business_id)
        if not contact:
            raise ValueError(f"Contact {contact_id} not found")
        
        # Update fields that are set
        update_data = contact_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(contact, field, value)
        
        self.db.commit()
        self.db.refresh(contact)
        
        log_info(f"[SERVICE] Contact updated: id={contact.id}")
        return contact
    
    def delete_contact(self, contact_id: int, business_id: int) -> bool:
        """
        Delete a contact, scoped to business_id.
        
        Returns True if deleted, False if not found.
        
        Multi-tenant isolation: filtered by business_id.
        """
        log_info(f"[SERVICE] Deleting contact {contact_id} for business {business_id}")
        
        contact = self.get_contact(contact_id, business_id)
        if not contact:
            return False
        
        self.db.delete(contact)
        self.db.commit()
        
        log_info(f"[SERVICE] Contact deleted: id={contact_id}")
        return True
    
    def search_contacts(self, business_id: int, query: str, skip: int = 0, limit: int = 100) -> list[Contact]:
        """
        Search contacts by name, email, or phone.
        
        Multi-tenant isolation: filtered by business_id.
        """
        return self.db.query(Contact).filter(
            Contact.business_id == business_id,
            (Contact.name.ilike(f"%{query}%")) |
            (Contact.email.ilike(f"%{query}%")) |
            (Contact.phone.ilike(f"%{query}%"))
        ).offset(skip).limit(limit).all()
    
    def filter_contacts_by_status(self, business_id: int, status: str, skip: int = 0, limit: int = 100) -> list[Contact]:
        """
        Get contacts filtered by status.
        
        Multi-tenant isolation: filtered by business_id.
        """
        return self.db.query(Contact).filter(
            Contact.business_id == business_id,
            Contact.status == status
        ).offset(skip).limit(limit).all()
