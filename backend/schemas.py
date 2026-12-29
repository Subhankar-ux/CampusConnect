from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    age: int

class ProfileCreate(BaseModel):
    user_id: int
    gender: str
    bio: str | None = None
    department: str | None = None
    course: str | None = None
    year: str | None = None
    relationship_goal: str | None = None
    profile_photo: str | None = None
class UserLogin(BaseModel):
    email: EmailStr
    password: str