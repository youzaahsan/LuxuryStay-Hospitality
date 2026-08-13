import { Router, Response } from 'express';
import { Feedback } from '../models/Feedback.js';
import { Guest } from '../models/Guest.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';

const router = Router();

// Get feedback list
router.get('/', async (req, res: Response) => {
  try {
    const { status, rating } = req.query;
    const query: any = {};

    if (status) query.status = status;
    if (rating) query.overallRating = Number(rating);

    const feedbacks = await Feedback.find(query)
      .populate('guest')
      .populate('reservation')
      .sort({ createdAt: -1 });

    res.json(feedbacks);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get feedback rating metrics
router.get('/metrics', async (req, res: Response) => {
  try {
    const feedbacks = await Feedback.find({ status: 'PUBLISHED' });
    if (feedbacks.length === 0) {
      res.json({
        total: 0,
        averageOverall: 5,
        averageService: 5,
        averageCleanliness: 5,
        averageRoom: 5,
        averageStaff: 5,
        ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      });
      return;
    }

    const total = feedbacks.length;
    const sumOverall = feedbacks.reduce((acc, curr) => acc + curr.overallRating, 0);
    const sumService = feedbacks.reduce((acc, curr) => acc + (curr.serviceRating || 5), 0);
    const sumCleanliness = feedbacks.reduce((acc, curr) => acc + (curr.cleanlinessRating || 5), 0);
    const sumRoom = feedbacks.reduce((acc, curr) => acc + (curr.roomRating || 5), 0);
    const sumStaff = feedbacks.reduce((acc, curr) => acc + (curr.staffRating || 5), 0);

    const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    feedbacks.forEach((f) => {
      const rounded = Math.min(5, Math.max(1, Math.round(f.overallRating))) as 1 | 2 | 3 | 4 | 5;
      ratingBreakdown[rounded] = (ratingBreakdown[rounded] || 0) + 1;
    });

    res.json({
      total,
      averageOverall: Number((sumOverall / total).toFixed(1)),
      averageService: Number((sumService / total).toFixed(1)),
      averageCleanliness: Number((sumCleanliness / total).toFixed(1)),
      averageRoom: Number((sumRoom / total).toFixed(1)),
      averageStaff: Number((sumStaff / total).toFixed(1)),
      ratingBreakdown,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Submit Feedback (Guest)
router.post('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      overallRating,
      serviceRating,
      cleanlinessRating,
      roomRating,
      staffRating,
      comments,
      reservationId,
    } = req.body;

    if (!overallRating || !comments) {
      res.status(400).json({ error: 'Overall rating and comments are required.' });
      return;
    }

    let guest = await Guest.findOne({ user: req.user!._id });
    if (!guest) {
      guest = await Guest.create({
        user: req.user!._id,
        fullName: req.user!.name,
        email: req.user!.email,
        phone: req.user!.phone || '',
      });
    }

    const count = await Feedback.countDocuments();
    const feedbackId = `FBK-${Date.now().toString().slice(-5)}-${count + 1}`;

    const feedback = await Feedback.create({
      feedbackId,
      guest: guest._id,
      reservation: reservationId || undefined,
      overallRating: Number(overallRating),
      serviceRating: Number(serviceRating) || 5,
      cleanlinessRating: Number(cleanlinessRating) || 5,
      roomRating: Number(roomRating) || 5,
      staffRating: Number(staffRating) || 5,
      comments,
      status: 'PUBLISHED',
    });

    await Notification.create({
      recipientRole: 'MANAGER',
      title: 'New Guest Feedback Received',
      message: `${guest.fullName} rated stay ${overallRating}/5 stars.`,
      type: 'FEEDBACK',
    });

    const populated = await Feedback.findById(feedback._id).populate('guest');

    res.status(201).json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Respond to feedback (Admin / Manager)
router.put('/:id/response', verifyToken, authorizeRoles('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const { response } = req.body;
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      res.status(404).json({ error: 'Feedback record not found.' });
      return;
    }

    feedback.response = response || '';
    await feedback.save();

    res.json(feedback);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
