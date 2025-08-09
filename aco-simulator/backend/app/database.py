"""
Database configuration and session management for ACO Simulator.

This module provides SQLAlchemy database configuration, session management,
and base model definitions for the ACO simulation platform.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
import os
from typing import Generator

# Database configuration
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://aco_user:aco_password@localhost:5432/aco_simulator"
)

# For development/testing, fallback to SQLite if PostgreSQL not available
if os.getenv("ENVIRONMENT") == "development" and not os.getenv("DATABASE_URL"):
    DATABASE_URL = "sqlite:///./aco_simulator.db"

# Create engine with connection pooling
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
    echo=os.getenv("SQLALCHEMY_ECHO", "false").lower() == "true"
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create base class for models
Base = declarative_base()

def get_db() -> Generator:
    """
    Database dependency for FastAPI endpoints.
    
    Yields:
        Database session for request lifecycle
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Initialize database tables."""
    Base.metadata.create_all(bind=engine)

def drop_db():
    """Drop all database tables (use with caution)."""
    Base.metadata.drop_all(bind=engine)