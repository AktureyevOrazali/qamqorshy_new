from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from api import deps
from db.models import Booking, BookingStatus, CaregiverProfile, Review, User, UserRole, VerificationStatus

router = APIRouter()

@router.get("/stats", response_model=dict)
def get_admin_stats(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get global stats for admin.
    """
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    users_count = db.query(User).count()
    clients_count = db.query(User).filter(User.role == UserRole.CLIENT).count()
    caregivers_count = db.query(User).filter(User.role == UserRole.CAREGIVER).count()
    admins_count = db.query(User).filter(User.role == UserRole.ADMIN).count()
    bookings_count = db.query(Booking).count()
    pending_bookings_count = db.query(Booking).filter(Booking.status == BookingStatus.PENDING).count()
    accepted_bookings_count = db.query(Booking).filter(Booking.status == BookingStatus.ACCEPTED).count()
    completed_bookings_count = db.query(Booking).filter(Booking.status == BookingStatus.COMPLETED).count()
    canceled_bookings_count = db.query(Booking).filter(Booking.status == BookingStatus.CANCELED).count()
    reviews_count = db.query(Review).count()
    pending_verifications_count = (
        db.query(CaregiverProfile).filter(CaregiverProfile.verificationStatus == VerificationStatus.PENDING).count()
    )
    verified_caregivers_count = (
        db.query(CaregiverProfile).filter(CaregiverProfile.verificationStatus == VerificationStatus.VERIFIED).count()
    )
    unverified_caregivers_count = (
        db.query(CaregiverProfile).filter(CaregiverProfile.verificationStatus == VerificationStatus.UNVERIFIED).count()
    )
    
    return {
        "usersCount": users_count,
        "clientsCount": clients_count,
        "caregiversCount": caregivers_count,
        "adminsCount": admins_count,
        "bookingsCount": bookings_count,
        "pendingBookingsCount": pending_bookings_count,
        "acceptedBookingsCount": accepted_bookings_count,
        "completedBookingsCount": completed_bookings_count,
        "canceledBookingsCount": canceled_bookings_count,
        "reviewsCount": reviews_count,
        "pendingVerificationsCount": pending_verifications_count,
        "verifiedCaregiversCount": verified_caregivers_count,
        "unverifiedCaregiversCount": unverified_caregivers_count,
    }
