"""Add cancelled status to sms_queue

Revision ID: add_cancelled_status_001
Revises: sms_queue_enhancement_001
Create Date: 2025-10-21 20:15:00.000000

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = 'add_cancelled_status_001'
down_revision = 'sms_queue_enhancement_001'
branch_labels = None
depends_on = None

def upgrade():
    """Add 'cancelled' status to sms_queue status constraint."""
    
    # Drop the old constraint
    op.execute("ALTER TABLE sms_queue DROP CONSTRAINT IF EXISTS sms_queue_status_check")
    
    # Add the new constraint with 'cancelled' included
    op.execute("""
        ALTER TABLE sms_queue ADD CONSTRAINT sms_queue_status_check 
        CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'cancelled'))
    """)

def downgrade():
    """Remove 'cancelled' status from sms_queue status constraint."""
    
    # Drop the constraint with 'cancelled'
    op.execute("ALTER TABLE sms_queue DROP CONSTRAINT IF EXISTS sms_queue_status_check")
    
    # Restore the old constraint without 'cancelled'
    op.execute("""
        ALTER TABLE sms_queue ADD CONSTRAINT sms_queue_status_check 
        CHECK (status IN ('pending', 'processing', 'sent', 'failed'))
    """)
