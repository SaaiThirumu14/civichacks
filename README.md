# CivicPulse AI

**From Citizen Voice to Government Action**
*An AI-powered Public Investment Decision Intelligence Platform*

**Hackathon Track:** Track 1 — AI for Digital Public Infrastructure & Governance (BRICS Theme — Innovation)

---

## 📖 Problem Statement

Governments receive citizen development requests through fragmented channels — often in multiple languages, disconnected from demographic, infrastructure, and investment data. As a result:

1. Public spending may not align with actual citizen needs.
2. Infrastructure gaps stay hidden.
3. Policymakers lack visibility into which areas need urgent investment.
4. Citizens get no confirmation their complaint was received, and no way to track it.
5. Complaint volumes and recurring issue types are difficult to analyze over time.

## 💡 Solution Overview

CivicPulse AI converts citizen voice/text (in any language) into structured, classified complaints, stores them centrally, and gives policymakers a dashboard to review, act on, and analyze complaint trends over time. 

It also includes advanced analytical features like **Priority Investment Hotspots**, a **Public Transparency Dashboard**, and a **Natural-language AI Policymaker Assistant**.

---

## ✨ Key Features (Final Phase)

### 1. Citizen Request Portal
- **Multilingual Support:** Citizens can write complaints in any language. Gemini AI translates and processes them automatically.
- **Dynamic Location Selection:** Cascading State, District, and Locality dropdowns to accurately map the complaint.
- **Public Transparency Dashboard:** A real-time, anonymized snapshot of total requests, resolved requests, top issues, and a 7-day trend graph, demonstrating public accountability.

### 2. Policymaker Dashboard
- **Priority Investment Hotspots:** A deterministic ranking of districts based on a composite score of citizen demand, infrastructure gap, vulnerability index, and investment gap.
- **AI Recommendation Engine:** Generates specific project proposals for high-priority districts based on the gap analysis.
- **Natural-Language AI Assistant:** A chat interface where officials can ask natural language questions (e.g., "Which districts in Tamil Nadu have the worst water infrastructure gap?"). The AI generates answers strictly grounded in the platform's data.
- **Extended Analytics:** Interactive charts for complaint volume over time and language distribution using `recharts`.

### 3. AI Processing
- **Language Detection & Translation:** Gemini detects the language of the complaint text and translates it to English.
- **Issue Classification:** Gemini determines the complaint category (e.g., Roads, Water) and urgency level.
- **Context-Grounded Q&A:** The Policymaker Assistant is strictly instructed to answer based only on the provided dataset (preventing hallucinations).

---

## 🏗️ Architecture

The system uses a modern web stack:

- **Frontend:** React + Vite, styled with a modern Light Theme using vanilla CSS.
- **Backend:** Node.js + Express.js.
- **AI Service:** Google Gemini API (integrated directly into the Node.js backend).
- **Database:** MongoDB (using Mongoose).

**Request Flow:**
1. Citizen submits a request via the React frontend.
2. Express backend forwards the raw text to the `aiServiceClient`, which calls the Gemini API.
3. Gemini returns a structured JSON classification (translation, category, urgency, summary).
4. Express saves the complaint to MongoDB.
5. Policymakers use the Admin Dashboard to view complaints, analyze hotspots (which calculates priority scores against `DistrictMetrics`), and ask the AI Assistant questions.

---

## 🚀 Setup & Installation

### 1. Backend (Express.js)
```bash
cd backend
npm install
```
Configure `.env` using `.env.example`:
- `MONGODB_URI` — MongoDB connection string
- `GEMINI_API_KEY` — Your Gemini API key
- `JWT_SECRET` — For admin session tokens
- `PORT` — Typically 8000

Run it:
```bash
npm run dev
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
```
Configure `.env` using `.env.example`:
- `VITE_API_URL` — e.g. `http://localhost:8000`

Run it:
```bash
npm run dev
```

### 3. Data Seeding (Required for Hotspots)
To populate the database with synthetic district infrastructure metrics:
```bash
cd backend
node seed_metrics.js
```

---

## 📁 Folder Structure

```
civicpulse-ai/
│
├── frontend/                     # React App
│   ├── src/
│   │   ├── pages/
│   │   │   ├── CitizenRequest.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── TrackRequest.jsx
│   │   │   └── AdminLogin.jsx
│   ├── package.json
│   └── .env.example
│
├── backend/                      # Express.js API
│   ├── routes/
│   │   ├── analytics.routes.js
│   │   ├── complaints.routes.js
│   │   ├── locations.routes.js
│   │   └── projects.routes.js
│   ├── services/
│   │   ├── aiServiceClient.js
│   │   └── priorityService.js
│   ├── models/
│   │   ├── Complaint.js
│   │   ├── DistrictMetrics.js
│   │   └── Project.js
│   ├── data/                     # Static locations data
│   ├── seed_metrics.js           # Database seeding script
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## 🛡️ Privacy & Security

- **Open citizen login** is intentional for accessibility, allowing anonymous tracking of complaints via phone numbers.
- **Explainable classification**: Every AI-assigned category/urgency is stored alongside the original complaint text.
- **Human in the loop**: AI recommends projects and classifies complaints, but does not auto-resolve issues or auto-allocate budgets.
- **No Hallucinations**: The Policymaker Assistant relies strictly on RAG (Retrieval-Augmented Generation) against the MongoDB statistics.
