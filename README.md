WoW Profession Profitability

A full-stack web app that calculates crafting & shuffle profitability for World of Warcraft professions, using live Auction House prices.

Backend: FastAPI (Python)

Frontend: Next.js 14 + Tailwind (TypeScript)

Data: Excel/CSV → Python calc engine → REST API

Integration: Blizzard Game Data API for Auction House prices

🚀 Features

Live Auction House price fetching (Blizzard API)

Profitability calculations (EV, profit, ROI)

Realm/region picker with autocomplete

Pasted JSON price maps (for testing/offline use)

Process filters (Shuffle, Prospecting, Milling)

Table with search, sort, pagination, and expandable rows

Column toggles & min profit/ROI filters

Export results to CSV

📂 Project Structure
wow-professions/
├─ backend/            # FastAPI service
│  ├─ app.py           # API endpoints
│  ├─ calc_engine.py   # Profitability calculations
│  ├─ blizzard_api.py  # Blizzard OAuth + AH fetching
│  └─ process_yields_full.csv
├─ frontend/           # Next.js UI (Vercel-ready)
│  ├─ app/page.tsx     # Main page
│  ├─ components/      # ProfitTable, RealmPicker, etc.
│  └─ lib/             # API wrappers, helpers
└─ README.md           # (this file)

⚙️ Requirements

Backend:

Python 3.10+

FastAPI, Uvicorn, Requests, Pydantic

Frontend:

Node.js 18+

Next.js 14, React 18, TailwindCSS

🖥 Backend Setup (FastAPI)
cd backend
pip install fastapi uvicorn requests pydantic

Environment Variables
BLIZZARD_CLIENT_ID=your_client_id
BLIZZARD_CLIENT_SECRET=your_client_secret
UI_ORIGIN=https://your-vercel-app.vercel.app

Run locally
uvicorn app:app --reload --port 8000

Endpoints

GET /healthz → service status

GET /inputs → available input items

POST /calc/all → bulk profitability

POST /prices/realm → fetch live AH data (Blizzard API)

Example request:

curl -X POST http://localhost:8000/prices/realm \
  -H "Content-Type: application/json" \
  -d '{"region":"us","realm_slug":"area-52"}'

🌐 Frontend Setup (Next.js)
cd frontend
npm install

Environment Variables

Create frontend/.env.local:

NEXT_PUBLIC_API_BASE=http://localhost:8000

Run locally
npm run dev


Visit http://localhost:3000

☁️ Deployment
Backend

Deploy FastAPI to Render, Fly.io, Railway, Heroku, or your own server.

Make sure to set:

BLIZZARD_CLIENT_ID

BLIZZARD_CLIENT_SECRET

UI_ORIGIN=https://<your-frontend>.vercel.app

Frontend

Push frontend/ to GitHub

Import repo into Vercel

Add NEXT_PUBLIC_API_BASE=https://<your-backend-host> as env var

Deploy

📝 Roadmap

 Persist last-used realm/region in localStorage

 Load full realm index dynamically via Blizzard API

 Smarter pricing (median, weighted)

 User accounts for saving settings

 Visual charts (break-even, ROI histograms)
