# Light — OTT Streaming Platform

A full-stack MERN streaming web application featuring a dark obsidian, amber, and cyan design system, multi-language trailer/video playback, live search, and a single-admin content management studio.

## Features

- **Authentication**: Two-step registration and glassmorphic sign-in with JWT auth and password visibility toggles.
- **Browsing & Discovery**: Full-bleed hero showcase, genre filtering, horizontal carousels with smooth scrolling, live debounced search (matches titles, genres, and languages), and detail info modals.
- **Multi-Language Player (`/watch`)**: Supports both direct `.mp4` streams (preserving timestamp when switching tracks) and official YouTube links (`watch`, `youtu.be`, `shorts`, `embed`).
- **Single-Admin Studio (`/admin`)**:
  - Locked to **one admin account** via MongoDB partial unique index, server-side `verifyAdmin` middleware, and `ADMIN_EMAIL`.
  - Manage **Movies & Series** (add/edit/delete, live banner preview, multi-language stream URLs, quick row attachment).
  - Manage **Rows & Lists** (create/edit/delete rows, add/remove title chips).
  - Manage **Users** (view members, delete non-admin accounts; owner account is protected).

## Project Structure

```text
├── api/          # Express 5 + MongoDB (Mongoose 9) backend
├── client/       # React 17 + Sass frontend
└── vercel.json   # Vercel Services config (frontend + backend in one deployment)
```

## Environment Variables (`api/.env`)

Copy `api/.env.example` to `api/.env` and fill in your values:

- `MONGO_URL` — MongoDB Atlas connection string
- `SECRET_KEY` — JWT and AES encryption secret
- `ADMIN_EMAIL` — Email address allowed to hold the single admin role

> Never commit `.env` files to version control.

## Local Development

Start the backend API (`http://localhost:8800`):

```bash
cd api
npm install
npm run dev
```

Start the React frontend (`http://localhost:3000`):

```bash
cd client
npm install --legacy-peer-deps
npm start
```

## Deployment (Vercel)

Deployed as a single Vercel Services project using `vercel.json`:
- `/api/*` routes to the Express backend (`api/index.js`).
- All other routes serve the React SPA (`client/build`) with SPA fallback.

Set `MONGO_URL`, `SECRET_KEY`, and `ADMIN_EMAIL` as environment variables in your Vercel project settings.
