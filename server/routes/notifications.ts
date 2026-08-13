import { Router, Response } from 'express';
import { Notification } from '../models/Notification.js';
import { verifyToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get notifications for logged in user
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const role = req.user!.role;
    const userId = req.user!._id;

    const notifications = await Notification.find({
      $or: [
        { recipientRole: 'ALL' },
        { recipientRole: role },
        { recipientUser: userId },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({ unreadCount, notifications });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Mark notification as read
router.put('/:id/read', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }

    notification.isRead = true;
    await notification.save();

    res.json({ message: 'Marked as read', notification });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Mark all as read for user
router.put('/read-all', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const role = req.user!.role;
    const userId = req.user!._id;

    await Notification.updateMany(
      {
        isRead: false,
        $or: [
          { recipientRole: 'ALL' },
          { recipientRole: role },
          { recipientUser: userId },
        ],
      },
      { isRead: true }
    );

    res.json({ message: 'All notifications marked as read.' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
