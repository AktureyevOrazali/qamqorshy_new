import sys
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from api.routes.bookings import (
    AcceptBookingRequest,
    ClientDecisionRequest,
    accept_booking,
    client_booking_decision,
    deny_booking,
    get_available_bookings,
)
from db.models import Base, Booking, BookingStatus, ServiceType, User, UserRole


class BookingOfferFlowTests(unittest.TestCase):
    def setUp(self):
        engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(bind=engine)
        session_factory = sessionmaker(bind=engine)
        self.db = session_factory()

        self.client = User(
            id="client-1",
            email="client@example.com",
            passwordHash="hash",
            fullName="Client",
            role=UserRole.CLIENT,
        )
        self.caregiver = User(
            id="caregiver-1",
            email="caregiver@example.com",
            passwordHash="hash",
            fullName="Caregiver One",
            role=UserRole.CAREGIVER,
        )
        self.other_caregiver = User(
            id="caregiver-2",
            email="other@example.com",
            passwordHash="hash",
            fullName="Caregiver Two",
            role=UserRole.CAREGIVER,
        )
        self.db.add_all([self.client, self.caregiver, self.other_caregiver])
        self.db.commit()

    def tearDown(self):
        self.db.close()

    def _booking(self, **overrides):
        data = {
            "clientId": self.client.id,
            "serviceType": ServiceType.ELDER,
            "scheduledAt": datetime.now(timezone.utc) + timedelta(days=1),
            "duration": 1,
            "price": 8000,
            "status": BookingStatus.PENDING,
        }
        data.update(overrides)
        booking = Booking(**data)
        self.db.add(booking)
        self.db.commit()
        self.db.refresh(booking)
        return booking

    def test_direct_offer_is_visible_only_to_target_caregiver(self):
        direct_offer = self._booking(caregiverId=self.caregiver.id, lastPriceProposedBy=UserRole.CLIENT)

        target_jobs = get_available_bookings(
            db=self.db,
            current_user=self.caregiver,
            service_type=None,
            serviceType=None,
        )
        other_jobs = get_available_bookings(
            db=self.db,
            current_user=self.other_caregiver,
            service_type=None,
            serviceType=None,
        )

        self.assertEqual([job.id for job in target_jobs], [direct_offer.id])
        self.assertEqual(other_jobs, [])

    def test_caregiver_accepting_direct_offer_waits_for_client_confirmation(self):
        direct_offer = self._booking(caregiverId=self.caregiver.id, lastPriceProposedBy=UserRole.CLIENT)

        updated = accept_booking(
            id=direct_offer.id,
            payload=AcceptBookingRequest(),
            db=self.db,
            current_user=self.caregiver,
        )

        self.assertEqual(updated.status, BookingStatus.PENDING)
        self.assertEqual(updated.caregiverId, self.caregiver.id)
        self.assertEqual(updated.lastPriceProposedBy, UserRole.CAREGIVER)

    def test_declined_direct_offer_can_be_published_to_all_caregivers(self):
        direct_offer = self._booking(caregiverId=self.caregiver.id, lastPriceProposedBy=UserRole.CLIENT)

        deny_booking(id=direct_offer.id, db=self.db, current_user=self.caregiver)
        declined = self.db.query(Booking).filter(Booking.id == direct_offer.id).one()
        self.assertEqual(declined.status, BookingStatus.CANCELED)

        published = client_booking_decision(
            id=direct_offer.id,
            payload=ClientDecisionRequest(action="publish"),
            db=self.db,
            current_user=self.client,
        )

        self.assertEqual(published.status, BookingStatus.PENDING)
        self.assertIsNone(published.caregiverId)
        self.assertEqual(published.lastPriceProposedBy, UserRole.CLIENT)

    def test_open_offer_acceptance_creates_candidate_and_client_choice_cancels_the_group(self):
        open_offer = self._booking(caregiverId=None, lastPriceProposedBy=UserRole.CLIENT)

        candidate = accept_booking(
            id=open_offer.id,
            payload=AcceptBookingRequest(),
            db=self.db,
            current_user=self.caregiver,
        )

        original = self.db.query(Booking).filter(Booking.id == open_offer.id).one()
        self.assertNotEqual(candidate.id, original.id)
        self.assertIsNone(original.caregiverId)
        self.assertEqual(original.status, BookingStatus.PENDING)
        self.assertEqual(candidate.caregiverId, self.caregiver.id)
        self.assertEqual(candidate.status, BookingStatus.PENDING)
        self.assertEqual(candidate.lastPriceProposedBy, UserRole.CAREGIVER)

        accepted = client_booking_decision(
            id=candidate.id,
            payload=ClientDecisionRequest(action="accept"),
            db=self.db,
            current_user=self.client,
        )
        original_after_choice = self.db.query(Booking).filter(Booking.id == open_offer.id).one()

        self.assertEqual(accepted.status, BookingStatus.ACCEPTED)
        self.assertEqual(original_after_choice.status, BookingStatus.CANCELED)


if __name__ == "__main__":
    unittest.main()
