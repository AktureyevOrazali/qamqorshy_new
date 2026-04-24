from datetime import timedelta

from core.security import get_password_hash
from db.models import (
    Base,
    Booking,
    BookingStatus,
    CareRecipient,
    CaregiverProfile,
    ClientProfile,
    IgnoredBooking,
    Message,
    QualityUpdate,
    Review,
    ServiceType,
    User,
    UserRole,
    VerificationDocument,
    VerificationDocumentStatus,
    VerificationDocumentType,
    VerificationStatus,
    derive_caregiver_verification_status,
    get_now,
)
from db.session import SessionLocal, engine
from seed_data import build_seed_dataset

DEFAULT_PASSWORD = "Password123!"


def get_or_create_user(db, *, email: str, full_name: str, phone: str, role: UserRole) -> User:
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        user = User(
            email=email,
            passwordHash=get_password_hash(DEFAULT_PASSWORD),
            fullName=full_name,
            phone=phone,
            role=role,
        )
        db.add(user)
    else:
        user.fullName = full_name
        user.phone = phone
        user.role = role
        if not user.passwordHash:
            user.passwordHash = get_password_hash(DEFAULT_PASSWORD)
    db.flush()
    return user


def ensure_client_profile(db, user: User, *, address: str, about: str) -> ClientProfile:
    profile = db.query(ClientProfile).filter(ClientProfile.userId == user.id).first()
    if profile is None:
        profile = ClientProfile(userId=user.id, address=address, about=about)
        db.add(profile)
    else:
        profile.address = address
        profile.about = about
    db.flush()
    return profile


def ensure_caregiver_profile(
    db,
    user: User,
    *,
    bio: str,
    experience_years: int,
    hourly_rate: int,
    categories: str,
    verification_status: VerificationStatus,
    id_card_url: str | None,
    diploma_url: str | None,
) -> CaregiverProfile:
    profile = db.query(CaregiverProfile).filter(CaregiverProfile.userId == user.id).first()
    verified_at = get_now() if verification_status == VerificationStatus.VERIFIED else None
    if profile is None:
        profile = CaregiverProfile(
            userId=user.id,
            bio=bio,
            experienceYears=experience_years,
            hourlyRate=hourly_rate,
            categories=categories,
            verificationStatus=verification_status,
            idCardUrl=id_card_url,
            diplomaUrl=diploma_url,
            verifiedAt=verified_at,
        )
        db.add(profile)
    else:
        profile.bio = bio
        profile.experienceYears = experience_years
        profile.hourlyRate = hourly_rate
        profile.categories = categories
        profile.verificationStatus = verification_status
        profile.idCardUrl = id_card_url
        profile.diplomaUrl = diploma_url
        profile.verifiedAt = verified_at
    db.flush()
    return profile


def ensure_care_recipient(
    db,
    client_profile: ClientProfile,
    *,
    name: str,
    service_type: ServiceType,
    age: int | None,
    allergies: str | None,
    medications: str | None,
    emergency_contact: str | None,
    notes: str | None,
) -> CareRecipient:
    recipient = (
        db.query(CareRecipient)
        .filter(
            CareRecipient.clientProfileId == client_profile.id,
            CareRecipient.name == name,
            CareRecipient.serviceType == service_type,
        )
        .first()
    )
    if recipient is None:
        recipient = CareRecipient(
            clientProfileId=client_profile.id,
            name=name,
            serviceType=service_type,
            age=age,
            allergies=allergies,
            medications=medications,
            emergencyContact=emergency_contact,
            notes=notes,
        )
        db.add(recipient)
    else:
        recipient.age = age
        recipient.allergies = allergies
        recipient.medications = medications
        recipient.emergencyContact = emergency_contact
        recipient.notes = notes
    db.flush()
    return recipient


def get_or_create_booking(
    db,
    *,
    client: User,
    caregiver: User | None,
    service_type: ServiceType,
    status: BookingStatus,
    duration: int,
    price: int,
    tasks: list[str],
    address: str | None,
    notes: str,
    checklist: list[str],
    scheduled_at,
    last_price_proposed_by: UserRole | None,
    price_proposed_at,
) -> Booking:
    booking = (
        db.query(Booking)
        .filter(
            Booking.clientId == client.id,
            Booking.serviceType == service_type,
            Booking.scheduledAt == scheduled_at,
        )
        .first()
    )
    caregiver_id = caregiver.id if caregiver else None
    if booking is None:
        booking = Booking(
            clientId=client.id,
            caregiverId=caregiver_id,
            serviceType=service_type,
            status=status,
            duration=duration,
            price=price,
            tasks=tasks,
            address=address,
            notes=notes,
            checklist=checklist,
            scheduledAt=scheduled_at,
            lastPriceProposedBy=last_price_proposed_by,
            priceProposedAt=price_proposed_at,
        )
        db.add(booking)
    else:
        booking.caregiverId = caregiver_id
        booking.status = status
        booking.duration = duration
        booking.price = price
        booking.tasks = tasks
        booking.address = address
        booking.notes = notes
        booking.checklist = checklist
        booking.lastPriceProposedBy = last_price_proposed_by
        booking.priceProposedAt = price_proposed_at
    db.flush()
    return booking


