import { Router, Response } from 'express';
import { Guest } from '../models/Guest.js';
import { Reservation } from '../models/Reservation.js';
import { Invoice } from '../models/Invoice.js';
import { Feedback } from '../models/Feedback.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

// Get all guests (Admin, Manager, Receptionist)
router.get('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const { search, country } = req.query;
    const query: any = {};

    if (country) query.country = country;
    if (search) {
      query.$or = [
        { fullName: { $regex: search as string, $options: 'i' } },
        { email: { $regex: search as string, $options: 'i' } },
        { phone: { $regex: search as string, $options: 'i' } },
      ];
    }

    const guests = await Guest.find(query).populate('user', 'status').sort({ createdAt: -1 });
    res.json(guests);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get guest details with history
router.get('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const guest = await Guest.findById(req.params.id).populate('user', '-password');
    if (!guest) {
      res.status(404).json({ error: 'Guest profile not found.' });
      return;
    }

    // Only authorized roles or the guest user themselves can view
    if (req.user!.role === 'GUEST') {
      if (!guest.user || guest.user.toString() !== req.user!._id.toString()) {
        res.status(403).json({ error: 'Unauthorized to view this guest profile.' });
        return;
      }
    }

    const reservations = await Reservation.find({ guest: guest._id })
      .populate('room', 'roomNumber roomType floor')
      .populate('roomType', 'name')
      .sort({ createdAt: -1 });

    const invoices = await Invoice.find({ guest: guest._id }).sort({ createdAt: -1 });
    const feedbacks = await Feedback.find({ guest: guest._id }).sort({ createdAt: -1 });

    res.json({
      guest,
      reservations,
      invoices,
      feedbacks,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create guest profile manually (Receptionist, Admin, Manager)
router.post('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const { fullName, email, phone, address, country, idDetails, dob, preferences } = req.body;

    if (!fullName || !email || !phone) {
      res.status(400).json({ error: 'Full name, email, and phone are required.' });
      return;
    }

    const guest = await Guest.create({
      fullName,
      email: email.toLowerCase(),
      phone,
      address: address || '',
      country: country || 'United States',
      idDetails: idDetails || '',
      dob: dob || null,
      preferences: preferences || '',
    });

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'ADD_GUEST',
      module: 'GUESTS',
      details: `Added guest profile: ${guest.fullName}`,
    });

    res.status(201).json(guest);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update guest profile
router.put('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const guest = await Guest.findById(req.params.id);
    if (!guest) {
      res.status(404).json({ error: 'Guest not found.' });
      return;
    }

    if (req.user!.role === 'GUEST') {
      if (!guest.user || guest.user.toString() !== req.user!._id.toString()) {
        res.status(403).json({ error: 'Unauthorized.' });
        return;
      }
    }

    const { fullName, phone, address, country, idDetails, dob, preferences, profileImage } = req.body;

    if (fullName) guest.fullName = fullName;
    if (phone) guest.phone = phone;
    if (address !== undefined) guest.address = address;
    if (country !== undefined) guest.country = country;
    if (idDetails !== undefined) guest.idDetails = idDetails;
    if (dob !== undefined) guest.dob = dob;
    if (preferences !== undefined) guest.preferences = preferences;
    if (profileImage !== undefined) guest.profileImage = profileImage;

    await guest.save();

    res.json(guest);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
