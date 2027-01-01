💘 CampusConnect

Where Campus Life Meets Chemistry!

CampusConnect is an AI-powered student discovery and matchmaking platform designed to turn campus encounters into meaningful connections.

Whether you're looking for a potential date, a like-minded companion, a study buddy, or simply someone who shares your wavelength, CampusConnect helps you discover your kind of people.

Less swiping blindly. More matching by chemistry.

---

💡 Origin of the Idea

Every interesting connection starts with an idea!

The initial idea behind CampusConnect sparked during the Sarvam.ai Hackathon at JUSL, held approximately three months before its first public deployment.

What began as a hackathon-inspired concept gradually evolved into a full-stack AI-powered matchmaking platform, bringing together technology, compatibility, shared interests, and the excitement of discovering someone new.

---

❤️ Key Features

- AI-Powered Matchmaking: Discover people using semantic similarity, shared interests, profile information, and personal goals.
- Discover Your Match: Explore student profiles and find people who match your vibe.
- Like, Connect & Match: Send connection requests and turn mutual interest into connections.
- Meaningful Conversations: Chat with accepted connections.
- Personalized Recommendations: Matching suggestions adapt based on user interactions.
- Student Profiles: Create profiles with personal information, interests, goals, bios, and photos.
- AI Assistant: Gemini-powered assistant for platform guidance and brainstorming.

---

🧠 AI Matching Engine

Not every great match is about having the same favourite movie!

CampusConnect uses semantic matching powered by Sentence Transformers ("all-MiniLM-L6-v2") to identify similarities between student profiles.

The matching engine considers:

Matching Factor| Weight
Shared Interests| 40%
Bio Similarity| 30%
Personal Goals| 20%
Contextual Similarity| 10%

It also incorporates interaction-based boosts and personalized recommendations.

The goal: Go beyond surface-level similarities and help students discover people with whom they may genuinely connect.

---

🛠️ Technology Stack

Layer| Technology
Frontend| React.js, Vite
Backend| Python, FastAPI
Database| PostgreSQL (Neon)
ORM| SQLAlchemy
AI / Semantic Matching| Sentence Transformers
ML Framework| PyTorch
AI Assistant| Google Gemini API
Frontend Deployment| Vercel
Backend Connectivity| Cloudflare Tunnel

---

🏗️ Project Architecture

CampusConnect/
│
├── backend/
│   ├── main.py
│   ├── matching_engine.py
│   ├── ai_assistant.py
│   ├── database.py
│   ├── models/
│   │   ├── user.py
│   │   ├── profile.py
│   │   ├── connection.py
│   │   ├── message.py
│   │   └── interaction_history.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── api.js
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md

---

🚀 Getting Started

Follow these instructions to run CampusConnect locally.

Prerequisites

Make sure you have installed:

- Python 3.12+
- Node.js and npm
- Git
- A PostgreSQL database (Neon or a local PostgreSQL instance)

1. Clone the Repository

git clone https://github.com/Subhankar-ux/CampusConnect.git

cd CampusConnect

2. Backend Setup

Navigate to the backend directory:

cd backend

Create a Python virtual environment:

python -m venv venv

Activate it on Windows:

.\venv\Scripts\activate

On macOS/Linux:

source venv/bin/activate

Install dependencies:

pip install -r requirements.txt

3. Configure Environment Variables

Create a ".env" file inside the "backend" directory.

Add the following configuration:

DATABASE_URL=your_postgresql_connection_string
GEMINI_API_KEY=your_gemini_api_key
CORS_ORIGINS=http://localhost:5173

Replace the placeholder values with your own credentials.

Important: Never commit your ".env" file, API keys, or database credentials to GitHub.

4. Run the Backend

From the backend directory, execute:

uvicorn main:app --reload

Backend server:

"http://localhost:8000"

Interactive API documentation:

"http://localhost:8000/docs"

5. Frontend Setup

Open another terminal and navigate to the frontend directory:

cd frontend

Install dependencies:

npm install

Create a ".env" file inside the frontend directory:

VITE_API_URL=http://localhost:8000

Start the development server:

npm run dev

Frontend:

"http://localhost:5173"

---

🌐 Deployment Architecture

The first publicly accessible version of CampusConnect uses the following setup:

Component| Deployment
Frontend| Vercel
Backend| FastAPI running on a local machine
Database| Neon PostgreSQL
Backend Connectivity| Cloudflare Quick Tunnel

Frontend Deployment

The React/Vite frontend is deployed through Vercel.

Configuration:

- Root Directory: "frontend"
- Framework: Vite
- Build Command: "npm run build"
- Output Directory: "dist"
- Environment Variable: "VITE_API_URL"

Backend Connectivity

The FastAPI backend runs locally and is exposed through a Cloudflare Quick Tunnel.

Example:

cloudflared tunnel --url http://localhost:8000

The generated tunnel URL is configured as the frontend's "VITE_API_URL".

Current Deployment Limitations

The current architecture is intended for demonstration and testing.

- The backend depends on the host computer being switched on and connected to the internet.
- Cloudflare Quick Tunnel URLs are temporary and may change after restarting the tunnel.
- The backend is not yet hosted on permanent production infrastructure.

A permanent backend deployment and further infrastructure improvements are planned.

---

🔐 Environment Variables Reference

Variable| Location| Purpose
"DATABASE_URL"| Backend| PostgreSQL database connection
"GEMINI_API_KEY"| Backend| Google Gemini API authentication
"CORS_ORIGINS"| Backend| Allowed frontend origins
"VITE_API_URL"| Frontend| Backend API base URL

Never expose private credentials in frontend code or public repositories.

---

🔮 Future Improvements

- Improved AI matchmaking and compatibility scoring.
- More advanced personalization.
- Stronger authentication and authorization.
- Secure and persistent image storage.
- Permanent backend hosting.
- Performance and scalability improvements.
- Enhanced user experience and messaging features.

---

📌 Project Status

CampusConnect has reached its first publicly accessible deployment.

The project is actively evolving, with ongoing development and testing focused on improving matchmaking, user experience, security, and scalability.

---

👨‍💻 Author

Subhankar Kanrar

GitHub: https://github.com/Subhankar-ux

---

💗 CampusConnect

Because sometimes, your next favourite person is just one connection away.