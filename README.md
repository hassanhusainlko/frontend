# TexScript — Frontend

React 18 + Vite single-page app for TexScript's LaTeX typesetting and data analysis services.
Talks to the Django REST API (JWT auth via Djoser/SimpleJWT) and uses Cashfree for payments.

## Stack

- React 18, React Router 7, Redux Toolkit + RTK Query
- Bootstrap 5 (CDN) + custom design tokens in `src/styles/variables.css`
- Cashfree JS SDK (`@cashfreepayments/cashfree-js`)
- Deployed on Vercel (`vercel.json` handles SPA rewrites)

## Getting started

```bash
npm install
cp .env.example .env   # then fill in values
npm run dev            # http://localhost:5173
```

## Environment variables

| Variable             | Required in prod | Description                                     |
| -------------------- | ---------------- | ----------------------------------------------- |
| `VITE_API_URL`       | yes              | Base URL of the Django API, no trailing slash   |
| `VITE_CASHFREE_MODE` | yes              | `sandbox` for testing, `production` for live    |

`npm run build` **fails on purpose** if either is missing, so a misconfigured deploy can never
ship pointing at localhost or taking sandbox payments. In development they fall back to
`http://localhost:8000` and `sandbox`.

`.env` is git-ignored — never commit it. Set the production values in
**Vercel → Project → Settings → Environment Variables**.

## Scripts

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Production build into `dist/`        |
| `npm run preview` | Serve the production build locally   |
| `npm run lint`    | Run ESLint                           |
| `npm test`        | Run the test suite once (Vitest)     |
| `npm run test:watch` | Re-run tests on file changes      |

## Project layout

```
src/
  app/          App shell, store, routes (lazy-loaded), api.js (single RTK Query API)
  config/       env.js (runtime config), site.js (business details, social links, hero stats)
  components/   Layout (Nav, Footer), ErrorBoundary, shared UI (Modal, Spinner, StatusBadge, …)
  constants/    Order statuses / services / priorities — mirror the Django model choices
  features/     One folder per feature: auth, dashboard, orders, payments, profile, legal, …
  hooks/        useFileUploads (XHR uploads with progress), usePageTitle
  services/     Third-party integrations (Cashfree)
  styles/       Design tokens and shared CSS classes
  test/         Test setup and helpers
```

## How auth works

- `POST /auth/jwt/create/` returns a short-lived **access token** (kept in Redux and
  `localStorage`) and sets the **refresh token** as an HttpOnly cookie that JavaScript can't read.
- Every API call goes through `baseQueryWithReauth` (`src/app/api.js`). On a 401 it calls
  `/auth/jwt/refresh/` once (shared by all concurrent requests), retries, and logs the user out
  if the refresh fails.
- Logout calls `/auth/jwt/blacklist/`, clears the token, and resets the whole API cache so no
  data leaks to the next user on the same browser.

All requests use `credentials: "include"`, so the backend must allow credentialed CORS from the
site's origin. See **Backend requirements** below.

## Adding an API endpoint

Add it to the relevant `src/features/<feature>/<feature>Api.js` with `api.injectEndpoints`.
Use the tag types declared in `src/app/api.js` so mutations refresh the right queries.

## Backend requirements

These live in the Django project, not here, but the frontend depends on them:

1. **Refresh cookie must reach the API cross-site.** The site and API are on different
   domains, so the cookie needs `SameSite=None; Secure` — or, better, serve the API from a
   subdomain of the site (e.g. `api.<your-domain>`) so `SameSite=Lax` keeps working and
   browsers that block third-party cookies don't break sessions.
2. **Cookie path must cover logout.** It is currently `/auth/jwt/refresh/`, so the browser never
   sends it to `/auth/jwt/blacklist/` and logout can't revoke it. Use `/auth/jwt/`.
3. **Payments:** `create_payment` should only allow the order's owner, only allow the payment
   type the order is currently waiting for, use a unique Cashfree `order_id` per attempt (so
   retries work), and set `order_meta.return_url` to
   `https://<site>/dashboard/payment/return?order_id=<id>&type=<token|final>`.
   The frontend shows payment status only after the signed webhook updates the order.
4. **CORS:** `CORS_ALLOWED_ORIGINS` must include the production site origin.

## Deployment

`vercel.json` adds security headers and long-term caching for hashed assets. The
Content-Security-Policy ships as **Report-Only**: after deploying, open the site, sign in, and
run a sandbox payment with the browser console open. If there are no CSP violation reports,
rename the header to `Content-Security-Policy` to enforce it. If the API domain changes, update
it in the CSP too.

## Before going live

- Set `VITE_CASHFREE_MODE=production` in Vercel.
- Review the policy text in `src/features/legal/LegalPages.jsx` and fill in contact/social
  details in `src/config/site.js`.
