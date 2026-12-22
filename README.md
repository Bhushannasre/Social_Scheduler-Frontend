# Scheduler: AI-powered social media scheduler (Frontend)

Create, schedule and auto-publish posts to X, LinkedIn, Facebook and Instagram from one dashboard.
AI writes captions in your chosen tone (one tailored version per platform), generates images,
and a background scheduler publishes on time.

**Live demo:** https://socialscheduler-frontend-eta.vercel.app · **API health:** https://p01--socialscheduler--vbkgvgdj7dwz.code.run/api/health

## Features
- **AI Composer**: Gemini 2.5 Flash writes posts in 10 tones; platform-aware mode writes a separate
  version for each network (X ≤ 280 chars, LinkedIn professional, Instagram hashtags...), editable before scheduling.
- **AI images** with automatic fallback: Leonardo → Gemini image → Pollinations, stored on Cloudinary.
- **Scheduler**: a cron job publishes due posts every minute through the Zernio API, records failures with a reason.
- **Calendar**: month / week views, drag a post to another day to reschedule, retry failed posts.
- **Analytics**: published per day, best posting hour, platform and tone breakdowns, engagement from Zernio.
- **Social accounts** connected via OAuth (Zernio), JWT auth, responsive UI, 3D animated landing page.

## Tech stack
| Layer | Tech |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7 (deployed on Vercel) |
| Backend | Node.js, Express 5, TypeScript, Mongoose, node-cron (deployed on Render) |
| Data | MongoDB Atlas, Cloudinary (media) |
| AI / APIs | Google Gemini, Leonardo AI, Pollinations, Zernio (social publishing & OAuth) |

**Backend repo:** https://github.com/Bhushannasre/Social_Scheduler-Backend

## Run locally
```bash
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:8000
npm install
npm run dev                 # http://localhost:5174
```
The API must be running, and its `CLIENT_URL` must include this address.

## Deploy on Vercel
Import this repo → framework **Vite** (settings come from `vercel.json`).
Add the environment variable `VITE_API_BASE_URL` = the API's public URL, e.g. `https://p01--socialscheduler--vbkgvgdj7dwz.code.run` (no `/api`, no trailing slash), then deploy.
It's read at build time, so redeploy after changing it.

## Pages
Home (3D landing) · Login/Register · Dashboard · Social Accounts · Post Scheduler · Calendar · AI Composer · Analytics
