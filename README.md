# Nexorithm Frontend

Polished React/Vite frontend for the Nexorithm FastAPI backend.

## Setup

```bash
npm install
copy .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to your backend URL. By default the app calls `http://localhost:8000`.

## Features

- Auth screens for sign up, OTP verification, OTP resend, sign in, forgot password, and reset password.
- Token storage and protected app routes.
- Dashboard for the Nexorithm practice workflow.
- Interview Lab wired to `POST /interview`.
- API Status page wired to `GET /health` and `GET /ready`.

## Verification

```bash
npm run lint
npm run build
```
