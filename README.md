# EventHive – Event & Ticket Booking API

## 📌 Project Overview

EventHive is a modular backend REST API built with Express 5, TypeScript, and PostgreSQL (`pg`). It provides **10 public and protected APIs** for community event management and ticket booking:

- Users can **sign up** and **log in** as an `attendee` or an `organizer`.
- **Attendees** can browse and search all events, view single event details, book tickets, view their booking history, and cancel their own bookings.
- **Organizers** can create, update, and delete their own events, and can also book tickets for events created by other organizers (but not their own).

---

## 🔗 Projects and Interview Video Links

- **Live Deployment:** [EventHive Live API (Vercel)](https://event-hive-sage.vercel.app/)
- **Interview Video:** [Watch Technical Interview Video (YouTube)](https://youtu.be/fZF2ljty03s)

---

## 🛠️ Tech Stack

- **Runtime:** Node.js (v24.x)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5
- **Database:** PostgreSQL (`pg.Pool`)
- **Authentication:** `jsonwebtoken` (JWT) + `bcrypt`
- **Validation:** Zod

---

## ⚙️ Setup Instructions

1. **Clone the repository**

   ```bash
   git clone https://github.com/mohiqudraty/event-hive
   cd event-hive
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables ([`.env.example`](.env.example))**
   Create a `.env` file in the root directory based on [`.env.example`](.env.example):

   ```env
   PORT=5000
   DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
   JWT_SECRET=jwt_secret_here
   JWT_EXPIRES_IN=7d
   ```

4. **Run the server**

   ```bash
   # Development
   npm run dev

   # Production build & start
   npm run build
   npm start
   ```

---

## 🌐 API Documentation (`/api/v1`)

### 1. Authentication APIs _(2 Public APIs)_

#### `POST /api/v1/auth/signup` — **Public**

Register a new account as `organizer` or `attendee`.

> **Note:** If `role` is omitted, the user is automatically registered as `attendee`.

```json
{
  "name": "Organizer",
  "email": "organizer@eventhive.com",
  "password": "password",
  "role": "organizer"
}
```

#### `POST /api/v1/auth/login` — **Public**

Log in with email and password to receive a JWT token.

```json
{
  "email": "organizer@eventhive.com",
  "password": "password"
}
```

---

### 2. Events APIs _(2 Public, 3 Protected)_

#### `GET /api/v1/events` — **Public**

Get all events (newest first). Supports optional search on title or description:
`GET /api/v1/events?search=TypeScript`

#### `GET /api/v1/events/:id` — **Public**

Get a single event by ID (pass `id` in URL params), including organizer details.

#### `POST /api/v1/events` — **Protected (`organizer` only)**

Create a new event (`available_seats` starts equal to `total_seats`).

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

#### `PATCH /api/v1/events/:id` — **Protected (`organizer` owner only)**

Update one or more fields of your own event (pass `id` in URL params and fields to update in the JSON body). Recalculates `available_seats` if `total_seats` changes.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

#### `DELETE /api/v1/events/:id` — **Protected (`organizer` owner only)**

Delete your own event by passing `id` in URL params (blocked with `400` if confirmed bookings exist).

---

### 3. Bookings APIs _(3 Protected APIs)_

#### `POST /api/v1/bookings` — **Protected (`attendee` or `organizer`)**

Book tickets for an event (organizers cannot book their own events).

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

#### `GET /api/v1/bookings` — **Protected (Authenticated user)**

Get the logged-in user's own booking history (newest first).

#### `PATCH /api/v1/bookings/:id/cancel` — **Protected (Booking owner)**

Cancel your own booking by passing the booking `id` in URL params (restores `available_seats`).

---

### 🔐 Common Rules for Protected Routes

- All **Protected** endpoints require the JWT token from login in the `Authorization` header:
  - `Authorization: Bearer <JWT_TOKEN>` **or** `Authorization: <JWT_TOKEN>`
- For **`PATCH`** routes, send the fields you want to update in the JSON request body.
- For **`:id`** routes (`GET`, `PATCH`, `DELETE`), pass the target resource ID in the URL parameters.
