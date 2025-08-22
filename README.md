# FHIR AI Assistant

A natural language interface for querying healthcare data using FHIR standards. Basically, you can ask questions like "show me diabetic patients over 50" and get actual patient data back.

## 🌐 Live Demo

**Try it now without any setup:** https://fhir-ai-assistant-1.onrender.com

The app is fully deployed on Render, so you can test all the functionality immediately. Both frontend and backend are running live.

## What This Does

I built this as a take-home project to demonstrate how AI can make healthcare data more accessible. Instead of writing complex FHIR queries, healthcare professionals can just ask questions in plain English. The system uses spaCy for natural language processing and connects to real FHIR servers to pull patient data.

The frontend is a React app with a clean, medical-themed UI. The backend is Python/Flask that handles the NLP processing and FHIR API calls. I tried to make it look professional enough that it could actually be used in a healthcare setting.

## Quick Start

### Backend Setup

You'll need Python 3.8+ and a virtual environment (I always use venv):

```bash
# Clone the repo
git clone https://github.com/abduldattijo/FHIR-AI-Assistant.git
cd FHIR-AI-Assistant

# Set up Python environment
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Download the spaCy model (this takes a minute)
python -m spacy download en_core_web_sm

# Run the backend
python flask_app.py
```

The backend should start on http://localhost:5000. You can test it by hitting http://localhost:5000/health.

### Frontend Setup

Need Node.js 16+ for this:

```bash
# In a new terminal, go to frontend directory
cd frontend

# Install packages (this might take a few minutes)
npm install

# Start the development server
npm start
```

Frontend will be at http://localhost:3000.

## Example Queries to Try

Once you have both running, try these queries:
- "Show me all diabetic patients over 50"
- "Find female patients with hypertension"  
- "List patients with asthma under 40"
- "Get blood pressure readings for patients"
- "Show patients without diabetes" (yes, negation works!)

The system connects to a public FHIR test server (server.fire.ly), so you'll get real (but fake) patient data.

## Architecture

**Backend (Python/Flask):**
- Uses spaCy for natural language processing
- Extracts medical conditions, age ranges, gender from queries
- Maps common terms to FHIR/SNOMED codes
- Makes actual REST calls to FHIR APIs
- Returns structured JSON responses

**Frontend (React):**
- Modern healthcare-themed UI
- Real-time query suggestions
- Interactive charts for demographics
- Sortable/filterable data tables

**FHIR Integration:**
- Patient, Condition, and Observation resources
- Proper FHIR R4 API calls with search parameters
- Handles pagination and error states

## What I Focused On

**Natural Language Processing:** Spent a lot of time getting the entity extraction right. The tricky part was handling negation ("patients without diabetes") and mapping colloquial terms to proper medical codes.

**Real FHIR Integration:** I could have just returned fake data, but I wanted to show actual FHIR API integration. The Firely test server is pretty solid for this.

**Professional UI:** Healthcare apps often look terrible, so I tried to make something that actually looks modern and usable. Added proper loading states, error handling, and responsive design.

**Code Quality:** Tried to write clean, maintainable code with proper error handling and logging. The Flask app is structured for easy extension.

## Deployment

The easiest way to try this is the live version deployed on Render:

**🌐 Live Application:** https://fhir-ai-assistant-1.onrender.com  
**🔗 Backend API:** https://fhir-ai-assistant.onrender.com

Both services are running 24/7 on Render's free tier. The backend might take 30 seconds to wake up on the first request (that's just how Render's free tier works), but after that it's responsive.

**For local development**, I've also included Docker configs:

```bash
# Run everything with Docker Compose
docker-compose up --build

# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

Or you can run the services individually following the setup instructions below.

## What I'd Improve With More Time

**More Advanced NLP:** Right now it handles basic queries well, but I'd love to add support for more complex medical terminology and multi-condition queries. Maybe integrate a proper medical ontology like UMLS.

**Caching:** The FHIR API calls can be slow, especially for complex queries. Adding Redis caching would make a huge difference for repeated queries.

**Better Error Handling:** Currently, if the FHIR server is down or returns errors, the user just sees a generic error. I'd add more specific error messages and fallback behavior.

**Query History:** Would be nice to let users save and recall previous queries. Healthcare professionals often ask similar questions repeatedly.

**More FHIR Resources:** I focused on Patient, Condition, and Observation, but FHIR has tons of other resources (Procedures, Medications, etc.). The NLP processing could be extended to handle these.

**Performance Optimization:** The spaCy model loading takes a few seconds on first startup. In production, I'd probably pre-load this or use a more efficient model.

**Testing:** I have basic functionality working, but would definitely add comprehensive unit tests and integration tests before putting this in production.

**Security:** For a real healthcare app, this needs proper authentication, audit logging, and HIPAA compliance. I included a security plan document, but the actual implementation would need more work.

## Technical Debt

A few things I'd clean up:
- The CSS could be better organized (some redundancy between files)
- Error boundaries in React for better error handling  
- More consistent API response formats
- Better TypeScript definitions if converting to TS

## About the FHIR Test Server

One thing to note - the Firely test server (server.fire.ly) sometimes returns empty results, even for queries that should work. You might notice this when using the live demo or running locally. This is pretty normal for public FHIR test servers. Here's why this happens:

**Limited Test Data:** The server only has a finite set of synthetic patient records. If you search for something specific like "patients with lung cancer," there might just not be any test patients with that condition.

**Data Resets:** Test servers occasionally reset or refresh their data, so queries that worked yesterday might return nothing today.

**Query Specificity:** Sometimes your query is too specific. For example, "female patients with diabetes over 80" might return nothing, but "diabetic patients" or "female patients" individually would work fine.

**Server Load:** During peak usage, the test server can be slow or return timeouts.

If you get no results on the live demo or local setup, try:
- Broader queries like "show me patients" or "find diabetic patients"
- Different conditions (diabetes, hypertension, and asthma usually have good test data)
- Refreshing and trying again in a few minutes

I built in fallback error handling, but wanted to mention this since it's not a bug in the code - it's just the reality of working with test FHIR servers. In a production environment with real patient data, this wouldn't be an issue.

## Notes for Reviewers

This was a fun project! The most challenging part was getting the natural language processing to work reliably with medical terminology. spaCy is great, but medical language is tricky - lots of abbreviations, synonyms, and context-dependent meanings.

I tried to balance between showing technical depth and keeping the code readable. The FHIR integration is real (not mocked), the UI is polished, and the NLP actually works for a decent range of queries.

If you're testing the live demo and having issues:
1. The Render backend might take 30 seconds to wake up on first request (free tier limitation)
2. Try simpler queries first if you're getting no results
3. Refresh the page if you see connection errors

If you're running this locally and having issues, check that:
1. The backend is actually running on port 5000
2. The spaCy model downloaded correctly
3. Your firewall isn't blocking the FHIR API calls
4. Try simpler queries first if you're getting no results

Feel free to reach out if you have questions about any of the implementation details!