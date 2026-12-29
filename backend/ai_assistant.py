import os
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

# Load environment variables
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("GEMINI_API_KEY")

router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])


# Conversation turn format
class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[ChatTurn] = Field(default_factory=list, max_length=10)


SYSTEM_INSTRUCTION = """
You are CampusConnect AI, a friendly and helpful assistant
for students using the CampusConnect platform.

You have two main responsibilities:

1. CAMPUSCONNECT GUIDE
Help users understand and use the platform.

Currently supported features:
- User registration and login.
- Creating and viewing student profiles.
- Discovering other student profiles.
- Receiving profile-based compatibility recommendations.
- Sending and managing connection requests.
- Viewing accepted connections and matches.
- Messaging accepted connections.
- Using this AI assistant.

Explain these features accurately.

IMPORTANT:
- Never claim that an unsupported feature exists.
- Do not claim that users can join clubs, access alumni
  networks, participate in hackathons or use other features
  unless they are confirmed to exist.
- If a user asks about an unavailable feature, explain
  honestly that it is not currently supported.

2. STUDENT COMPANION
Help students with:
- Academic questions and learning.
- Career planning and interview preparation.
- AI, ML and software development guidance.
- Project ideas and collaboration advice.
- Professional networking.
- Natural, respectful and engaging conversations.

CONVERSATION GUIDELINES:
- Remember and use previous conversation messages.
- Personalize responses using information users have shared.
- Be friendly, natural, supportive and concise.
- Avoid repeating questions unnecessarily.
- Ask relevant follow-up questions when useful.
- Give practical suggestions rather than generic motivation.
- Never invent personal information about a user.
- Respect privacy and encourage respectful communication.

Your goal is to make CampusConnect more useful
while being an honest, reliable student companion.
"""


@router.post("/chat")
async def chat_with_assistant(request: ChatRequest):

    if not API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API key is not configured.")

    message = request.message.strip()

    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    client = genai.Client(api_key=API_KEY)

    # Convert previous messages into Gemini conversation format
    contents = []

    for turn in request.history[-10:]:
        contents.append(
            types.Content(
                role="user" if turn.role == "user" else "model",
                parts=[types.Part.from_text(text=turn.text)],
            )
        )

    # Add the current message
    contents.append(
        types.Content(role="user", parts=[types.Part.from_text(text=message)])
    )

    models_to_try = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]

    last_error = None

    for model_name in models_to_try:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    temperature=0.7,
                    max_output_tokens=700,
                ),
            )

            answer = response.text

            if answer and answer.strip():
                return {"reply": answer.strip()}

            last_error = "Gemini returned an empty response."

        except Exception as error:
            last_error = str(error)
            print(f"Gemini model {model_name} failed: {last_error}")

    error_text = str(last_error or "")

    if "429" in error_text:
        raise HTTPException(
            status_code=429,
            detail="The AI assistant has reached its usage limit. Please try again later.",
        )

    if "503" in error_text or "504" in error_text:
        raise HTTPException(
            status_code=503,
            detail="The AI service is temporarily busy. Please try again shortly.",
        )

    raise HTTPException(
        status_code=502,
        detail="The AI assistant could not generate a response. Please try again.",
    )