def ensure_message(
    db,
    *,
    sender: User,
    receiver: User,
    booking: Booking,
    body: str,
) -> Message:
    message = (
        db.query(Message)
        .filter(
            Message.bookingId == booking.id,
            Message.senderId == sender.id,
            Message.receiverId == receiver.id,
            Message.body == body,
        )
        .first()
    )
    if message is None:
        message = Message(
            senderId=sender.id,
            receiverId=receiver.id,
            bookingId=booking.id,
            body=body,
        )
        db.add(message)
        db.flush()
    return message


def ensure_quality_update(
    db,
    *,
    booking: Booking,
    caregiver: User,
    text: str,
    checklist: list[str],
) -> QualityUpdate:
    update = (
        db.query(QualityUpdate)
        .filter(
            QualityUpdate.bookingId == booking.id,
            QualityUpdate.caregiverId == caregiver.id,
            QualityUpdate.text == text,
        )
        .first()
    )
    if update is None:
        update = QualityUpdate(
            bookingId=booking.id,
            caregiverId=caregiver.id,
            text=text,
            checklist=checklist,
        )
        db.add(update)
    else:
        update.checklist = checklist
    db.flush()
    return update


def ensure_review(
    db,
    *,
    booking: Booking,
    author: User,
    caregiver: User,
    rating: int,
    text: str,
) -> Review:
    review = (
        db.query(Review)
        .filter(
            Review.bookingId == booking.id,
            Review.authorId == author.id,
            Review.caregiverId == caregiver.id,
            Review.text == text,
        )
        .first()
    )
    if review is None:
        review = Review(
            bookingId=booking.id,
            authorId=author.id,
            caregiverId=caregiver.id,
            rating=rating,
            text=text,
        )
        db.add(review)
    else:
        review.rating = rating
    db.flush()
    return review


def ensure_ignored_booking(db, *, booking: Booking, caregiver: User) -> IgnoredBooking:
    ignored = (
        db.query(IgnoredBooking)
        .filter(
            IgnoredBooking.bookingId == booking.id,
            IgnoredBooking.caregiverId == caregiver.id,
        )
        .first()
    )
    if ignored is None:
        ignored = IgnoredBooking(bookingId=booking.id, caregiverId=caregiver.id)
        db.add(ignored)
        db.flush()
    return ignored


def ensure_verification_document(
    db,
    *,
    caregiver_profile: CaregiverProfile,
    document_type: VerificationDocumentType,
    file_url: str,
    original_file_name: str,
    mime_type: str,
    status: VerificationDocumentStatus,
    admin_comment: str | None,
    reviewed_by_user_id: str | None,
) -> VerificationDocument:
    document = (
        db.query(VerificationDocument)
        .filter(
            VerificationDocument.caregiverProfileId == caregiver_profile.id,
            VerificationDocument.documentType == document_type,
            VerificationDocument.originalFileName == original_file_name,
        )
        .first()
    )
    reviewed_at = get_now() if status != VerificationDocumentStatus.PENDING else None
    if document is None:
        document = VerificationDocument(
            caregiverProfileId=caregiver_profile.id,
            documentType=document_type,
            fileUrl=file_url,
            originalFileName=original_file_name,
            mimeType=mime_type,
            status=status,
            adminComment=admin_comment,
            reviewedByUserId=reviewed_by_user_id,
            reviewedAt=reviewed_at,
        )
        db.add(document)
    else:
        document.fileUrl = file_url
        document.mimeType = mime_type
        document.status = status
        document.adminComment = admin_comment
        document.reviewedByUserId = reviewed_by_user_id
        document.reviewedAt = reviewed_at
    db.flush()
    return document


