import { Router, Response } from 'express';
import { Payment } from '../models/Payment.js';
import { Guest } from '../models/Guest.js';
import { verifyToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get payment list
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const query: any = {};

    if (req.user!.role === 'GUEST') {
      const guest = await Guest.findOne({ user: req.user!._id });
      if (!guest) {
        res.json([]);
        return;
      }
      query.guest = guest._id;
    }

    const payments = await Payment.find(query)
      .populate('guest')
      .populate('reservation')
      .populate('invoice')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
