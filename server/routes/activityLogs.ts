import { Router, Response } from 'express';
import { ActivityLog } from '../models/ActivityLog.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const { module, search } = req.query;
    const query: any = {};

    if (module) query.module = module;
    if (search) {
      query.$or = [
        { userName: { $regex: search as string, $options: 'i' } },
        { action: { $regex: search as string, $options: 'i' } },
        { details: { $regex: search as string, $options: 'i' } },
      ];
    }

    const logs = await ActivityLog.find(query).sort({ timestamp: -1 }).limit(100);
    res.json(logs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
