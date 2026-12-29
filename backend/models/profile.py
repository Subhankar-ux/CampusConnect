from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func

from database import Base


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    gender = Column(String(30), nullable=False)

    bio = Column(Text, nullable=True)

    department = Column(String(100), nullable=True)

    course = Column(String(100), nullable=True)

    year = Column(String(20), nullable=True)

    relationship_goal = Column(String(50), nullable=True)
    interests = Column(JSON, nullable=False, default=list)

    profile_photo = Column(String(500), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )