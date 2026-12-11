# AL-KARIM-RESTAURANT
Kolkata Indian & Mughlai Restaurant web application (AngularJS 1.5 + UI-Router frontend, Node.js + Express backend, MongoDB Atlas database).

## Features
- **First-Page Login Gate:** User Login (default) and Admin Login (side option) backed by JWT authentication and bcrypt password hashing.
- **Authentic Indian Menu:** Kolkata Biryani & Pulao, Mughlai & Curries, Tandoor & Kebabs, Breads & Parathas, Kolkata Specials, and Desserts & Drinks stored in MongoDB Atlas with INR (₹) pricing.
- **Kolkata Branch Details:** Clock Tower, Lake Town, Sreebhumi Road, Kolkata - 700048, West Bengal | `+91 82103 59000`.
- **Admin Dashboard:** Manage Indian dish prices, availability, add new dishes, reset defaults, and view placed customer orders from MongoDB Atlas.

## Demo Credentials (Auto-Seeded on Startup)
- **User Login:** `user@alkarim.in` / `user123` (or register a new user account)
- **Admin Login:** `admin@alkarim.in` / `admin123`

## Project Structure
- `client/` — AngularJS 1.5 + UI-Router frontend (`index.html`, `src/`, `css/`, `images/`, `lib/`, `fonts/`)
- `server/` — Node.js + Express backend & MongoDB Atlas database layer (`index.js`, `config/`, `models/`, `routes/`, `middleware/`, `seed/`)

## Setup & Run
1. Copy `.env.example` to `.env` and add your MongoDB Atlas connection string:
   ```bash
   cp .env.example .env
   ```
   Set `MONGODB_URI` and `JWT_SECRET` inside `.env`.

2. Install dependencies and start the server:
   ```bash
   npm install
   npm start
   ```
   The server connects to MongoDB Atlas, seeds default categories/dishes/accounts if empty, and serves both the API (`/api/*`) and AngularJS frontend on `http://localhost:3000`.
