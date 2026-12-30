# Elyxa

AI-powered life planning platform — goals, habits, tasks, daily planning, and coaching in one place.

**Live:** [https://elyxaai.com](https://elyxaai.com)

## Overview

Elyxa helps users turn intentions into daily action. The frontend covers public marketing pages, authentication, subscriptions, and the authenticated product experience (dashboard, focus boards, planner, AI chat, notifications, and profile).

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19 |
| Build | Vite 7 |
| State | Redux Toolkit |
| Routing | React Router v7 |
| Styling | Tailwind CSS 4 |
| HTTP | Axios |
| Analytics / client services | Firebase |
| Charts & motion | Recharts, GSAP |

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm 9+

## Getting started

```bash
git clone <repository-url>
cd fellini164_Frontend
npm install
```

Copy environment variables into a `.env` file at the project root:

```env
VITE_API_BASE_URL=
VITE_APP_NAME=Elyxa

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

Start the development server:

```bash
npm run dev
```

Local app: `http://localhost:5173`

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint on `src` |
| `npm run format` | Format source files with Prettier |
| `npm run visual-diff` | Compare a running page against a Figma reference PNG |

Visual diff usage details: [`scripts/README.md`](./scripts/README.md)

## Project structure

```
src/
├── components/     # Shared UI, layouts, pricing
├── config/         # Environment and app constants
├── features/       # Redux slices and feature API modules
├── hooks/
├── pages/
│   ├── auth/       # Login, signup, onboarding
│   ├── public/     # Marketing, pricing, waitlist, legal
│   ├── private/
│   │   ├── user/   # Dashboard, goals, habits, tasks, planner, AI chat, profile
│   │   └── admin/  # Admin console
│   └── payment/    # Checkout and billing flows
├── router/         # Route definitions and guards
├── services/       # Axios instance and HTTP helpers
└── utils/
```

## Production

```bash
npm run build
```

Serve the contents of `dist/` behind your hosting provider. Ensure production `.env` values point to the live API and Firebase project before building.

Protected `/user/*` routes require a valid authenticated session.

## Documentation

Client handover technical documentation (architecture, routes, auth, APIs, deployment):

- [`docs/TECHNICAL_DOCUMENTATION.md`](./docs/TECHNICAL_DOCUMENTATION.md)
