import { Router, Response } from 'express';
import { SystemSetting } from '../models/SystemSetting.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

// Public / User: Get general settings
router.get('/', async (req, res: Response) => {
  try {
    const settings = await SystemSetting.find();
    const settingsMap: Record<string, any> = {};
    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    res.json(settingsMap);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Update settings
router.put('/', verifyToken, authorizeRoles('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const updates = req.body; // Key-value object

    for (const [key, value] of Object.entries(updates)) {
      await SystemSetting.findOneAndUpdate(
        { key },
        { value },
        { upsert: true, new: true }
      );
    }

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'UPDATE_SETTINGS',
      module: 'SETTINGS',
      details: 'Updated system settings',
    });

    const settings = await SystemSetting.find();
    const settingsMap: Record<string, any> = {};
    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    res.json(settingsMap);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
