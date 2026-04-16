# Discover — Local Event Discovery & Booking Platform

## Setup

**Prerequisites:** Node.js 18+ must be installed.

```powershell
# From project root (Windows cmd / PowerShell)
cd C:\Users\JainY\Downloads\DiscPlatform

# Install all dependencies
npm install --prefix backend
npm install --prefix frontend

# Run both servers together
npm install          # installs concurrently
npm run dev          # starts backend (port 3001) + frontend (port 5173)
```

Or run them separately in two terminals:

```powershell
# Terminal 1 — Backend API
cd backend
npm install
npm run dev        # → http://localhost:3001

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev        # → http://localhost:5173
```

## Features

- Event discovery with zone/category/date filters (Bangalore & Chennai)
- In-app ticket booking with UPI / Card / Wallet
- Group booking with attendee management
- 5% convenience fee, transparent at checkout
- E-ticket with unique code (DSC-XXXXXXXX)
- Organizer self-serve listing + real-time dashboard
- Multilingual UI: English, हिंदी, தமிழ்
- 15 seeded events pre-loaded on first run