def apply_offset(now, offset: dict | None):
    if not offset:
        return None
    return now + timedelta(**offset)


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    dataset = build_seed_dataset()
    db = SessionLocal()
    try:
        users_by_key: dict[str, User] = {}
        client_profiles_by_user_key: dict[str, ClientProfile] = {}
        caregiver_profiles_by_user_key: dict[str, CaregiverProfile] = {}
        bookings_by_key: dict[str, Booking] = {}

        for user_data in dataset["users"]:
            users_by_key[user_data["key"]] = get_or_create_user(
                db,
                email=user_data["email"],
                full_name=user_data["full_name"],
                phone=user_data["phone"],
                role=UserRole(user_data["role"]),
            )

        for profile_data in dataset["client_profiles"]:
            client_profiles_by_user_key[profile_data["user_key"]] = ensure_client_profile(
                db,
                users_by_key[profile_data["user_key"]],
                address=profile_data["address"],
                about=profile_data["about"],
            )

        for profile_data in dataset["caregiver_profiles"]:
            caregiver_profiles_by_user_key[profile_data["user_key"]] = ensure_caregiver_profile(
                db,
                users_by_key[profile_data["user_key"]],
                bio=profile_data["bio"],
                experience_years=profile_data["experience_years"],
                hourly_rate=profile_data["hourly_rate"],
                categories=profile_data["categories"],
                verification_status=VerificationStatus(profile_data["verification_status"]),
                id_card_url=profile_data["id_card_url"],
                diploma_url=profile_data["diploma_url"],
            )

        for recipient_data in dataset["care_recipients"]:
            ensure_care_recipient(
                db,
                client_profiles_by_user_key[recipient_data["client_user_key"]],
                name=recipient_data["name"],
                service_type=ServiceType(recipient_data["service_type"]),
                age=recipient_data["age"],
                allergies=recipient_data["allergies"],
                medications=recipient_data["medications"],
                emergency_contact=recipient_data["emergency_contact"],
                notes=recipient_data["notes"],
            )

        now = get_now()
        for booking_data in dataset["bookings"]:
            bookings_by_key[booking_data["key"]] = get_or_create_booking(
                db,
                client=users_by_key[booking_data["client_user_key"]],
                caregiver=users_by_key[booking_data["caregiver_user_key"]]
                if booking_data["caregiver_user_key"]
                else None,
                service_type=ServiceType(booking_data["service_type"]),
                status=BookingStatus(booking_data["status"]),
                duration=booking_data["duration"],
                price=booking_data["price"],
                tasks=booking_data["tasks"],
                address=booking_data["address"],
                notes=booking_data["notes"],
                checklist=booking_data["checklist"],
                scheduled_at=apply_offset(now, booking_data["scheduled_offset"]),
                last_price_proposed_by=UserRole(booking_data["last_price_proposed_by"])
                if booking_data.get("last_price_proposed_by")
                else None,
                price_proposed_at=apply_offset(now, booking_data.get("price_proposed_offset")),
            )

        for message_data in dataset["messages"]:
            ensure_message(
                db,
                sender=users_by_key[message_data["sender_user_key"]],
                receiver=users_by_key[message_data["receiver_user_key"]],
                booking=bookings_by_key[message_data["booking_key"]],
                body=message_data["body"],
            )

        for update_data in dataset["quality_updates"]:
            ensure_quality_update(
                db,
                booking=bookings_by_key[update_data["booking_key"]],
                caregiver=users_by_key[update_data["caregiver_user_key"]],
                text=update_data["text"],
                checklist=update_data["checklist"],
            )

        for review_data in dataset["reviews"]:
            ensure_review(
                db,
                booking=bookings_by_key[review_data["booking_key"]],
                author=users_by_key[review_data["author_user_key"]],
                caregiver=users_by_key[review_data["caregiver_user_key"]],
                rating=review_data["rating"],
                text=review_data["text"],
            )

        for ignored_data in dataset["ignored_bookings"]:
            ensure_ignored_booking(
                db,
                booking=bookings_by_key[ignored_data["booking_key"]],
                caregiver=users_by_key[ignored_data["caregiver_user_key"]],
            )

        admin_user = users_by_key["admin"]
        for document_data in dataset["verification_documents"]:
            ensure_verification_document(
                db,
                caregiver_profile=caregiver_profiles_by_user_key[document_data["caregiver_user_key"]],
                document_type=VerificationDocumentType(document_data["document_type"]),
                file_url=document_data["file_url"],
                original_file_name=document_data["original_file_name"],
                mime_type=document_data["mime_type"],
                status=VerificationDocumentStatus(document_data["status"]),
                admin_comment=document_data["admin_comment"],
                reviewed_by_user_id=admin_user.id if document_data["status"] != "PENDING" else None,
            )

        for caregiver_profile in caregiver_profiles_by_user_key.values():
            documents = (
                db.query(VerificationDocument)
                .filter(VerificationDocument.caregiverProfileId == caregiver_profile.id)
                .all()
            )
            caregiver_profile.verificationStatus = derive_caregiver_verification_status(documents)
            caregiver_profile.verifiedAt = (
                get_now() if caregiver_profile.verificationStatus == VerificationStatus.VERIFIED else None
            )

        db.commit()
        print("Seed completed successfully.")
        print("Demo credentials:")
        print("  admin@qamqorshy.kz / Password123!")
        print("  aida.client@qamqorshy.kz / Password123!")
        print("  marat.client@qamqorshy.kz / Password123!")
        print("  saltanat.caregiver@qamqorshy.kz / Password123!")
        print("  gulmira.caregiver@qamqorshy.kz / Password123!")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
