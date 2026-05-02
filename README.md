# JARVIS-Inspired Admin Dashboard

A futuristic, data-driven admin dashboard built with React and Firebase for managing users, tasks, settings, and system activity in one centralized control center.

## Live Demo
- https://febjes.vercel.app

## Repositories
- GitHub: https://github.com/sherryshakeriskander-star/p1.git
- GitLab: https://gitlab.com/sherryshaker.iskander/sherryshaker.iskander-project3.git

## Project Overview
This project is designed as a scalable internal admin tool for admins, operations managers, and small teams. It combines practical admin workflows with a JARVIS-style interface and real-time system intelligence.

Core modules:
- User Registry (create, update, delete, search)
- Mission Queue (task management)
- System Settings
- Activity Timeline
- Dashboard Intelligence (insights, alerts, suggestions)

## Features
- Firebase Authentication (email/password) with protected routes
- Firestore-powered user management and task workflows
- Persistent activity logging in `activityLogs`
- User activity tracking with `lastLogin` and `activityCount`
- Real-time dashboard insights:
  - total users
  - new users today
  - new users this week
  - inactive users (30+ days)
  - most active user
- Dynamic alerts and suggestions derived from live Firestore data
- Command Interface (`Ctrl+K`) for fast navigation/actions
- Assistant-style system panel with responsive futuristic UI

## Tech Stack
### Frontend
- React 19
- Vite
- React Router
- Framer Motion
- Lucide React
- React Hot Toast

### Data & Auth
- Firebase Authentication
- Cloud Firestore

### Backend (Repository Layer)
- Node.js + Express included for extensibility
- Current production flow is Firebase-first (backend not actively required for core data operations)

### Deployment
- Vercel

## Architecture
- Frontend communicates directly with Firebase Auth and Firestore through a service layer (`frontend/src/services/api.js`).
- `AuthContext` subscribes to auth state, loads user profile data, and logs login activity.
- Firestore collections in production:
  - `users`
  - `tasks`
  - `settings`
  - `activityLogs`
- Dashboard computes intelligence client-side from Firestore reads.

## Setup
### 1) Clone
```bash
git clone https://github.com/sherryshakeriskander-star/p1.git
cd p1
```

### 2) Install dependencies
```bash
npm install
npm install --prefix frontend
```

### 3) Environment variables (recommended)
Create `frontend/.env`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

> Note: Current code has Firebase config values in `frontend/src/firebase.js`. For production hardening, prefer reading from `import.meta.env`.

### 4) Run locally
```bash
npm run dev --prefix frontend
```

### 5) Build
```bash
npm run build --prefix frontend
```

## Deploy on Vercel
- Build command: `npm install --prefix frontend && npm run build --prefix frontend`
- Output directory: `frontend/dist`
- Add Firebase environment variables in Vercel Project Settings before deploy.

## Security
- Secured with Firebase Authentication and Firestore rules.
- Role field exists in user documents as a foundation for expanded role-based access.

## Roadmap
- Stronger role-based authorization enforcement
- Optional backend analytics aggregation for very large datasets
- Extended audit filters/export
- Automated test coverage for service/data workflows
