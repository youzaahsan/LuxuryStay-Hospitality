import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

// Get all users (Admin & Manager)
router.get('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const { role, status, search } = req.query;
    const query: any = {};

    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search as string, $options: 'i' } },
        { email: { $regex: search as string, $options: 'i' } },
        { phone: { $regex: search as string, $options: 'i' } },
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create user (Admin only)
router.post('/', verifyToken, authorizeRoles('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, password, phone, role, status, department, address, emergencyContact } = req.body;

    if (!name || !email || !password || !role) {
      res.status(400).json({ error: 'Name, email, password, and role are required.' });
      return;
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(400).json({ error: 'Email already exists.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || '',
      role,
      status: status || 'ACTIVE',
      department: department || '',
      address: address || '',
      emergencyContact: emergencyContact || '',
    });

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'CREATE_USER',
      module: 'USERS',
      details: `Created user ${user.email} (${user.role})`,
    });

    const result = user.toObject();
    delete (result as any).password;
    res.status(201).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update user details or status (Admin)
router.put('/:id', verifyToken, authorizeRoles('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, role, status, department, address, emergencyContact, password } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role) user.role = role;
    if (status) user.status = status;
    if (department !== undefined) user.department = department;
    if (address !== undefined) user.address = address;
    if (emergencyContact !== undefined) user.emergencyContact = emergencyContact;

    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'UPDATE_USER',
      module: 'USERS',
      details: `Updated user ${user.email}`,
    });

    const result = user.toObject();
    delete (result as any).password;
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
