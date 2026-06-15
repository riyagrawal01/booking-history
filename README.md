# 🌾 Booking History Viewer

A full-stack web app that lets farmers view their cold-storage booking history with filtering, sorting, and pagination.

---

## Project Structure

```
booking-viewer/
├── backend/                  ← Node.js + Express + PostgreSQL
│   ├── controllers/
│   │   ├── bookingController.js   ← All booking business logic
│   │   └── farmerController.js
│   ├── middleware/
│   │   └── logger.js
│   ├── models/
│   │   ├── db.js                  ← PostgreSQL connection pool
│   │   └── schema.sql             ← Table definitions (run first!)
│   ├── routes/
│   │   ├── bookingRoutes.js
│   │   └── farmerRoutes.js
│   ├── seed.js                    ← Sample data seeder
│   ├── server.js                  ← Express entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/                 ← React
    ├── public/index.html
    └── src/
        ├── api/bookingApi.js      ← All API calls
        ├── components/
        │   ├── BookingTable.jsx
        │   ├── FilterBar.jsx
        │   ├── Pagination.jsx
        │   └── StatsCards.jsx
        ├── pages/MyBookings.jsx   ← Main page
        ├── App.js
        ├── App.css
        └── index.js
```

---

## Setup Instructions

### 1. PostgreSQL Database

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE booking_db;"

# Run the schema
psql -U postgres -d booking_db -f backend/models/schema.sql
```

### 2. Backend

```bash
cd backend

# Install dependencies
npm install

# Create your .env file from the example
cp .env.example .env
# Edit .env and set your DB_PASSWORD and other values

# Seed sample data (optional but recommended for testing)
node seed.js

# Start the server
npm run dev       # development (with nodemon)
# OR
npm start         # production
```

Server runs on **http://localhost:5000**

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the React dev server
npm start
```

Frontend runs on **http://localhost:3000**

---

## API Endpoints

| Method | Endpoint                            | Description                              |
|--------|-------------------------------------|------------------------------------------|
| GET    | `/api/health`                       | Health check                             |
| GET    | `/api/farmers`                      | List all farmers                         |
| GET    | `/api/farmers/:id`                  | Get farmer by ID                         |
| GET    | `/api/bookings?farmer_id=1`         | Get bookings (with filters)              |
| GET    | `/api/bookings/stats/:farmerId`     | Summary stats for a farmer               |
| GET    | `/api/bookings/:bookingId`          | Get single booking (e.g. `BK-2024001`)  |

### Query Parameters for `GET /api/bookings`

| Param       | Type    | Default    | Description                              |
|-------------|---------|------------|------------------------------------------|
| `farmer_id` | integer | *required* | Filter by farmer                         |
| `status`    | string  | `all`      | `all` / `active` / `completed` / `cancelled` |
| `sort`      | string  | `latest`   | `latest` or `oldest`                     |
| `page`      | integer | `1`        | Page number                              |
| `limit`     | integer | `10`       | Results per page (max 50)                |

### Example Requests

```bash
# Get Raghav's active bookings sorted latest first
GET /api/bookings?farmer_id=1&status=active&sort=latest

# Get Raghav's completed bookings, page 2
GET /api/bookings?farmer_id=1&status=completed&page=2&limit=5

# Get booking stats
GET /api/bookings/stats/1

# Get single booking
GET /api/bookings/BK-2024001
```

---

## Database Schema

```
farmers
  id, name, email, phone, created_at

cold_storages
  id, name, location, total_slots, price_per_slot, created_at

bookings
  id, booking_id (BK-XXXXXXX), farmer_id → farmers(id),
  cold_storage_id → cold_storages(id),
  slot_number, booking_date, start_date, end_date,
  status (active/completed/cancelled),
  total_amount, notes, created_at, updated_at
```

---

## Features

- ✅ View all bookings in a clean table (Booking ID, Cold Storage, Date, Slot, Status)
- ✅ Filter by status: All / Active / Completed / Cancelled
- ✅ Sort by latest or oldest
- ✅ Pagination (8 results per page)
- ✅ Stats overview cards (total, active, completed, cancelled)
- ✅ "No bookings found" empty state
- ✅ Loading skeletons
- ✅ Error handling with retry
- ✅ Responsive design (mobile-friendly)
- ✅ PostgreSQL relationships (bookings ↔ farmers ↔ cold_storages)
- ✅ Input validation on all API endpoints
