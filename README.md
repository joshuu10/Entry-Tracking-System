# Entry Tracking System

Enterprise-grade Entry Tracking System for QR-based member entry monitoring.

## Tech Stack

- Backend: Laravel 13, MySQL, Sanctum, Spatie Permission
- Frontend: React + TypeScript (Vite), Material UI, React Router, TanStack Query, Axios
- Reporting/Export: DOMPDF, Laravel Excel (XLSX/CSV)
- QR: `simplesoftwareio/simple-qrcode`, `html5-qrcode`

## Project Structure

- `backend/` Laravel REST API
- `frontend/` React SPA

## Features

- Role-based access (`super_admin`, `admin`, `accountant`)
- Secure authentication with Sanctum tokens
- User/member/department/position/scan-point management
- Badge generation, QR generation, print and bulk print
- Scan validation and recording with daily limit enforcement
- Dashboard, reports, charts, filterable logs
- Export support (PDF, Excel, CSV)
- Activity logging for key system actions

## Prerequisites

- PHP 8.3+
- Composer 2.8+
- Node.js 22+
- MySQL 8+

## Backend Setup

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
```

Update `.env` database values:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=entry_tracking_system
DB_USERNAME=root
DB_PASSWORD=
```

Then run:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Backend runs at `http://127.0.0.1:8000`.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://127.0.0.1:5173` by default.

Set API base URL in frontend environment:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

## Demo Credentials

- Super Admin: `superadmin@entry.local` / `Password123!`
- Admin: `admin@entry.local` / `Password123!`
- Accountant: `accountant@entry.local` / `Password123!`

## API Overview

Main groups:

- Auth: `/api/login`, `/api/logout`, `/api/forgot-password`, `/api/reset-password`, `/api/me`
- Users: `/api/users`, `/api/users/{id}/status`
- Members: `/api/members`, `/api/members/{id}/status`, `/api/members/{id}/badge`
- Departments/Positions/Scan Points: CRUD endpoints
- Badges: generation, print, bulk-print, PDF download
- Scan Settings: limit configuration endpoints
- Scans: validate, record, history
- Reports: dashboard, scans, members, charts, export endpoints

## Running Tests

Backend:

```bash
cd backend
php artisan test
vendor/bin/pint
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Common Troubleshooting

- `SQLSTATE[HY000] [1049] Unknown database`: create the DB in MySQL first.
- `Class not found` after code changes: run `composer dump-autoload`.
- Missing badge/logo files: run `php artisan storage:link`.
- CORS/auth issues: verify frontend `VITE_API_BASE_URL` and backend CORS config.

## Deployment Notes

- Backend: configure production `.env`, queue worker, cache/config optimization.
- Frontend: build with `npm run build` and deploy static `dist/`.
- Use HTTPS in production and secure `SANCTUM_STATEFUL_DOMAINS`/cookie settings if switching to cookie auth.
