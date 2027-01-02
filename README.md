💜 CampusConnect

Where Campus Life Meets Chemistry!

CampusConnect is an AI-powered student discovery and matchmaking platform designed to turn campus encounters into meaningful connections.

Whether you're looking for a potential date, a like-minded companion, a study buddy, or someone who shares your wavelength, CampusConnect helps you discover your kind of people.

Less swiping blindly. More matching by chemistry.

---

💡 Origin of the Idea

The initial idea behind CampusConnect sparked during the Sarvam.ai Hackathon at JUSL, held approximately three months before its first public deployment.

What started as a hackathon-inspired concept gradually evolved into a full-stack AI-powered matchmaking platform combining artificial intelligence, semantic similarity, shared interests, and meaningful student connections.

---

❤️ Features Implemented

- AI-Powered Matchmaking: Semantic similarity-based matching using Sentence Transformers.
- Discover: Explore student profiles and discover potential connections.
- Student Profiles: Create and update profiles with bios, interests, goals, and profile photos.
- Connection Management: Send, accept, and manage connection requests.
- Messaging: Chat with accepted connections.
- Personalized Recommendations: Interaction-based boosts to improve recommendation relevance.
- AI Assistant: Gemini-powered assistant for platform guidance and brainstorming.
- Responsive Frontend: Desktop and mobile-friendly navigation and interface.
- Database Integration: Persistent relational database using Neon PostgreSQL.

---

🧠 AI Matching Engine

Not every great match is about having the same favourite movie!

CampusConnect uses semantic matching powered by Sentence Transformers ("all-MiniLM-L6-v2") to identify similarities between student profiles.

Matching Factors

Matching Factor| Weight
Shared Interests| 40%
Bio Similarity| 30%
Personal Goals| 20%
Contextual Similarity| 10%

The matching engine also incorporates interaction-based boosts and personalization to refine recommendations.

Goal: Go beyond surface-level similarities and help students discover people with whom they may genuinely connect.

---

🏗️ System Architecture

CampusConnect currently follows a three-tier client-server architecture with modular backend responsibilities.

Architecture Overview

flowchart TD
    A[User / Browser] --> B[React + Vite Frontend]
    B --> C[Cloudflare Quick Tunnel]
    C --> D[FastAPI Backend]

    D --> E[User & Profile APIs]
    D --> F[Connections & Messaging APIs]
    D --> G[AI Matching Engine]
    D --> H[Gemini AI Assistant]

    E --> I[SQLAlchemy ORM]
    F --> I
    G --> I

    I --> J[(Neon PostgreSQL)]

    G --> K[Sentence Transformers]
    H --> L[Google Gemini API]

Architecture Layers

1. Presentation Layer

- React.js
- Vite
- Component-based frontend
- Responsive navigation and user interfaces

2. Application Layer

- Python and FastAPI
- REST API endpoints
- Profile and connection management
- Messaging functionality
- AI matching and personalization
- Gemini-powered assistant

3. Data Layer

- PostgreSQL hosted on Neon
- SQLAlchemy ORM
- Relational database models

---

🗄️ Database Design

CampusConnect uses a relational database design implemented with PostgreSQL and SQLAlchemy ORM.

Main Database Entities

Table| Responsibility
"users"| User account information
"profiles"| Student profile information
"connections"| Connection requests and statuses
"messages"| Messaging data
"interaction_history"| User interactions for recommendation personalization

Conceptual Entity Relationships

- Users have associated profiles.
- Users can initiate and receive connection requests.
- Users participate in conversations as message senders and recipients.
- User interactions are recorded to support recommendation personalization.

Simplified ER Diagram

