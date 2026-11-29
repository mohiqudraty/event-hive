# EventHive – Event & Ticket Booking API

A modular, TypeScript-based REST API for managing community events, ticket bookings with seat-count inventory, and role-based access control (`attendee` and `organizer`), built with Express 5 and raw PostgreSQL (`pg`).

## 🔗 Submission Links

- **Live Deployment URL:** `<YOUR_LIVE_URL>`
- **GitHub Repository:** `<YOUR_GITHUB_REPO_URL>`
- **Technical Interview Video:** `<YOUR_INTERVIEW_VIDEO_URL>`

---

## 🛠️ Tech Stack

- **Runtime:** Node.js (v24.x)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5
- **Database:** PostgreSQL (`pg.Pool` with parameterized raw SQL, no ORM)
- **Authentication:** `jsonwebtoken` (JWT) + `bcrypt`
- **Validation:** Zod (`validate` middleware)

---

## ⚙️ Local Setup

1. **Clone the repository**
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   cd event-hive
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   ```

4. **Run the server**
   - Development: `npm run dev`
   - Production build & start:
     ```bash
     npm run build
     npm start
     ```

---

## 🌐 API Endpoints (`/api/v1`)

> Protected routes accept both `Authorization: Bearer <token>` and `Authorization: <token>`.

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` default, or `organizer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT token |

### Events
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/events` | Organizer | Create a new event (`available_seats = total_seats`) |
| `GET` | `/api/v1/events` | Public | Get all events (optional `?search=` query) |
| `GET` | `/api/v1/events/:id` | Public | Get a single event with organizer details |
| `PATCH` | `/api/v1/events/:id` | Event Organizer | Update event fields & recalculate `available_seats` |
| `DELETE` | `/api/v1/events/:id` | Event Organizer | Delete event (blocked if confirmed bookings exist) |

### Bookings
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets for an event (organizers cannot book own events) |
| `GET` | `/api/v1/bookings` | Authenticated | Get logged-in user's bookings (newest first) |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel a booking and restore `available_seats` |

---

## 📝 Sample Requests

### Signup (`POST /api/v1/auth/signup`)
```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

### Create Event (`POST /api/v1/events`)
```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

### Book Tickets (`POST /api/v1/bookings`)
```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```
