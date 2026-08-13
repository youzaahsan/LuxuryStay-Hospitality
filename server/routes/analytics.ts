import { Router, Response } from 'express';
import { Invoice } from '../models/Invoice.js';
import { Reservation } from '../models/Reservation.js';
import { Room } from '../models/Room.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { Feedback } from '../models/Feedback.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Dashboard & Analytics charts data (Admin, Manager)
router.get('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const { range } = req.query; // '7days', '30days', 'month', 'year'

    let days = 30;
    if (range === '7days') days = 7;
    if (range === 'year') days = 365;

    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // 1. Revenue & Booking Trend (Grouped by Date)
    const paidInvoices = await Invoice.find({
      invoiceDate: { $gte: startDate },
      paymentStatus: 'PAID',
    }).sort({ invoiceDate: 1 });

    const revenueByDateMap: Record<string, number> = {};
    paidInvoices.forEach((inv) => {
      const dateStr = new Date(inv.invoiceDate).toISOString().split('T')[0];
      revenueByDateMap[dateStr] = (revenueByDateMap[dateStr] || 0) + inv.totalAmount;
    });

    const reservations = await Reservation.find({
      createdAt: { $gte: startDate },
    }).sort({ createdAt: 1 });

    const bookingsByDateMap: Record<string, number> = {};
    reservations.forEach((r: any) => {
      const dateStr = new Date(r.createdAt || r.checkInDate).toISOString().split('T')[0];
      bookingsByDateMap[dateStr] = (bookingsByDateMap[dateStr] || 0) + 1;
    });

    // Generate merged daily series
    const trendData = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      trendData.push({
        date: dateStr,
        label,
        revenue: revenueByDateMap[dateStr] || 0,
        bookings: bookingsByDateMap[dateStr] || 0,
      });
    }

    // 2. Room Status Breakdown
    const roomStatusData = await Room.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$status', value: { $sum: 1 } } },
    ]);

    // 3. Service Category Revenue
    const serviceRequests = await ServiceRequest.find({
      createdAt: { $gte: startDate },
      status: 'COMPLETED',
    }).populate('service');

    const serviceCategoryMap: Record<string, number> = {};
    serviceRequests.forEach((sr: any) => {
      const cat = sr.service?.category || 'OTHER';
      serviceCategoryMap[cat] = (serviceCategoryMap[cat] || 0) + sr.totalPrice;
    });

    const serviceRevenueData = Object.keys(serviceCategoryMap).map((cat) => ({
      category: cat.replace('_', ' '),
      revenue: serviceCategoryMap[cat],
    }));

    // 4. Feedback Ratings Breakdown
    const feedbacks = await Feedback.find({ status: 'PUBLISHED' });
    const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    feedbacks.forEach((f) => {
      const r = Math.min(5, Math.max(1, Math.round(f.overallRating))) as 1 | 2 | 3 | 4 | 5;
      ratingCounts[r] = (ratingCounts[r] || 0) + 1;
    });

    res.json({
      trendData,
      roomStatusData: roomStatusData.map((item) => ({ name: item._id, count: item.value })),
      serviceRevenueData,
      ratingData: [
        { rating: '5 Stars', count: ratingCounts[5] },
        { rating: '4 Stars', count: ratingCounts[4] },
        { rating: '3 Stars', count: ratingCounts[3] },
        { rating: '2 Stars', count: ratingCounts[2] },
        { rating: '1 Star', count: ratingCounts[1] },
      ],
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
