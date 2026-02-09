"""Add email to agents and password reset tokens table

Revision ID: pwd_reset_001
Revises: sms_queue_enhancement_001_add_enhanced_sms_queue
Create Date: 2026-01-26

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic
revision: str = 'pwd_reset_001'
down_revision: Union[str, None] = 'add_cancelled_status_001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add email column to agents table and create password_reset_tokens table."""
    
    # Add email column to agents table
    op.add_column('agents', sa.Column('email', sa.String(255), nullable=True))
    op.create_unique_constraint('uq_agents_email', 'agents', ['email'])
    
    # Create password_reset_tokens table
    op.create_table(
        'password_reset_tokens',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('agent_id', sa.Integer(), sa.ForeignKey('agents.id_agent'), nullable=False),
        sa.Column('token', sa.String(255), nullable=False, unique=True),
        sa.Column('expires_at', sa.TIMESTAMP(), nullable=False),
        sa.Column('used', sa.Boolean(), default=False),
        sa.Column('created_at', sa.TIMESTAMP(), server_default=sa.func.now()),
    )
    
    # Create index on token for fast lookups
    op.create_index('ix_password_reset_tokens_token', 'password_reset_tokens', ['token'])


def downgrade() -> None:
    """Remove password_reset_tokens table and email column from agents."""
    
    # Drop index
    op.drop_index('ix_password_reset_tokens_token', table_name='password_reset_tokens')
    
    # Drop password_reset_tokens table
    op.drop_table('password_reset_tokens')
    
    # Remove email column from agents
    op.drop_constraint('uq_agents_email', 'agents', type_='unique')
    op.drop_column('agents', 'email')