erDiagram
    USERS ||--o| PROFILES : has
    USERS ||--o{ CONNECTIONS : initiates
    USERS ||--o{ MESSAGES : sends
    USERS ||--o{ MESSAGES : receives
    USERS ||--o{ INTERACTION_HISTORY : generates

    USERS {
        int id PK
        string email
        string password
    }

    PROFILES {
        int id PK
        int user_id FK
    }

    CONNECTIONS {
        int id PK
        int user_id FK
        int connected_user_id FK
        string status
    }

    MESSAGES {
        int id PK
        int sender_id FK
        int receiver_id FK
        string content
    }

    INTERACTION_HISTORY {
        int id PK
        int user_id FK
        string interaction_type
    }

Note: This is a conceptual diagram, not a complete representation of every implemented database column or constraint.

---

🧩 Code Organization and Design Principles

The application uses modular code organization and separation of responsibilities.

Module| Responsibility
"main.py"| FastAPI application and API endpoints
"matching_engine.py"| Matching score calculation and personalization
"ai_assistant.py"| Gemini-powered assistant
"database.py"| Database configuration and session management
"models/"| SQLAlchemy database models
"api.js"| Centralized frontend API configuration
React pages and components| Frontend interface and navigation

SOLID Principles

The current implementation incorporates selected SOLID-inspired practices, but complete SOLID compliance has not been established.

- SRP: Responsibilities are separated across backend modules.
- OCP: Matching logic is separated, providing a foundation for extending recommendation strategies.
- LSP: Not formally demonstrated in the current implementation.
- ISP: Dedicated interface abstractions have not been established.
- DIP: FastAPI dependency injection is used for database session management.

Further refactoring and testing are planned to improve maintainability and adherence to SOLID principles.

---

🛠️ Technology Stack

Layer| Technology
Frontend| React.js, Vite
Backend| Python, FastAPI
Database| PostgreSQL, Neon
ORM| SQLAlchemy
AI Matching| Sentence Transformers
ML Framework| PyTorch
AI Assistant| Google Gemini API
Version Control| Git, GitHub
Frontend Hosting| Vercel
Backend Connectivity| Cloudflare Quick Tunnel

---

📂 Project Structure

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
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── api.js
│   └── package.json
│
├── .gitignore
└── README.md

---

🚀 Running Locally

Prerequisites

- Python 3.12+
- Node.js and npm
- Git
- PostgreSQL database (Neon or local PostgreSQL)

1. Clone the Repository

git clone https://github.com/Subhankar-ux/CampusConnect.git
cd CampusConnect

2. Backend Setup

cd backend
python -m venv venv

Activate the virtual environment on Windows:

.\venv\Scripts\activate

On macOS/Linux:

source venv/bin/activate

Install dependencies:

pip install -r requirements.txt

3. Configure Backend Environment Variables

Create a ".env" file inside the "backend" directory.

DATABASE_URL=your_postgresql_connection_string
GEMINI_API_KEY=your_gemini_api_key
CORS_ORIGINS=http://localhost:5173

Use your own database credentials and Gemini API key.

4. Start the Backend

From the backend directory:

uvicorn main:app --reload

Backend API:

"http://localhost:8000"

Interactive API documentation:

"http://localhost:8000/docs"

5. Frontend Setup

Open another terminal:

cd frontend
npm install

Create a ".env" file inside the frontend directory:

VITE_API_URL=http://localhost:8000

Start the frontend:

npm run dev

Frontend:

"http://localhost:5173"

---

🌐 Current Deployment

The first publicly accessible version uses a hybrid deployment architecture.

Component| Current Setup
Frontend| Vercel
Backend| FastAPI running on a local machine
Database| Neon PostgreSQL
Backend Connectivity| Cloudflare Quick Tunnel

Deployment Flow

1. React frontend is deployed through Vercel.
2. FastAPI backend runs on the development machine.
3. Cloudflare Quick Tunnel exposes the backend through a public HTTPS URL.
4. The frontend communicates with the backend through "VITE_API_URL".
5. Neon PostgreSQL provides remote database storage.

Current Deployment Limitations

- Backend availability depends on the host computer being switched on and connected to the internet.
- Cloudflare Quick Tunnel URLs are temporary and can change after restarting the tunnel.
- The current setup is intended for demonstration and testing rather than production-scale operation.
- Further security and infrastructure improvements are required before handling real student data.

---

🔐 Current Security Considerations

Security improvements are an important part of the next development phase.

Areas requiring further work include:

- Strong authentication and server-side authorization.
- Resource ownership and access-control checks.
- Secure profile photo upload and persistent file storage.
- Improved input validation and error handling.
- Database integrity constraints and migration management.
- Automated security and integration testing.

---

🔮 Future Roadmap — CampusConnect V2

The following are planned improvements and technologies we are interested in exploring. They are not currently implemented.

1. Backend and Architecture

- Improve modularity and maintainability.
- Introduce stronger service and repository separation where appropriate.
- Explore scalable backend architecture.
- Improve API validation, exception handling, and testing.

2. Database Engineering

- Review indexing and query optimization.
- Strengthen foreign-key and uniqueness constraints.
- Introduce database migration management with Alembic.
- Improve backup and recovery strategies.

3. Containerization and DevOps

- Dockerize the FastAPI backend and React frontend.
- Introduce Docker Compose for local multi-service development.
- Set up GitHub Actions for CI/CD automation.
- Automate builds, tests, and deployment workflows.

4. Cloud Infrastructure and Scalability

- Move the backend to permanent cloud hosting.
- Explore Kubernetes for container orchestration when application scale justifies it.
- Introduce load balancing and horizontal scaling.
- Add monitoring, logging, and health checks.

5. AI and Matchmaking Improvements

- Improve semantic compatibility scoring.
- Explore more advanced recommendation algorithms.
- Improve personalization based on user interactions.
- Evaluate matching quality using appropriate metrics.

6. User Experience and Security

- Implement stronger authentication and authorization.
- Improve privacy and profile visibility controls.
- Introduce secure and persistent image storage.
- Improve messaging experience and overall responsiveness.

---

📌 Project Status

Version 1 — First Public Deployment

CampusConnect has reached its first publicly accessible deployment, with its core student discovery, connection, messaging, AI matching, and assistant functionality implemented.

Development is ongoing.

Version 2 — Planned

The next phase will focus on security, maintainability, database engineering, automated testing, containerization, and scalable deployment infrastructure.

---

👨‍💻 Author

Subhankar Kanrar

GitHub: https://github.com/Subhankar-ux

---

💜 CampusConnect

Because sometimes, your next favourite person is just one connection away.