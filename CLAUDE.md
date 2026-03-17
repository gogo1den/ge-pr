# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**여행 지구본** — A travel journal app with an interactive 3D globe. Users can click countries to view/add travel plans (미방문 나라) or travel reviews (방문한 나라). The globe colors countries amber (visited), blue (planned), or gray (unvisited).

## Dev Commands

### Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload          # runs on http://localhost:8000
# API docs: http://localhost:8000/docs
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev       # runs on http://localhost:5173
npm run build
```

Vite proxies `/api/*` → `http://localhost:8000`, so both servers must be running simultaneously during development.

## Architecture

### Backend (`backend/`)
- **`main.py`** — FastAPI app, CORS setup, router registration
- **`routers/plans.py`** and **`routers/reviews.py`** — CRUD endpoints for travel plans and reviews
- **`models/schemas.py`** — Pydantic models: `TravelPlan`, `TravelReview`, `DateRange`, `ItineraryDay`
- **`data/plans.json`** and **`data/reviews.json`** — Dummy JSON database (read/written directly via file I/O)

API prefix: `/api/plans/` and `/api/reviews/`. Country-specific routes: `/api/plans/country/{ISO_A2}`.

### Frontend (`frontend/src/`)
- **`store/useStore.ts`** — Zustand global store. Single source of truth for: loaded plans/reviews, selected/hovered country, panel open state, form open/edit state.
- **`api/client.ts`** — Axios wrappers for all backend endpoints.
- **`components/Globe/GlobeView.tsx`** — `react-globe.gl` wrapper. Colors polygons based on store data. Handles click → `selectCountry()` and hover → `hoverCountry()`.
- **`components/Panel/CountryPanel.tsx`** — Slide-in drawer (right side). Manages tab switching (plan/review), delegates to detail/form components.
- **`components/Panel/PlanDetail.tsx`** / **`ReviewDetail.tsx`** — Read-only display with edit/delete buttons.
- **`components/Panel/PlanForm.tsx`** / **`ReviewForm.tsx`** — Create/edit forms with dynamic list fields (places, itinerary days, activities, highlights, tips).
- **`pages/PlansPage.tsx`** / **`ReviewsPage.tsx`** — List views with expandable cards and a mood radar chart on the reviews page.

### Key Data Flow
1. `App.tsx` fetches all plans + reviews on mount → stored in Zustand.
2. `GlobeView` reads plans/reviews from store to color countries.
3. Clicking a country calls `selectCountry(code, name)` → opens `CountryPanel`.
4. CRUD operations update both the backend (JSON file) and Zustand store immediately.

### Globe Country Codes
The GeoJSON uses `ISO_A2` (2-letter) codes on `feature.properties.ISO_A2`. Some features have `'-99'` for unrecognized territories — these are ignored. Country names come from `feature.properties.ADMIN`.

GeoJSON is fetched at runtime from:
`https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson`

## Data Models

```typescript
TravelPlan {
  id, country_code (ISO A2), country_name, title,
  planned_dates: { start, end },
  budget?, budget_currency,
  places: string[],
  itinerary: { day, location, activities[] }[],
  notes?, created_at
}

TravelReview {
  id, country_code, country_name, title,
  visited_dates: { start, end },
  rating (0-5), photos: string[],
  description, highlights: string[], tips: string[],
  mood?, created_at
}
```
