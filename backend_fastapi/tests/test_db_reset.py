import unittest
import sys
from pathlib import Path

from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, inspect, text

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from db_reset import wipe_and_recreate_schema


class DatabaseResetTests(unittest.TestCase):
    def test_wipe_and_recreate_schema_clears_data_but_preserves_tables(self):
        engine = create_engine("sqlite:///:memory:")
        metadata = MetaData()
        users = Table(
            "users",
            metadata,
            Column("id", Integer, primary_key=True),
            Column("name", String, nullable=False),
        )
        metadata.create_all(bind=engine)

        with engine.begin() as connection:
            connection.execute(users.insert().values(id=1, name="Aida"))

        wipe_and_recreate_schema(engine, metadata)

        inspector = inspect(engine)
        self.assertIn("users", inspector.get_table_names())

        with engine.connect() as connection:
            row_count = connection.execute(text("SELECT COUNT(*) FROM users")).scalar_one()

        self.assertEqual(row_count, 0)


if __name__ == "__main__":
    unittest.main()
