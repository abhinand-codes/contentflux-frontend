<div align="center">

# ContentFlux UI

**Vue 3 frontend for ContentFlux: an admin console for managing blogs and a reader feed that separates new from already-read posts.**

[![CI](https://github.com/abhinand-codes/contentflux-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/abhinand-codes/contentflux-frontend/actions/workflows/ci.yml)
![Vue](https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Pinia](https://img.shields.io/badge/State-Pinia-FFD859?style=flat-square)

API: [contentflux-backend](https://github.com/abhinand-codes/contentflux-backend) (Laravel 12)

</div>

## Features

- **Two experiences, one app:** `AdminLayout` for admins and `UserLayout` for readers, chosen by role after login.
- **Admin:** dashboard, blog list, create and edit views, and a confirm modal for destructive actions.
- **Reader:** feed of unseen blogs, a "seen" history, and a blog detail view that records the view.
- **Route guards** (`router/guards.js`) keep each role in its own area.
- **Pinia stores** for auth and toast notifications; a shared Axios client in `src/api/http.js`.

## Run locally

Requires Node 20.19+ or 22.12+ and the API running locally.

```bash
git clone https://github.com/abhinand-codes/contentflux-frontend.git
cd contentflux-frontend
npm install
npm run dev
```

Point `src/api/http.js` at your API base URL if it isn't the default.

## Tests

```bash
npm test
```

21 Vitest tests cover the route guards (who gets redirected where, by role), the auth store (login, logout, session restore from `localStorage`) and the API client (bearer token, 401 handling). CI runs the tests and a production build on every push.

## Roadmap

- Remove leftover Vue starter components
- Component tests for the views and e2e tests for the login-to-feed flow
