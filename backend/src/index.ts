import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { initDB } from './db';
import eventsRouter from './routes/events';
import bookingsRouter from './routes/bookings';
import usersRouter from './routes/users';
import organizersRouter from './routes/organizers';

const app = express();
const PORT = process.env.PORT || 3001;
const isProd = process.env.NODE_ENV === 'production';

// In dev: allow Vite dev server; in prod: same-origin, no CORS needed
if (!isProd) {
  app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
}

app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/events', eventsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/users', usersRouter);
app.use('/api/organizers', organizersRouter);

// Serve built React frontend in production
if (isProd) {
  const frontendDist = path.join(__dirname, '../../frontend/dist');
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    // React Router catch-all: serve index.html for all non-API routes
    app.get('*', (_req, res) => {
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }
}

// Init DB and start server
initDB();

app.listen(PORT, () => {
  console.log(`🚀 Discover API running on http://localhost:${PORT}`);
});
