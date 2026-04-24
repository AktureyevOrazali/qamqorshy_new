import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from seed_data import build_seed_dataset


class SeedDatasetTests(unittest.TestCase):
    def test_build_seed_dataset_contains_realistic_marketplace_mix(self):
        dataset = build_seed_dataset()

        self.assertEqual(len(dataset["users"]), 12)
        self.assertEqual(len(dataset["care_recipients"]), 6)
        self.assertEqual(len(dataset["bookings"]), 10)
        self.assertEqual(len(dataset["messages"]), 10)
        self.assertEqual(len(dataset["quality_updates"]), 4)
        self.assertEqual(len(dataset["reviews"]), 4)
        self.assertEqual(len(dataset["ignored_bookings"]), 2)
        self.assertEqual(len(dataset["verification_documents"]), 10)

        booking_statuses = {booking["status"] for booking in dataset["bookings"]}
        self.assertEqual(booking_statuses, {"COMPLETED", "ACCEPTED", "PENDING", "CANCELED"})

        caregiver_statuses = {
            caregiver["verification_status"] for caregiver in dataset["caregiver_profiles"]
        }
        self.assertEqual(caregiver_statuses, {"VERIFIED", "PENDING", "UNVERIFIED"})

        service_types = {recipient["service_type"] for recipient in dataset["care_recipients"]}
        self.assertEqual(service_types, {"CHILD", "ELDER", "PET"})

    def test_build_seed_dataset_links_reviews_updates_and_messages_to_known_bookings(self):
        dataset = build_seed_dataset()
        booking_keys = {booking["key"] for booking in dataset["bookings"]}

        for review in dataset["reviews"]:
            self.assertIn(review["booking_key"], booking_keys)

        for update in dataset["quality_updates"]:
            self.assertIn(update["booking_key"], booking_keys)

        for message in dataset["messages"]:
            self.assertIn(message["booking_key"], booking_keys)


if __name__ == "__main__":
    unittest.main()
