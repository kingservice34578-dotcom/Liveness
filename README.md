# Liveness Client Portal

A local-first, consent-based client photo capture and subscription-management application.

## Scope and privacy
The client selfie page only opens the camera on the client's own device after explicit permission and lets the client download their own photo. It does not upload or remotely stream camera data. This application does not connect to, automate, impersonate, relay camera input into, or bypass BLS or any other third-party identity/liveness verification process. Applicants must complete official checks themselves.

## Run on Windows (no PostgreSQL required)
1. Install Node.js 20 or newer from https://nodejs.org/en/download/.
2. Extract this repository ZIP to a folder on your PC.
3. Double-click `setup-windows.bat` once and wait for it to finish.
4. Double-click `start-windows.bat` whenever you want to run the app.
5. Open http://localhost:4000/admin.html.
6. Copy the admin token shown by the setup script and paste it into the Admin API token box.
7. Open http://localhost:4000/selfie.html to test the separate local selfie page.

The app uses a local SQLite database file at `prisma/dev.db`. Keep the `.env` file private. Do not upload it to GitHub or share the admin token.

## Admin workflow
- Enter a client name and unique client ID.
- Choose 7 days (PKR 1,500), 1 month (PKR 3,000), or 1 year (PKR 10,000).
- The app creates a pending payment record.
- Contact for payment via WhatsApp: https://wa.me/923375878890.
- Confirm payment manually only after verifying that the money was received. Confirmation activates the subscription.

## Current limitations
This is a local development version, not production-ready. It is accessible only on the computer running it. The selfie page does not upload or share photos, and there are no remote client invitation links yet. Before public deployment, add hardened authentication, rate limiting, audit logs, secure storage and retention/deletion controls, HTTPS, backups, and security testing. Do not use this application as a substitute for official identity or liveness verification.
