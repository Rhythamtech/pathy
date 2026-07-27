import os
import logging
from datetime import datetime, timezone
from typing import Generator
from sqlmodel import SQLModel, create_engine, Session, Field

# User SQLModel Table
class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    full_name: str | None = None

# SavedRoadmap SQLModel Table for user private roadmap storage
class SavedRoadmap(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    title: str
    topic: str
    target_outcome: str | None = None
    markdown_content: str
    json_data: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Database Connection Setup
DATABASE_URL = os.getenv("DATABASE_URL", "")

# Fallback to local SQLite if Postgres URL is missing or fails
if not DATABASE_URL or DATABASE_URL.startswith("postgresql://user:password"):
    DATABASE_URL = "sqlite:///./users.db"

engine = create_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
)

def init_db() -> None:
    """Initialize database tables."""
    try:
        SQLModel.metadata.create_all(engine)
        logging.info("Database initialized successfully with URL: %s", DATABASE_URL.split("@")[-1])
    except Exception as e:
        logging.error("Failed to initialize database: %s. Falling back to local SQLite.", e)
        fallback_engine = create_engine("sqlite:///./users.db", connect_args={"check_same_thread": False})
        SQLModel.metadata.create_all(fallback_engine)

def get_session() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
