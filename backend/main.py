import os
import shutil
import json
from database import engine, Base, get_db
from models.user import User
from models.profile import Profile
from models.connection import Connection
from models.message import Message
from models.interaction_history import InteractionHistory
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, Path
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text, func, case
from sqlalchemy.orm import Session
from schemas import UserCreate, ProfileCreate, UserLogin
from security import hash_password, verify_password
from pydantic import BaseModel
from ai_assistant import router as assistant_router
from matching_engine import (
    calculate_match_score,
    calculate_personalization_boost,
    calculate_interaction_boost,
    MIN_ACCEPTED_CONNECTIONS_FOR_PERSONALIZATION,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CampusConnect API")
app.include_router(assistant_router)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

allowed_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.get("/")
def root():
    return {"message": "CampusConnect API is running!"}


@app.get("/api/health")
def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {"status": "ok", "database": "connected"}

    except Exception as error:
        return {
            "status": "error",
            "database": "connection failed",
            "details": str(error),
        }


@app.post("/api/register")
def register_user(user_data: UserCreate, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(User.email == user_data.email).first()

    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        age=user_data.age,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"message": "User registered successfully", "user_id": new_user.id}


@app.post("/api/profiles")
def create_profile(
    user_id: int = Form(...),
    gender: str = Form(...),
    bio: str | None = Form(None),
    department: str | None = Form(None),
    course: str | None = Form(None),
    year: str | None = Form(None),
    relationship_goal: str | None = Form(None),
    interests: str = Form("[]"),
    profile_photo: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    existing_profile = db.query(Profile).filter(Profile.user_id == user_id).first()

    if existing_profile:
        raise HTTPException(status_code=400, detail="Profile already exists")

    try:
        selected_interests = json.loads(interests)
    except (json.JSONDecodeError, TypeError):
        raise HTTPException(status_code=400, detail="Invalid interests format.")

    if not isinstance(selected_interests, list):
        raise HTTPException(status_code=400, detail="Interests must be a list.")

    allowed_interests = {
        "Music",
        "Movies",
        "Coding & Technology",
        "Reading",
        "Travelling",
        "Sports",
        "Art",
        "Photography",
        "Gaming",
        "Cafés & Exploring",
    }

    if not all(
        isinstance(item, str) and item in allowed_interests
        for item in selected_interests
    ):
        raise HTTPException(
            status_code=400, detail="One or more interests are invalid."
        )

    # Remove duplicate interests
    selected_interests = list(dict.fromkeys(selected_interests))

    photo_filename = None

    if profile_photo:
        photo_filename = profile_photo.filename

        file_path = os.path.join(UPLOAD_DIR, photo_filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(profile_photo.file, buffer)

    new_profile = Profile(
        user_id=user_id,
        gender=gender,
        bio=bio,
        department=department,
        course=course,
        year=year,
        relationship_goal=relationship_goal,
        interests=selected_interests,
        profile_photo=photo_filename,
    )

    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    return {
        "message": "Profile created successfully",
        "profile_id": new_profile.id,
        "profile_photo": photo_filename,
    }


@app.post("/api/login")
def login_user(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email).first()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(login_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    profile = db.query(Profile).filter(Profile.user_id == user.id).first()

    return {
        "message": "Login successful",
        "user_id": user.id,
        "name": user.name,
        "email": user.email,
        "has_profile": profile is not None,
    }


@app.get("/api/profiles/{user_id}")
def get_profile(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    profile = db.query(Profile).filter(Profile.user_id == user_id).first()

    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    return {
        "user_id": user.id,
        "name": user.name,
        "age": user.age,
        "gender": profile.gender,
        "bio": profile.bio,
        "department": profile.department,
        "course": profile.course,
        "year": profile.year,
        "relationship_goal": profile.relationship_goal,
        "profile_photo": profile.profile_photo,
        "interests": profile.interests or [],
    }


@app.put("/api/profiles/{user_id}")
def update_profile(
    user_id: int = Path(..., gt=0),
    gender: str = Form(...),
    bio: str | None = Form(None),
    department: str | None = Form(None),
    course: str | None = Form(None),
    year: str | None = Form(None),
    relationship_goal: str | None = Form(None),
    interests: str = Form("[]"),
    profile_photo: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    # Find the user
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Find the existing profile
    profile = db.query(Profile).filter(Profile.user_id == user_id).first()

    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")

    # Parse interests
    try:
        selected_interests = json.loads(interests)

        # Handle Swagger sending interests as comma-separated text
        if isinstance(selected_interests, str):
            selected_interests = [
                item.strip() for item in selected_interests.split(",") if item.strip()
            ]

    except (json.JSONDecodeError, TypeError):
        selected_interests = [
            item.strip() for item in interests.split(",") if item.strip()
        ]

    if not isinstance(selected_interests, list):
        raise HTTPException(status_code=400, detail="Interests must be a list.")

    # Validate interests against the existing allowed options
    allowed_interests = {
        "Music",
        "Movies",
        "Coding & Technology",
        "Reading",
        "Travelling",
        "Sports",
        "Art",
        "Photography",
        "Gaming",
        "Cafés & Exploring",
    }

    if not all(
        isinstance(item, str) and item in allowed_interests
        for item in selected_interests
    ):
        raise HTTPException(
            status_code=400, detail="One or more interests are invalid."
        )

    # Remove duplicate interests
    selected_interests = list(dict.fromkeys(selected_interests))

    # Update the photo only if a new photo is provided
    if profile_photo and profile_photo.filename:
        extension = os.path.splitext(profile_photo.filename)[1].lower()

        allowed_extensions = {".jpg", ".jpeg", ".png", ".webp"}

        if extension not in allowed_extensions:
            raise HTTPException(
                status_code=400, detail="Profile photo must be JPG, JPEG, PNG, or WEBP."
            )

        # Generate a unique filename to avoid overwriting another user's photo
        import uuid

        photo_filename = f"{uuid.uuid4().hex}{extension}"
        file_path = os.path.join(UPLOAD_DIR, photo_filename)

        try:
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(profile_photo.file, buffer)
        except Exception:
            if os.path.exists(file_path):
                os.remove(file_path)

            raise HTTPException(
                status_code=500, detail="Could not save the profile photo."
            )

        old_photo = profile.profile_photo
        profile.profile_photo = photo_filename

        # Remove the old photo only if it is inside our uploads directory
        if old_photo:
            old_photo_path = os.path.join(UPLOAD_DIR, os.path.basename(old_photo))

            if os.path.isfile(old_photo_path):
                try:
                    os.remove(old_photo_path)
                except OSError:
                    pass

    # Update profile fields
    profile.gender = gender.strip()
    profile.bio = bio.strip() if bio else None
    profile.department = department.strip() if department else None
    profile.course = course.strip() if course else None
    profile.year = year.strip() if year else None
    profile.relationship_goal = relationship_goal.strip() if relationship_goal else None
    profile.interests = selected_interests

    db.commit()
    db.refresh(profile)

    return {
        "message": "Profile updated successfully.",
        "profile_id": profile.id,
        "profile_photo": profile.profile_photo,
        "interests": profile.interests or [],
    }


@app.get("/api/discover/{user_id}")
def discover_profiles(user_id: int, db: Session = Depends(get_db)):

    # Check whether the current user exists.
    current_user = db.query(User).filter(User.id == user_id).first()

    if not current_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get the current user's profile.
    current_profile = db.query(Profile).filter(Profile.user_id == user_id).first()

    if not current_profile:
        raise HTTPException(status_code=404, detail="Your profile was not found")

    # Find profiles the current user has already interacted with.
    interacted_subquery = (
        db.query(Connection.receiver_id)
        .filter(Connection.sender_id == user_id)
        .subquery()
    )

    # Fetch other profiles, excluding previously interacted users.
    profiles = (
        db.query(Profile, User)
        .join(User, Profile.user_id == User.id)
        .filter(Profile.user_id != user_id, ~Profile.user_id.in_(interacted_subquery))
        .all()
    )

    # Find profiles associated with accepted outgoing connections.
    accepted_connections = (
        db.query(Profile)
        .join(Connection, Connection.receiver_id == Profile.user_id)
        .filter(Connection.sender_id == user_id, Connection.status == "accepted")
        .all()
    )

    # Enable the experimental personalisation only when the user
    # has at least two accepted connections.
    personalization_enabled = (
        len(accepted_connections) >= MIN_ACCEPTED_CONNECTIONS_FOR_PERSONALIZATION
    )
    # Find candidates the current user previously chose to connect with.
    # Find unique candidate IDs the current user previously chose to connect with.
    previously_connected_ids = (
        db.query(InteractionHistory.candidate_id)
        .filter(
            InteractionHistory.user_id == user_id,
            InteractionHistory.action == "connect",
        )
        .distinct()
        .all()
    )

    previously_connected_ids = [row[0] for row in previously_connected_ids]
    # Exclude accepted connections because they are
    # already considered by the personalization boost.
    accepted_profile_ids = {profile.user_id for profile in accepted_connections}

    previously_connected_ids = [
        candidate_id
        for candidate_id in previously_connected_ids
        if candidate_id not in accepted_profile_ids
    ]

    # Load the corresponding profiles without using DISTINCT on JSON columns.
    previously_connected_profiles = (
        db.query(Profile).filter(Profile.user_id.in_(previously_connected_ids)).all()
        if previously_connected_ids
        else []
    )
    results = []

    for candidate_profile, candidate_user in profiles:

        # Calculate the original compatibility score.
        match_data = calculate_match_score(current_profile, candidate_profile)

        # Keep the original compatibility score unchanged.
        compatibility_score = match_data["score"]

        # Calculate the experimental personalisation adjustment.
        if personalization_enabled and compatibility_score is not None:
            personalization_boost = calculate_personalization_boost(
                current_profile,
                candidate_profile,
                accepted_connections,
            )
        else:
            personalization_boost = 0.0

        # Calculate the interaction-based ranking adjustment.
        interaction_boost = calculate_interaction_boost(
            candidate_profile,
            previously_connected_profiles,
        )

        # Combine the original compatibility score and ranking adjustments.
        ranking_score = (
            compatibility_score + personalization_boost + interaction_boost
            if compatibility_score is not None
            else None
        )

        results.append(
            {
                "user_id": candidate_user.id,
                "name": candidate_user.name,
                "age": candidate_user.age,
                "gender": candidate_profile.gender,
                "bio": candidate_profile.bio,
                "department": candidate_profile.department,
                "course": candidate_profile.course,
                "year": candidate_profile.year,
                "relationship_goal": candidate_profile.relationship_goal,
                "profile_photo": candidate_profile.profile_photo,
                # Original compatibility information.
                "match_score": compatibility_score,
                "common_interests": match_data["common_interests"],
                "match_reasons": match_data["match_reasons"],
                "match_confidence": match_data["match_confidence"],
                "score_breakdown": match_data["score_breakdown"],
                # Experimental ranking information.
                "personalization_boost": personalization_boost,
                "interaction_boost": interaction_boost,
                "ranking_score": (
                    round(ranking_score, 2) if ranking_score is not None else None
                ),
                "personalization_enabled": personalization_enabled,
            }
        )

    # Sort by the adjusted ranking score while keeping profiles
    # with no compatibility score at the bottom.
    results.sort(
        key=lambda candidate: (
            candidate["ranking_score"] is not None,
            candidate["ranking_score"] or 0,
        ),
        reverse=True,
    )

    return results


# connection requests
class ConnectionRequest(BaseModel):
    sender_id: int
    receiver_id: int
    action: str


# message creates
class MessageCreate(BaseModel):
    sender_id: int
    receiver_id: int
    content: str


# api end-point for seeing all connections
# API endpoint for Connect/Pass actions and interaction history
@app.post("/api/connections")
def create_connection(request: ConnectionRequest, db: Session = Depends(get_db)):
    sender_id = request.sender_id
    receiver_id = request.receiver_id
    action = request.action

    if action not in ["connect", "pass"]:
        raise HTTPException(status_code=400, detail="Action must be connect or pass.")

    if sender_id == receiver_id:
        raise HTTPException(status_code=400, detail="You cannot connect with yourself.")

    sender = db.query(User).filter(User.id == sender_id).first()
    receiver = db.query(User).filter(User.id == receiver_id).first()

    if not sender or not receiver:
        raise HTTPException(status_code=404, detail="User not found.")

    try:
        # Find an existing request from the current user.
        existing_request = (
            db.query(Connection)
            .filter(
                Connection.sender_id == sender_id, Connection.receiver_id == receiver_id
            )
            .first()
        )

        # Find a request in the opposite direction.
        reverse_request = (
            db.query(Connection)
            .filter(
                Connection.sender_id == receiver_id, Connection.receiver_id == sender_id
            )
            .first()
        )

        # Handle Pass.
        if action == "pass":
            if existing_request:
                existing_request.status = "passed"
            else:
                existing_request = Connection(
                    sender_id=sender_id, receiver_id=receiver_id, status="passed"
                )
                db.add(existing_request)

            # Record this action without deleting previous history.
            db.add(
                InteractionHistory(
                    user_id=sender_id, candidate_id=receiver_id, action="pass"
                )
            )

            db.commit()

            return {"message": "Profile passed.", "status": "passed"}

        # Handle Connect.
        if existing_request and existing_request.status == "accepted":
            # This is an idempotent response, not a new action.
            return {"message": "You are already connected!", "status": "accepted"}

        # Connecting back to a pending request creates a mutual match.
        if reverse_request and reverse_request.status == "pending":
            reverse_request.status = "accepted"

            if existing_request:
                existing_request.status = "accepted"
            else:
                existing_request = Connection(
                    sender_id=sender_id, receiver_id=receiver_id, status="accepted"
                )
                db.add(existing_request)

            db.add(
                InteractionHistory(
                    user_id=sender_id, candidate_id=receiver_id, action="connect"
                )
            )

            db.commit()

            return {
                "message": "It's a match! You both connected with each other. 💜",
                "status": "accepted",
            }

        # Otherwise, create or reopen a normal connection request.
        if existing_request:
            existing_request.status = "pending"
        else:
            existing_request = Connection(
                sender_id=sender_id, receiver_id=receiver_id, status="pending"
            )
            db.add(existing_request)

        db.add(
            InteractionHistory(
                user_id=sender_id, candidate_id=receiver_id, action="connect"
            )
        )

        db.commit()

        return {"message": "Connection request sent!", "status": "pending"}

    except Exception:
        db.rollback()
        raise


# connection api for the current logged-in users
@app.get("/api/connections/{user_id}")
def get_connections(user_id: int, db: Session = Depends(get_db)):

    # Check whether the user exists
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Find all connections involving this user
    connections = (
        db.query(Connection)
        .filter((Connection.sender_id == user_id) | (Connection.receiver_id == user_id))
        .all()
    )

    results = []

    for connection in connections:

        # Identify the other person
        if connection.sender_id == user_id:
            other_user_id = connection.receiver_id
            direction = "outgoing"
        else:
            other_user_id = connection.sender_id
            direction = "incoming"

        # Get the other person's account and profile
        other_user = db.query(User).filter(User.id == other_user_id).first()

        if not other_user:
            continue

        profile = db.query(Profile).filter(Profile.user_id == other_user_id).first()

        results.append(
            {
                "connection_id": connection.id,
                "user_id": other_user.id,
                "name": other_user.name,
                "age": other_user.age,
                "department": profile.department if profile else None,
                "course": profile.course if profile else None,
                "profile_photo": profile.profile_photo if profile else None,
                "direction": direction,
                "status": connection.status,
            }
        )

    return results


# Connection respond api
@app.put("/api/connections/{connection_id}/respond")
def respond_to_connection(
    connection_id: int, user_id: int, action: str, db: Session = Depends(get_db)
):
    # Find the connection request
    connection = db.query(Connection).filter(Connection.id == connection_id).first()

    if not connection:
        raise HTTPException(status_code=404, detail="Connection request not found")

    # Only the recipient can respond to an incoming request
    if connection.receiver_id != user_id:
        raise HTTPException(
            status_code=403, detail="You cannot respond to this request"
        )

    # Only pending requests can be accepted or rejected
    if connection.status != "pending":
        raise HTTPException(status_code=400, detail="This request is no longer pending")

    action = action.lower()

    if action == "accept":
        connection.status = "accepted"
    elif action == "reject":
        connection.status = "rejected"
    else:
        raise HTTPException(status_code=400, detail="Action must be accept or reject")

    db.commit()
    db.refresh(connection)

    return {
        "message": f"Connection request {action}ed successfully",
        "connection_id": connection.id,
        "status": connection.status,
    }


@app.get("/api/matches/{user_id}")
def get_matches(user_id: int, db: Session = Depends(get_db)):

    # Verify that the user exists
    current_user = db.query(User).filter(User.id == user_id).first()

    if not current_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get current user's profile
    current_profile = (
        db.query(Profile)
        .filter(Profile.user_id == user_id)
        .first()
    )

    if not current_profile:
        raise HTTPException(
            status_code=404,
            detail="Please complete your profile first"
        )

    # Find accepted connections involving this user
    connections = (
        db.query(Connection)
        .filter(
            Connection.status == "accepted",
            (
                (Connection.sender_id == user_id)
                | (Connection.receiver_id == user_id)
            ),
        )
        .all()
    )

    results = []

    for connection in connections:

        # Identify the other person
        if connection.sender_id == user_id:
            other_user_id = connection.receiver_id
        else:
            other_user_id = connection.sender_id

        other_user = (
            db.query(User)
            .filter(User.id == other_user_id)
            .first()
        )

        if not other_user:
            continue

        candidate_profile = (
            db.query(Profile)
            .filter(Profile.user_id == other_user_id)
            .first()
        )

        if not candidate_profile:
            continue

        # Calculate compatibility using the existing matching engine
        match_details = calculate_match_score(
            current_profile,
            candidate_profile
        )

        results.append({
            "user_id": other_user.id,
            "name": other_user.name,
            "age": other_user.age,
            "department": candidate_profile.department,
            "course": candidate_profile.course,
            "profile_photo": candidate_profile.profile_photo,

            # Compatibility information
            "match_score": match_details["score"],
            "common_interests": match_details["common_interests"],
            "match_reasons": match_details["match_reasons"],
            "match_confidence": match_details["match_confidence"],
            "score_breakdown": match_details["score_breakdown"],

            # Additional profile information
            "bio": candidate_profile.bio,
            "relationship_goal": candidate_profile.relationship_goal,
        })

    # Sort by compatibility score
    results.sort(
        key=lambda item: (
            item["match_score"]
            if item["match_score"] is not None
            else -1
        ),
        reverse=True
    )

    return results

# messages api
@app.post("/api/messages")
def send_message(message: MessageCreate, db: Session = Depends(get_db)):
    sender_id = message.sender_id
    receiver_id = message.receiver_id
    content = message.content.strip()

    if not content:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    if sender_id == receiver_id:
        raise HTTPException(status_code=400, detail="You cannot message yourself.")

    sender = db.query(User).filter(User.id == sender_id).first()
    receiver = db.query(User).filter(User.id == receiver_id).first()

    if not sender or not receiver:
        raise HTTPException(status_code=404, detail="User not found.")

    # Allow messaging only when the students have mutually matched.
    connection = (
        db.query(Connection)
        .filter(
            Connection.sender_id == sender_id,
            Connection.receiver_id == receiver_id,
            Connection.status == "accepted",
        )
        .first()
    )

    reverse_connection = (
        db.query(Connection)
        .filter(
            Connection.sender_id == receiver_id,
            Connection.receiver_id == sender_id,
            Connection.status == "accepted",
        )
        .first()
    )

    if not connection and not reverse_connection:
        raise HTTPException(
            status_code=403,
            detail="You can message only students you have matched with.",
        )
    new_message = Message(sender_id=sender_id, receiver_id=receiver_id, content=content)

    db.add(new_message)
    db.commit()
    db.refresh(new_message)

    return {
        "message": "Message sent successfully!",
        "id": new_message.id,
        "sender_id": new_message.sender_id,
        "receiver_id": new_message.receiver_id,
        "content": new_message.content,
        "created_at": new_message.created_at,
    }


@app.get("/api/messages/{user_id}/{other_user_id}")
def get_messages(user_id: int, other_user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    other_user = db.query(User).filter(User.id == other_user_id).first()

    if not user or not other_user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Verify that both users have an accepted mutual match.
    connection = (
        db.query(Connection)
        .filter(
            Connection.sender_id == user_id,
            Connection.receiver_id == other_user_id,
            Connection.status == "accepted",
        )
        .first()
    )

    reverse_connection = (
        db.query(Connection)
        .filter(
            Connection.sender_id == other_user_id,
            Connection.receiver_id == user_id,
            Connection.status == "accepted",
        )
        .first()
    )

    if not connection and not reverse_connection:
        raise HTTPException(
            status_code=403, detail="You can view messages only with your matches."
        )

    messages = (
        db.query(Message)
        .filter(
            ((Message.sender_id == user_id) & (Message.receiver_id == other_user_id))
            | ((Message.sender_id == other_user_id) & (Message.receiver_id == user_id))
        )
        .order_by(Message.created_at.asc(), Message.id.asc())
        .all()
    )

    return [
        {
            "id": msg.id,
            "sender_id": msg.sender_id,
            "receiver_id": msg.receiver_id,
            "content": msg.content,
            "created_at": msg.created_at,
        }
        for msg in messages
    ]


@app.get("/api/interaction-analytics/{user_id}")
def interaction_analytics(user_id: int, db: Session = Depends(get_db)):
    # Verify that the user exists.
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Count this user's recorded actions.
    action_counts = (
        db.query(InteractionHistory.action, func.count(InteractionHistory.id))
        .filter(InteractionHistory.user_id == user_id)
        .group_by(InteractionHistory.action)
        .all()
    )

    counts = {action: count for action, count in action_counts}

    # Count distinct candidates this user has interacted with.
    distinct_candidates = (
        db.query(func.count(func.distinct(InteractionHistory.candidate_id)))
        .filter(InteractionHistory.user_id == user_id)
        .scalar()
    ) or 0

    # Count accepted connection pairs without counting each pair twice.
    mutual_matches = (
        db.query(func.count(Connection.id))
        .filter(
            Connection.sender_id == user_id,
            Connection.status == "accepted",
        )
        .scalar()
    ) or 0

    return {
        "user_id": user_id,
        "connect_actions": counts.get("connect", 0),
        "pass_actions": counts.get("pass", 0),
        "distinct_candidates_interacted": distinct_candidates,
        "accepted_connections": mutual_matches,
    }
