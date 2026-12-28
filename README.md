# Liveness Client Portal

A consent-based client selfie collection and subscription-management starter project.

## Important scope
This project can collect a selfie directly from the client, with their informed consent, for an independent workflow. It does **not** connect to, impersonate, automate, relay camera input into, or bypass BLS or any other third-party identity/liveness verification system. Applicants must complete official identity checks themselves using the official provider's approved process.

## Current phase
- A responsive admin dashboard is available at `/admin.html` when the API server is running.
- Admin can create a client with a unique client ID, select a subscription, and create a pending payment record.
- Admin can manually confirm a payment; confirmation activates the subscription and sets its expiry.

## Planned modules
- Hardened admin authentication and audit logging
- Manual payment confirmation
- Client-owned browser camera capture with explicit consent
- Time-limited capture links
- API + PostgreSQL/Prisma backend
- Optional Android companion app in a later phase

## Subscription plans
- 7 days — PKR 1,500
- 30 days — PKR 3,000
- 365 days — PKR 10,000

Payments are confirmed manually by an administrator. Opening WhatsApp never activates a subscription automatically.

## Local setup
1. Install Node.js 20+ and PostgreSQL.
2. Copy `.env.example` to `.env` and set a strong `ADMIN_TOKEN` and database URL.
3. Run `npm install`.
4. Run `npm run db:generate` and `npm run db:push`.
5. Run `npm run dev`.

This is an early scaffold, not production-ready. Before public deployment, add hardened admin authentication, rate limiting, audit logs, secure upload storage, retention/deletion controls, HTTPS, backups, and security testing.
