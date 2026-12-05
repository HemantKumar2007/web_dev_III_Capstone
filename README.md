# ShowTime — Book My Show Full-Stack Capstone

**Student:** Hemant Kumar  
**Roll No.:** 2501730157  
**Course:** Web Development – III  
**Assignment:** Book My Show — Full Stack Capstone Project

A full-stack event discovery and ticket booking application built to cover all five phases in the supplied capstone brief: backend/database design, authentication and RBAC, show and booking CRUD with email, real-time communication, and deployment/documentation.

## Features

- Express REST API with modular MVC-style controllers, routes, middleware and services.
- MongoDB/Mongoose models for users, shows and bookings.
- Email/password signup and login with bcrypt password hashing and JWT authentication.
- GitHub OAuth login using Passport GitHub strategy.
- Role-based access: users can book/cancel their own tickets; admins can create, edit, cancel shows and view all bookings.
- Show browsing, search, category and city filters.
- Seat-safe booking operation, booking codes, cancellation and seat restoration.
- Booking confirmation email through Nodemailer (SMTP); logs a clear demo message when SMTP is not configured.
- Socket.IO live seat availability updates and authenticated event-room chat.
- Node.js EventEmitter event bus connects booking/show events to Socket.IO.
- Responsive frontend served by Express.
- Seed script, API documentation, deployment configuration and environment template.

## Requirements

- Node.js 18.17+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- Git (optional, for repository submission)

## Run locally in VS Code

1. Extract this ZIP and open the `bookmyshow-capstone` folder in VS Code.
2. Open the integrated terminal in that folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell use `Copy-Item .env.example .env`.

5. Edit `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. For GitHub OAuth and real email, follow the configuration notes below. Never commit `.env`.
6. Start MongoDB, then add sample data:

   ```bash
   npm run seed
   ```

7. Start the application:

   ```bash
   npm run dev
   ```

8. Open **http://localhost:5000**.

### Demo admin

- Email: `admin@showtime.demo`
- Password: `Admin@12345`

The seed script creates this admin account if it does not exist. Change the password and remove demo credentials before any public deployment. Register a normal account to test the customer flow.

## Configure GitHub OAuth

1. In GitHub, open **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Set Homepage URL to `http://localhost:5000`.
3. Set Authorization callback URL to `http://localhost:5000/api/auth/github/callback`.
4. Copy the Client ID and generate a Client Secret into `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in `.env`.
5. Ensure the GitHub account has a public/verified email available to the OAuth application. The application uses the email to associate the account.

Without these credentials, the GitHub sign-in link is present but the OAuth flow cannot complete. This is expected until configured.

## Configure email notifications

For Gmail, enable 2-Step Verification and create an App Password. Put the SMTP username and App Password in `EMAIL_USER` and `EMAIL_PASS`. Keep `EMAIL_PASS` private. If SMTP is not configured, bookings still work and the server logs a demo confirmation instead of sending a real email.

## Promote a user to admin

Register normally, then in MongoDB Compass or `mongosh`, update that user's role:

```javascript
use bookmyshow_capstone
db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "admin" } })
```

Log out and log in again so the new role is reflected in the JWT.

## API documentation

See [`docs/API.md`](docs/API.md) for endpoints, request bodies and authorization. Health check: `GET /api/health`.

## Deployment

A Render blueprint is included as `render.yaml`. Create a MongoDB Atlas database, create a Render Web Service from your GitHub repository, set all environment variables in Render, and deploy. For production, set:

- `NODE_ENV=production`
- `CLIENT_URL` to the deployed app origin
- `MONGODB_URI` to the Atlas connection string
- `JWT_SECRET` to a unique long random secret
- GitHub callback URL to `https://YOUR-DOMAIN/api/auth/github/callback`
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`

**Deployment link:** Add the real URL after you deploy. A live URL cannot be generated from this ZIP because it requires your GitHub, MongoDB Atlas and hosting accounts/credentials. Do not submit a fake deployment URL.

## Assignment evidence checklist

- [x] Phase 1 — REST API structure, Mongoose schemas, MVC folder structure and base server.
- [x] Phase 2 — bcrypt, JWT, GitHub OAuth integration points, protected routes and RBAC.
- [x] Phase 3 — show CRUD, booking/cancellation logic and Nodemailer email integration.
- [x] Phase 4 — EventEmitter, Socket.IO chat and live seat updates.
- [x] Phase 5 — API documentation, GitHub-ready project, Render configuration and demo seed data.
- [ ] Add your own screenshots after running the application and testing it.
- [ ] Push to your GitHub repository and paste the real repository URL into your submission.
- [ ] Deploy and paste the real deployment URL into your submission.

The last three are account-specific submission evidence and must be completed from your accounts; they are not fabricated in this project.

## Important for viva

Be prepared to explain the request path (`route → auth middleware → controller → Mongoose model → response`), JWT verification, admin middleware, the conditional seat decrement, booking cancellation/seat restoration, EventEmitter-to-Socket.IO event flow, and SMTP configuration.
