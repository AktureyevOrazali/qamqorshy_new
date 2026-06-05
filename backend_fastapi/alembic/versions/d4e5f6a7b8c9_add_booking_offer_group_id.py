"""add booking offer group id

Revision ID: d4e5f6a7b8c9
Revises: d31b9af4c2e7
Create Date: 2026-06-01 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa


revision = "d4e5f6a7b8c9"
down_revision = "d31b9af4c2e7"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("bookings", sa.Column("offerGroupId", sa.String(length=36), nullable=True))
    op.create_index(op.f("ix_bookings_offerGroupId"), "bookings", ["offerGroupId"], unique=False)
    op.execute('UPDATE bookings SET "offerGroupId" = id WHERE "offerGroupId" IS NULL')


def downgrade() -> None:
    op.drop_index(op.f("ix_bookings_offerGroupId"), table_name="bookings")
    op.drop_column("bookings", "offerGroupId")
