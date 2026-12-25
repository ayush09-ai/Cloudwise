# CloudWise

## Project overview

- **Project:** CloudWise
- **Student:** Ayush Kumar Singh
- **Roll No:** 2500320100372
- **Problem:** Problem 2
- **Summary:** Cloud service-model, deployment-model, and 30-day INR cost advisor for college workloads.

## System parameters

All fixed parameters and INR rate cards live in a single config file: [`backend/src/config/index.js`](backend/src/config/index.js).

- **Scaling parameters:** Target utilisation `70%` (`0.7`), minimum `1` instance, scale-up delay `1` hour.
- **Month length:** `30` identical days (`720` hours).
- **IaaS (On-demand):** Small `₹4/hr` (`100` rps), Medium `₹8/hr` (`200` rps), Large `₹16/hr` (`400` rps).
- **Reserved IaaS:** `40%` discount, billed for `720` hours/month.
- **PaaS:** `₹6/hr` per instance (`150` rps), scales at most `1` instance per hour.
- **SaaS:** `₹150` per user per month.
- **On-premise:** `₹2,40,000` hardware amortized over `36` months + `₹3,000/month` upkeep, `400` rps per server.
- **Storage & Transfer:** `₹2` per GB-month, `₹5` per GB data transfer out (applied to IaaS On-demand, Reserved IaaS, and PaaS only).

Full calculation and decision assumptions are documented in [`docs/RULES.md`](docs/RULES.md).

## Technical architecture

![CloudWise Architecture](docs/architecture.png)

*(Mermaid source: [`docs/architecture.mmd`](docs/architecture.mmd))*

- **Frontend — Vercel Hobby (PaaS):** Hosts the React + Vite single-page application (`frontend/`). Vercel handles builds, HTTPS, and CDN delivery automatically without managing OS or servers.
- **Backend — Render Free (PaaS):** Runs the Node.js + Express REST API (`backend/`) on a managed runtime.
- **Database — MongoDB Atlas M0 (SaaS / DBaaS):** Stores saved scenarios as JSON documents (`name`, `input`, `recommendation`, `costs`, timestamps) with zero server administration.
- **Source & CI/CD — GitHub (SaaS):** Hosts the repository and triggers automatic deployments to Vercel and Render on push to `main`.
- **Why no object storage:** CloudWise only stores small structured JSON scenario documents and renders charts/PDFs client-side, so binary object storage (like S3) is unnecessary.

## Proof of zero cost

Every component runs strictly on free tiers with no credit card entered and no paid plan:

- **Vercel Hobby:** Free tier for static/SPA frontend hosting and automatic GitHub deploys.
- **Render Free:** Free web service tier for the Express API.
- **MongoDB Atlas M0:** Free shared cluster (`512 MB` storage) for scenario persistence.
- **GitHub:** Free public repository and Git-triggered deployments.

## Scaling to 800 users

Based on the current codebase:

- **What fails first:** On Render Free, the backend runs as a single instance that sleeps after inactivity (causing a cold-start delay on the first request). Under 800 concurrent users, `GET /api/scenarios` and `POST /api/scenarios` hit MongoDB Atlas M0 connection and shared-cluster throughput limits first, alongside single-instance CPU/memory saturation on Render Free when computing estimates (`calculateCosts`, `findMixedPlan`, `breakEven`) concurrently.
- **How elasticity helps:** Horizontal auto-scaling adds instances automatically when load exceeds the `70%` utilisation target (`needed[h] = max(1, ceil(rps / (capacity * 0.7)))`), avoiding manual over-provisioning while keeping costs proportional to traffic. As our `simulateScaling` model demonstrates, a 1-hour scale-up delay or step limit (`maxStep = 1`) causes temporary SLA breaches during sudden spikes—making either reserved baseline + on-demand bursting (our Mixed Plan) or faster auto-scaling essential at 800+ users.

## Setup and API

### Local Setup

1. **Backend:**
   ```bash
   cd backend
   npm install
   # Create backend/.env with: PORT, MONGODB_URI, ROLL_NO, CLIENT_URL
   npm run dev
   ```
2. **Frontend:**
   ```bash
   cd frontend
   npm install
   # Create frontend/.env with: VITE_API_URL
   npm run dev
   ```

### Environment Variables (names only)

- **Backend (`backend/.env.example`):** `PORT`, `MONGODB_URI`, `ROLL_NO`, `CLIENT_URL`
- **Frontend (`frontend/.env.example`):** `VITE_API_URL`

### API Endpoints

- `GET /` → `{ "app": "CloudWise" }`
- `GET /health` → `{ "roll_no": "2500320100372", "problem": 2, "commit": "4245ef3" }`
- `GET /api/rules` → Returns the ordered `DECISION_RULES` array for the "How we decide" page.
- `POST /api/estimate` → Validates workload and returns `{ input, recommendation, costs }` (including `mixed` and `breakEven`).
  ```json
  {
    "users": 200,
    "storageGB": 100,
    "dataOutGB": 50,
    "osControl": false,
    "dataOnCampus": false,
    "sharedWithColleges": false,
    "traffic": [15,10,10,10,12,20,45,90,180,260,280,240,200,250,270,240,180,110,70,50,40,30,25,20]
  }
  ```
- `POST /api/scenarios` → Same body plus `"name"` (max 60 chars); computes and saves in MongoDB, returns `201` `{ "id": "..." }`.
- `GET /api/scenarios` → Returns latest 50 saved scenarios (`{ id, name, createdAt }`), newest first.
- `GET /api/scenarios/:id` → Returns full saved scenario `{ id, name, input, recommendation, costs, createdAt }`, or `404` `{ "error": "Scenario not found" }`.

## Important links

- **Local Frontend:** http://localhost:5173/
- **Backend Health:** https://cloudwise-tut5.onrender.com/health
- **GitHub Repository:** https://github.com/ayush09-ai/Cloudwise
- **Live Frontend (Vercel):** `<to be added>`

## Declaration

This project is my own work for the college hackathon. AI tools used: **Antigravity** (code implementation) and **Claude** (plan, prompts, formulas, and test scripts).
