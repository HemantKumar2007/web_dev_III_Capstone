# Manual End-to-End Test Plan

1. Start MongoDB, run `npm run seed`, then `npm run dev`.
2. Open `/api/health` and confirm `{ "status": "ok" ... }`.
3. Register a normal user and log in; confirm the greeting appears.
4. Log in as the seeded admin (`admin@showtime.demo` / `Admin@12345`), create an event from the admin panel, and confirm it appears in Explore.
5. Log in as a normal user, book two tickets, and verify the booking code appears under My bookings.
6. Confirm available seats decrease. Open the same show in a second browser session and verify the live seat count changes via Socket.IO.
7. Cancel the booking and verify seats are restored.
8. Configure SMTP and make a booking; verify the confirmation email arrives. Without SMTP, verify server console demo message.
9. Configure GitHub OAuth credentials and test Continue with GitHub.
10. Confirm a normal user receives HTTP 403 for admin-only `POST /api/shows`; confirm admin can create/update/cancel shows.

Use Postman or Thunder Client for API checks. Keep screenshots of your own results in `docs/screenshots/`.
