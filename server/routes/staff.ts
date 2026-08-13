import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

// Get staff list (Admin, Manager, Receptionist)
router.get('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const { department, role, status, search } = req.query;
    const query: any = { role: { $in: ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING'] } };

    if (role) query.role = role;
    if (status) query.status = status;
    if (department) query.department = department;
    if (search) {
      query.$or = [
        { name: { $regex: search as string, $options: 'i' } },
        { email: { $regex: search as string, $options: 'i' } },
        { phone: { $regex: search as string, $options: 'i' } },
      ];
    }

    const staff = await User.find(query).select('-password').sort({ name: 1 });
    res.json(staff);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create staff member (Admin)
router.post('/', verifyToken, authorizeRoles('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, password, phone, role, department, joiningDate, emergencyContact, address, profileImage } = req.body;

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
    const staff = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || '',
      role,
      department: department || 'General',
      status: 'ACTIVE',
      joiningDate: joiningDate || Date.now(),
      emergencyContact: emergencyContact || '',
      address: address || '',
      profileImage: profileImage || '',
    });

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'ADD_STAFF',
      module: 'STAFF',
      details: `Added staff member ${staff.name} (${staff.role})`,
    });

    const result = staff.toObject();
    delete (result as any).password;
    res.status(201).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update staff member (Admin)
router.put('/:id', verifyToken, authorizeRoles('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, role, department, status, emergencyContact, address, profileImage } = req.body;
    const staff = await User.findById(req.params.id);

    if (!staff) {
      res.status(404).json({ error: 'Staff member not found.' });
      return;
    }

    if (name) staff.name = name;
    if (phone !== undefined) staff.phone = phone;
    if (role) staff.role = role;
    if (department !== undefined) staff.department = department;
    if (status) staff.status = status;
    if (emergencyContact !== undefined) staff.emergencyContact = emergencyContact;
    if (address !== undefined) staff.address = address;
    if (profileImage !== undefined) staff.profileImage = profileImage;

    await staff.save();

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'UPDATE_STAFF',
      module: 'STAFF',
      details: `Updated staff member ${staff.name}`,
    });

    const result = staff.toObject();
    delete (result as any).password;
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
