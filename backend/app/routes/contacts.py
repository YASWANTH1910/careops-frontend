from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.dependencies.auth_dependency import get_current_user, require_admin
from app.models.user import User
from app.schemas.contact_schema import ContactCreate, ContactUpdate, ContactResponse
from app.services.contact_service import ContactService
from app.services.automation_service import AutomationService

router = APIRouter(prefix="/contacts", tags=["Contacts"])


@router.post("", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
def create_contact(
    contact_data: ContactCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a new contact.
    
    EVENT TRIGGER: Sends welcome message via automation.
    """
    service = ContactService(db)
    contact = service.create_contact(contact_data, business_id=current_user.business_id)
    
    # EXPLICIT EVENT TRIGGER
    automation = AutomationService(db)
    automation.handle_new_contact(contact)
    
    return ContactResponse.model_validate(contact)


@router.get("", response_model=List[ContactResponse])
def get_contacts(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all contacts with pagination."""
    service = ContactService(db)
    contacts = service.get_contacts(business_id=current_user.business_id, skip=skip, limit=limit)
    return [ContactResponse.model_validate(c) for c in contacts]


@router.get("/{contact_id}", response_model=ContactResponse)
def get_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get contact by ID."""
    service = ContactService(db)
    contact = service.get_contact(contact_id, business_id=current_user.business_id)
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Contact {contact_id} not found"
        )
    return ContactResponse.model_validate(contact)


@router.patch("/{contact_id}", response_model=ContactResponse)
def update_contact(
    contact_id: int,
    contact_data: ContactUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update contact details."""
    service = ContactService(db)
    try:
        contact = service.update_contact(contact_id, contact_data, business_id=current_user.business_id)
        return ContactResponse.model_validate(contact)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.delete("/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)  # Admin only
):
    """Delete contact (admin only)."""
    contact = db.query(Contact).filter(
        Contact.id == contact_id,
        Contact.business_id == current_user.business_id,
    ).first()
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Contact {contact_id} not found"
        )
    
    db.delete(contact)
    db.commit()
