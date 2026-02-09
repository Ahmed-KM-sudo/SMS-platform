"""Add scheduling fields to campaigns

Revision ID: add_campaign_scheduling
Revises: 
Create Date: 2026-01-27 23:10:00

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'add_campaign_scheduling'
down_revision = 'pwd_reset_001'
branch_labels = None
depends_on = None


def upgrade():
    # Add scheduling fields to campagnes table
    op.add_column('campagnes', sa.Column('scheduled_send_time', sa.TIMESTAMP(), nullable=True))
    op.add_column('campagnes', sa.Column('timezone', sa.String(length=50), server_default='UTC', nullable=True))
    op.add_column('campagnes', sa.Column('is_recurring', sa.Boolean(), server_default='false', nullable=True))
    op.add_column('campagnes', sa.Column('recurrence_pattern', postgresql.JSON(astext_type=sa.Text()), nullable=True))


def downgrade():
    # Remove scheduling fields from campagnes table
    op.drop_column('campagnes', 'recurrence_pattern')
    op.drop_column('campagnes', 'is_recurring')
    op.drop_column('campagnes', 'timezone')
    op.drop_column('campagnes', 'scheduled_send_time')
