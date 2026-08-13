import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

import { connectDB } from './server/db.js';
import { seedDatabase } from './server/seed.js';

import authRoutes from './server/routes/auth.js';
import userRoutes from './server/routes/users.js';
import staffRoutes from './server/routes/staff.js';
import guestRoutes from './server/routes/guests.js';
import roomTypeRoutes from './server/routes/roomTypes.js';
import roomRoutes from './server/routes/rooms.js';
import reservationRoutes from './server/routes/reservations.js';
import checkinRoutes from './server/routes/checkin.js';
import checkoutRoutes from './server/routes/checkout.js';
import invoiceRoutes from './server/routes/invoices.js';
import paymentRoutes from './server/routes/payments.js';
import serviceRoutes from './server/routes/services.js';
import serviceRequestRoutes from './server/routes/serviceRequests.js';
import housekeepingRoutes from './server/routes/housekeeping.js';
import maintenanceRoutes from './server/routes/maintenance.js';
import feedbackRoutes from './server/routes/feedback.js';
import notificationRoutes from './server/routes/notifications.js';
import reportRoutes from './server/routes/reports.js';
import analyticsRoutes from './server/routes/analytics.js';
import settingRoutes from './server/routes/settings.js';
import activityLogRoutes from './server/routes/activityLogs.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middlewares
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Connect to DB and auto-seed if empty
  try {
    await connectDB();
    await seedDatabase();
  } catch (err) {
    console.error('Database connection/seeding failed:', err);
  }

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'LuxuryStay Hospitality API', timestamp: new Date() });
  });

  // Re-seed trigger API
  app.post('/api/seed', async (req, res) => {
    try {
      await seedDatabase();
      res.json({ message: 'Database seeded successfully.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Register REST API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/staff', staffRoutes);
  app.use('/api/guests', guestRoutes);
  app.use('/api/room-types', roomTypeRoutes);
  app.use('/api/rooms', roomRoutes);
  app.use('/api/reservations', reservationRoutes);
  app.use('/api/checkin', checkinRoutes);
  app.use('/api/checkout', checkoutRoutes);
  app.use('/api/invoices', invoiceRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/service-requests', serviceRequestRoutes);
  app.use('/api/housekeeping', housekeepingRoutes);
  app.use('/api/maintenance', maintenanceRoutes);
  app.use('/api/feedback', feedbackRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/settings', settingRoutes);
  app.use('/api/activity-logs', activityLogRoutes);

  // Vite Middleware or Static Assets serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LuxuryStay Express Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
