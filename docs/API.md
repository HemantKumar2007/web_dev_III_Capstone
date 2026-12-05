# API Documentation

Base URL: `http://localhost:5000/api`  
All request and response bodies use JSON. For protected endpoints send `Authorization: Bearer <JWT>`.

## Health

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health/status |

## Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a customer |
| POST | `/auth/login` | Public | Login and receive JWT |
| GET | `/auth/me` | User | Current authenticated user |
| GET | `/auth/github` | Public | Start GitHub OAuth |
| GET | `/auth/github/callback` | OAuth callback | Complete OAuth and redirect with JWT |

Register body:
```json
{ "name": "Aarav Sharma", "email": "aarav@example.com", "password": "StrongPass123" }
```
Login body:
```json
{ "email": "aarav@example.com", "password": "StrongPass123" }
```

## Shows / Events

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/shows` | Public | List published shows; optional `search`, `city`, `category` query params |
| GET | `/shows/:id` | Public | Get show details |
| POST | `/shows` | Admin | Create a show |
| PATCH | `/shows/:id` | Admin | Update show details |
| DELETE | `/shows/:id` | Admin | Soft-cancel a show |

Create show body:
```json
{
  "title": "Indie Music Night",
  "description": "An evening of live independent music.",
  "category": "Concert",
  "venue": "City Arena",
  "city": "New Delhi",
  "date": "2027-01-20T18:30:00.000Z",
  "price": 799,
  "totalSeats": 120,
  "image": "https://example.com/event.jpg"
}
```

Categories: `Movie`, `Concert`, `Sports`, `Theatre`, `Workshop`, `Other`.

## Bookings

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/bookings/:showId` | User | Book 1–10 tickets |
| GET | `/bookings/mine` | User | List own bookings |
| PATCH | `/bookings/:id/cancel` | Booking owner | Cancel own booking and restore seats |
| GET | `/bookings/admin/all` | Admin | List all bookings |

Booking body:
```json
{ "quantity": 2 }
```

A successful booking returns a unique booking code, quantity, total amount and email delivery status. The show seat count is decremented with a conditional atomic update so concurrent requests cannot oversell the available seat count through this endpoint.

## Socket.IO events

Connect to the application origin. Authenticated clients may pass `{ auth: { token: "<JWT>" } }`.

| Event | Direction | Payload / behavior |
|---|---|---|
| `connection:ready` | Server → client | Connection status and authenticated user (if any) |
| `chat:join` | Client → server | `{ "showId": "<show-id>" }`; authenticated users join that show's room |
| `chat:message` | Client → server | `{ "showId": "<show-id>", "message": "Hello" }` |
| `chat:message` | Server → room | Sanitized message, sender and timestamp |
| `show:seats-updated` | Server → show room | Show ID and updated available seats |
| `show:updated` | Server → clients | Show update/cancellation notice |

Booking and cancellation controllers emit events through Node.js `EventEmitter`; the Socket.IO service forwards them to connected clients.

## Common status codes

- `200` successful read/update/action
- `201` resource created
- `400` validation error
- `401` missing/invalid/expired JWT or invalid login
- `403` authenticated user lacks admin permission
- `404` resource not found
- `409` email already registered or seats unavailable
- `500` unexpected server error
