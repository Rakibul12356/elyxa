# Elyxa Frontend — Technical Documentation

**Document type:** Client handover / production technical reference  
**Product:** Elyxa (ElyxaAi)  
**Live application:** [https://elyxaai.com](https://elyxaai.com)  
**Scope:** Frontend web application (React SPA)  
**Status:** Production / project complete  
**Version:** 1.0.0  
**Last updated:** March 2026

---

## 1. Purpose of this document

This document describes the delivered Elyxa frontend for client handover. It covers architecture, features, integrations, environment configuration, build and deployment, security behavior, and operational notes required to maintain and extend the application after delivery.

It is intended for:

- Product owners and technical stakeholders
- Future frontend maintainers
- Backend and DevOps teams integrating with this client

---

## 2. Product overview

Elyxa is an AI-powered life planning platform. The frontend provides:

- Public marketing and conversion surfaces (home, pricing, waitlist, FAQ, legal)
- Authentication and onboarding
- Subscription checkout flows (hosted by the backend payment provider)
- Authenticated user product experience (dashboard, goals, habits, tasks, planner, AI coach, notifications, profile)
- Admin operations console (users, waitlist, finance, content, activity)

The frontend is a single-page application (SPA). Business logic and data persistence live on the backend API. The UI consumes REST APIs over HTTPS and uses Firebase Authentication only for Google sign-in (ID token exchange).

---

## 3. System architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (SPA)                        │
│  React 19 + Redux Toolkit + React Router + Tailwind     │
│                                                         │
│  Public pages │ Auth │ User app │ Admin console         │
└───────────────┬───────────────────────────┬─────────────┘
                │                           │
                │ REST (Axios + JWT)        │ Firebase Auth
                ▼                           ▼
┌───────────────────────────┐    ┌────────────────────────┐
│   Elyxa Backend API       │    │  Firebase (Google)     │
│   VITE_API_BASE_URL       │◄───│  ID token → /auth/google│
│   Auth, AI, Goals, etc.   │    └────────────────────────┘
└─────────────┬─────────────┘
              │
              ▼
┌───────────────────────────┐
│  Payment provider         │
│  (checkout URL redirect)  │
└───────────────────────────┘
```

### Architectural principles

| Principle | Implementation |
| --- | --- |
| Feature-oriented state | Domain logic lives under `src/features/*` (slices + API modules) |
| Route-based access control | `ProtectedRoute` enforces authentication and role |
| Centralized HTTP | Single Axios instance with auth header injection and 401 handling |
| Environment-driven config | API and Firebase values injected at build time via `VITE_*` variables |
| Layout composition | Public, Auth, Private (user), and Admin layouts wrap route trees |

---

## 4. Technology stack

| Layer | Technology | Version (declared) |
| --- | --- | --- |
| UI library | React / React DOM | 19.2.x |
| Bundler / dev server | Vite | 7.2.x |
| Routing | React Router DOM | 7.11.x |
| Global state | Redux Toolkit + React Redux | 2.11.x / 9.2.x |
| Styling | Tailwind CSS 4 (+ Vite plugin) | 4.1.x |
| HTTP client | Axios | 1.13.x |
| Auth (Google) | Firebase JS SDK | 12.16.x |
| Session cookie helper | js-cookie | 3.0.x |
| Notifications (UI) | react-toastify | 11.0.x |
| Charts | Recharts | 3.6.x |
| Animation | GSAP | 3.15.x |
| AI message rendering | react-markdown + remark-gfm | 10.x / 4.x |
| Icons | lucide-react, react-icons | — |
| Code quality | ESLint 9, Prettier 3 | — |
| Visual QA (optional) | Playwright, pixelmatch | devDependencies |

**Runtime target:** Modern evergreen browsers.  
**Node for build:** Node.js 18+ (LTS recommended), npm 9+.

---

## 5. Delivered feature modules

### 5.1 Public / marketing

| Feature | Description | Primary location |
| --- | --- | --- |
| Home / How it works | Marketing landing and product storytelling | `src/pages/public/prublic_home/` |
| Pricing | Plan presentation and checkout entry | `src/pages/public/prublic_pricing/` |
| Early access / waitlist | Waitlist capture | `src/pages/public/public_waitlist/` |
| FAQ, Contact, About, Services | Supporting content pages | `src/pages/public/` |
| Legal | Terms, Privacy, Refund, Security | `src/pages/public/legal/` |

### 5.2 Authentication & onboarding

| Feature | Description |
| --- | --- |
| Email login / signup | Credential auth against backend |
| OTP verification | Email verification / reset flows |
| Forgot / reset password | OTP-based password recovery |
| Google sign-in | Firebase popup → backend `idToken` exchange |
| Onboarding setup | Post-registration guided setup when incomplete |
| Role-aware redirects | Admin → admin dashboard; User → dashboard / checkout resume / onboarding |

### 5.3 User product

| Feature | Description |
| --- | --- |
| Dashboard | Personalized overview: stats, today’s focus, habits, goals, AI insights |
| Goals | Goal board, detail pages, linking, AI assist |
| Habits | Habit tracking (complete / skip / pause), AI assist |
| Tasks | Task board, detail pages, subtasks, status updates, AI assist |
| Daily planner | Day planning board with AI suggestions |
| AI Coach | Multi-conversation chat with markdown responses |
| Notifications | In-app notification center + navbar panel |
| Announcements | User-facing announcement feed |
| Activity log | User activity timeline |
| Analytics | Growth / analytics view |
| Profile & settings | Profile edit, password change, notification preferences |
| Subscription | Plan status, cancel / upgrade via backend checkout |
| Refer a friend | Referral stats / invite surface |

### 5.4 Payments

| Feature | Description |
| --- | --- |
| Create checkout | Frontend requests checkout session; redirects to provider URL from API |
| Success / cancel pages | Post-payment UX |
| Checkout resume | Continues pending plan selection after login (`/checkout/resume`) |

> Payment provider SDKs are **not** embedded in the frontend. Billing is owned by the backend and the hosted checkout page.

### 5.5 Admin console

| Feature | Description |
| --- | --- |
| Admin dashboard | Operational stats and charts |
| User management | User list and detail views |
| Waiting list | Waitlist administration |
| Finance & subscriptions | Payment history / subscription operations views |
| Activity logs | Admin activity monitoring |
| CMS announcements | Content / announcement management |
| Support & system routes | Additional operational screens (routed) |

---

## 6. Application structure

```
src/
├── components/          # Shared UI, layouts, pricing components
├── config/              # Environment, Firebase, app constants
├── features/            # Redux store, domain slices, API modules, mappers
├── hooks/               # Reusable React hooks (e.g. Google auth)
├── pages/
│   ├── auth/            # Login, signup, OTP, onboarding, password flows
│   ├── public/          # Marketing and legal
│   ├── private/
│   │   ├── user/        # Authenticated product screens
│   │   └── admin/       # Admin console screens
│   ├── payment/         # Checkout success/cancel/resume
│   └── error/           # 404
├── router/              # Route tree and ProtectedRoute
├── services/            # Axios, HTTP helpers, Google auth helpers
└── utils/               # Storage, validators, SEO, error helpers
```

Path alias: `@` → `src` (configured in `vite.config.js`).

---

## 7. Routing map

Guard component: `src/router/ProtectedRoute.jsx`  
Router definition: `src/router/router.jsx`

### 7.1 Public routes

| Path | Screen |
| --- | --- |
| `/` | Home |
| `/how-it-works` | Home (anchored section) |
| `/pricing` | Pricing |
| `/faq` | FAQ |
| `/contact` | Contact |
| `/services` | Services |
| `/early-access` | Waitlist |
| `/about` | About |
| `/terms` | Terms of Service |
| `/privacy` | Privacy Policy |
| `/refund` | Refund Policy |
| `/security` | Security |

### 7.2 Auth & payment result routes

| Path | Screen |
| --- | --- |
| `/login` | Login |
| `/signup` | Register |
| `/verify-otp` | OTP verification |
| `/onboarding-setup` | Onboarding |
| `/forgot-Password` | Forgot password |
| `/forgot-Password-verifyotp` | Forgot password OTP |
| `/reset-Password` | Set new password |
| `/payment/success` | Payment success |
| `/payment/cancel` | Payment cancel |

### 7.3 Authenticated user routes

| Path | Screen |
| --- | --- |
| `/dashboard` | User dashboard |
| `/settings` | Settings |
| `/user/profile` | Profile |
| `/user/subscription` | Subscription |
| `/user/refer` | Refer a friend |
| `/user/announcements` | Announcements |
| `/user/activity-log` | Activity log |
| `/user/notifications` | Notifications |
| `/user/ai-coach` | AI Coach |
| `/user/analytics` | Analytics |
| `/user/daily-plan` | Daily planner |
| `/user/tasks` | Tasks board |
| `/user/tasks/:taskId` | Task detail |
| `/user/habits` | Habits |
| `/user/goals` | Goals |
| `/user/goals/:goalId` | Goal detail |
| `/checkout/resume` | Resume checkout (protected) |

### 7.4 Admin routes

| Path | Screen |
| --- | --- |
| `/admin/dashboard` | Admin dashboard |
| `/admin/waiting-list` | Waitlist management |
| `/admin/users` | Users |
| `/admin/users/:id` | User detail |
| `/admin/finance` | Finance & subscriptions |
| `/admin/activity` | Activity logs |
| `/admin/content` | CMS announcements |
| `/admin/support` | Support / transactions |
| `/admin/settings` | System controls |

### 7.5 Fallback

| Path | Screen |
| --- | --- |
| `*` | Not Found (404) |

**Note:** Weekly and monthly planner page components exist under `src/pages/private/user/planng/`, but their routes are currently not registered in the router. Daily planner is the active planning surface.

---

## 8. Authentication & security

### 8.1 Auth methods

1. **Email / password** — Backend auth APIs (`/api/v1/auth/*`)
2. **Google** — Firebase client sign-in → `idToken` → `POST /api/v1/auth/google`
3. **OTP** — Registration verification and password reset

### 8.2 Session model

| Item | Storage | Key |
| --- | --- | --- |
| Access JWT | Cookie (`js-cookie`) | `auth_token` |
| User profile snapshot | `localStorage` | `auth_user` |

Cookie behavior (as implemented):

- Expiry: 7 days
- `SameSite=Lax`
- `Secure` flag when served over HTTPS

### 8.3 Route protection

`ProtectedRoute` enforces:

- Unauthenticated users → redirect to `/login`
- `requiredRole="admin"` → non-admins redirected to `/dashboard`
- `requiredRole="user"` → admins redirected to `/admin/dashboard`

Role values are compared in uppercase (`ADMIN`, etc.).

### 8.4 HTTP security behavior

Axios interceptor (`src/services/axiosInstance.js`):

- Attaches `Authorization: Bearer <token>` on authenticated requests
- On non-public `401` responses: clears session and redirects to `/login`

### 8.5 Firebase usage boundary

Firebase is used **only** for Google Authentication on the client:

- Config loaded from `VITE_FIREBASE_*` via `src/config/env.js`
- Initialized lazily in `src/config/firebase.js`
- Backend must verify ID tokens against the **same Firebase project** configured in the frontend

### 8.6 Secrets policy

- `.env` is excluded from version control (`.gitignore`)
- Never commit production secrets or Firebase private keys to the frontend repository
- Frontend Firebase web config is public-by-design; security relies on Firebase console restrictions + backend token verification

---

## 9. State management

Redux store: `src/features/store.js`

| Store key | Domain |
| --- | --- |
| `auth` | Authentication session |
| `profile` | User profile editing |
| `user` / `users` | User domain / admin user ops |
| `payments` / `subscription` | Billing |
| `referral` | Waitlist / referrals |
| `dashboard` | Dashboard aggregates |
| `goals` / `habits` / `tasks` / `planner` | Focus & planning boards |
| `aiChat` | AI Coach conversations |
| `notifications` | Notifications |
| `activityLog` | Activity timeline |
| `theme` | Theme preference |
| `products` | Legacy/demo slice (not a live product catalog) |
| `adminActivityLog` | Admin activity |

Pattern: feature folders typically include `*Slice.js`, `*API.js`, and mappers where needed.

---

## 10. API integration

### 10.1 Client configuration

| Setting | Source |
| --- | --- |
| Base URL | `VITE_API_BASE_URL` → `ENV.API_BASE_URL` → Axios |
| Timeout | 10s (development) / 5s (production) |
| Credentials | `WITH_CREDENTIALS: false` (Bearer token auth) |

Core files:

- `src/services/axiosInstance.js`
- `src/services/httpMethods.js`
- `src/services/httpEndpoint.js`

### 10.2 Primary API surface (frontend consumption)

| Domain | Example endpoints |
| --- | --- |
| Auth | `/api/v1/auth/login`, `register`, `google`, `verify-otp`, `forgot-password`, `set-new-password`, `resend-otp` |
| Profile | `/api/v1/auth/profile`, `/api/v1/auth/change-password` |
| Payments | `/api/v1/payments/create-checkout`, `cancel-subscription`, `subscription-status`, `history` |
| Dashboard | `/api/v1/users/dashboard` |
| Goals / Habits / Tasks / Planner | `/api/v1/goals|habits|tasks|planner` (+ AI assist endpoints) |
| Onboarding | `/api/v1/onboarding/suggestions`, `/api/v1/onboarding/generate` |
| AI Coach | `/api/v1/ai/conversations`, `/api/v1/ai/chat` |
| Notifications | `/api/v1/notifications` |
| Notification settings | `/api/v1/users/notification-settings` |
| Announcements | `/api/v1/user/announcements` |
| Activity | `/api/v1/users/activity-logs` |
| Waitlist | `/api/v1/auth/join-waitlist` |
| Admin | `/api/v1/admin/users`, `waitlist`, `stats`, `announcements`, `activity-logs` |

Exact request/response contracts are owned by the backend. The frontend maps responses in feature mappers before rendering.

---

## 11. Environment configuration

Create a root `.env` file before build or local development:

```env
VITE_API_BASE_URL=https://<your-api-host>
VITE_APP_NAME=Elyxa

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | Backend API origin |
| `VITE_APP_NAME` | Recommended | Display / app naming |
| `VITE_FIREBASE_*` | Yes (for Google login) | Firebase web app config |

**Important:** Vite embeds `VITE_*` values at **build time**. Changing production environment variables requires a new build and redeploy.

---

## 12. Local development

```bash
npm install
npm run dev
```

Default local URL: `http://localhost:5173`

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server (HMR) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | ESLint on `src` |
| `npm run format` | Prettier formatting |
| `npm run visual-diff` | Optional Figma vs running-page pixel diff |

Visual regression tooling notes: `scripts/README.md`.

Dev server enables `Cross-Origin-Opener-Policy: same-origin-allow-popups` to support Firebase Google popup flows.

---

## 13. Production build & deployment

### 13.1 Build

```bash
# Ensure production .env is present
npm run build
```

Output directory: `dist/`

### 13.2 Hosting model

The application is a static SPA. Deploy the contents of `dist/` to any static host or CDN that:

1. Serves `index.html` for unknown paths (SPA fallback / history API rewrite)
2. Serves assets over HTTPS
3. Uses the production API and Firebase project baked into the build

Examples of suitable hosts: Vercel, Netlify, Cloudflare Pages, S3 + CloudFront, nginx, etc.

### 13.3 SPA rewrite requirement

All deep links (`/user/tasks`, `/admin/users`, etc.) must rewrite to `index.html`. Without this, hard refresh on nested routes returns 404 from the host.

### 13.4 Production checklist

- [ ] Production `.env` points to live API (`VITE_API_BASE_URL`)
- [ ] Firebase web config matches the backend Firebase Admin project (`aud` / project ID)
- [ ] Google provider enabled in Firebase Console for the production domain
- [ ] Authorized domains include `elyxaai.com` (and `www` if used)
- [ ] HTTPS enabled
- [ ] SPA fallback configured
- [ ] CORS on backend allows the production origin
- [ ] Smoke-test: login (email + Google), dashboard load, checkout redirect, one CRUD flow per Goals/Habits/Tasks

---

## 14. Layouts & UI composition

| Layout | File | Responsibility |
| --- | --- | --- |
| Public | `src/components/layout/public/PublicLayout.jsx` | Marketing chrome (navbar/footer) |
| Auth | `src/components/layout/auth/AuthLayout.jsx` | Auth screens wrapper |
| Private (user) | `src/components/layout/private/PrivateLayout.jsx` | Sidebar, navbar, notifications shell |
| Admin | `src/components/layout/admin/AdminLayout.jsx` | Admin navigation and workspace |

Global toast notifications are mounted in `src/App.jsx` via `react-toastify`.

---

## 15. Third-party integrations summary

| Integration | Role in frontend |
| --- | --- |
| Backend REST API | Source of truth for users, plans, AI, billing status |
| Firebase Auth | Google identity + ID token only |
| Hosted checkout URL | Subscription purchase / upgrade |
| Recharts | Admin analytics visualizations |
| GSAP | Marketing and auth motion |
| react-markdown | AI Coach message formatting |

---

## 16. Roles & access model

| Role | Typical landing | Access |
| --- | --- | --- |
| `USER` | `/dashboard` | User product routes |
| `ADMIN` | `/admin/dashboard` | Admin console routes |

Post-login routing also considers:

- Incomplete onboarding → `/onboarding-setup`
- Pending pricing selection → `/checkout/resume`

Implementation reference: `src/features/auth/authRedirect.js`.

---

## 17. Known operational notes (handover)

1. **No in-repo CI/CD pipelines** — deployment is currently a build-and-publish process for `dist/`.
2. **Firebase project alignment** — frontend and backend Firebase projects must match or Google login returns `aud` claim errors.
3. **Weekly / monthly planner** UI files exist but are not exposed in the active router; daily planner is live.
4. **Payment provider details** are intentionally backend-owned; frontend only handles redirect URLs and success/cancel UX.
5. Some historical folder names contain typos (`prublic_*`, `planng`) and are preserved as shipped paths.
6. Package `name` in `package.json` may still show a boilerplate name; product branding in UI/README is Elyxa.

---

## 18. Maintenance guidance

### Adding a new authenticated page

1. Create page under `src/pages/private/...`
2. Register route in `src/router/router.jsx` under the correct layout/guard
3. Add API module / slice under `src/features/` if new domain state is required
4. Wire navigation in the relevant sidebar/navbar

### Changing API base or Firebase project

1. Update `.env`
2. Rebuild (`npm run build`)
3. Redeploy `dist/`
4. Confirm backend Admin SDK and CORS settings match

### Debugging auth failures

1. Confirm token presence (`auth_token` cookie)
2. Inspect network call for `401` and response body
3. For Google login: verify frontend Firebase `projectId` equals backend expected audience
4. Confirm production domain is authorized in Firebase Console

---

## 19. Repository artifacts of record

| Artifact | Path |
| --- | --- |
| Project README | `README.md` |
| This technical document | `docs/TECHNICAL_DOCUMENTATION.md` |
| Visual diff tooling | `scripts/README.md` |
| App entry | `src/main.jsx`, `src/App.jsx` |
| Router | `src/router/router.jsx` |
| Env bridge | `src/config/env.js` |
| Firebase init | `src/config/firebase.js` |
| Redux store | `src/features/store.js` |

---

## 20. Acceptance summary

The Elyxa frontend delivered under this handover includes:

- Production live site at [https://elyxaai.com](https://elyxaai.com)
- Complete public, auth, user, payment, and admin route surfaces described above
- Redux-based feature architecture integrated with the Elyxa backend API
- Google authentication via Firebase ID token exchange
- Subscription checkout handoff to backend-hosted payment flow
- Build pipeline via Vite producing a static `dist/` deployable

For backend contract questions, coordinate with the API team using the endpoint domains listed in Section 10. For environment or deployment questions, use Sections 11–13.

---

**End of document**
