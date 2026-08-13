import { Router, Response } from 'express';
import { Reservation } from '../models/Reservation.js';
import { Room } from '../models/Room.js';
import { RoomType } from '../models/RoomType.js';
import { Guest } from '../models/Guest.js';
import { Notification } from '../models/Notification.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { SystemSetting } from '../models/SystemSetting.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Helper to calculate total nights
const getDaysBetween = (d1: Date, d2: Date) => {
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
};

// Get reservations (Filtered by role, search, status, date)
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status, search, guestId, startDate, endDate } = req.query;
    const query: any = {};

    // GUEST can only view their own reservations
    if (req.user!.role === 'GUEST') {
      const guest = await Guest.findOne({ user: req.user!._id });
      if (!guest) {
        res.json([]);
        return;
      }
      query.guest = guest._id;
    } else if (guestId) {
      query.guest = guestId;
    }

    if (status) query.reservationStatus = status;

    if (startDate && endDate) {
      query.checkInDate = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string),
      };
    }

    const reservations = await Reservation.find(query)
      .populate('guest')
      .populate({ path: 'room', populate: { path: 'roomType' } })
      .populate('roomType')
      .sort({ createdAt: -1 });

    if (search && req.user!.role !== 'GUEST') {
      const searchRegex = new RegExp(search as string, 'i');
      const filtered = reservations.filter((r: any) => {
        return (
          r.reservationId?.match(searchRegex) ||
          r.guest?.fullName?.match(searchRegex) ||
          r.guest?.email?.match(searchRegex) ||
          r.room?.roomNumber?.match(searchRegex)
        );
      });
      res.json(filtered);
      return;
    }

    res.json(reservations);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get reservation by ID or reservationId
router.get('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    let reservation = await Reservation.findById(req.params.id)
      .populate('guest')
      .populate({ path: 'room', populate: { path: 'roomType' } })
      .populate('roomType');

    if (!reservation) {
      reservation = await Reservation.findOne({ reservationId: req.params.id })
        .populate('guest')
        .populate({ path: 'room', populate: { path: 'roomType' } })
        .populate('roomType');
    }

    if (!reservation) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }

    if (req.user!.role === 'GUEST') {
      const guest = await Guest.findOne({ user: req.user!._id });
      if (!guest || reservation.guest._id.toString() !== guest._id.toString()) {
        res.status(403).json({ error: 'Unauthorized to view this reservation.' });
        return;
      }
    }

    res.json(reservation);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Reservation (Guest, Receptionist, Admin, Manager)
router.post('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      guestId,
      roomTypeId,
      roomId,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      specialRequests,
      discountAmount,
    } = req.body;

    if (!roomTypeId || !checkInDate || !checkOutDate) {
      res.status(400).json({ error: 'Room type, check-in date, and check-out date are required.' });
      return;
    }

    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
      res.status(400).json({ error: 'Invalid check-in or check-out date range.' });
      return;
    }

    let targetGuest;
    if (req.user!.role === 'GUEST') {
      targetGuest = await Guest.findOne({ user: req.user!._id });
      if (!targetGuest) {
        targetGuest = await Guest.create({
          user: req.user!._id,
          fullName: req.user!.name,
          email: req.user!.email,
          phone: req.user!.phone || '',
        });
      }
    } else {
      if (!guestId) {
        res.status(400).json({ error: 'Guest ID is required for staff booking.' });
        return;
      }
      targetGuest = await Guest.findById(guestId);
      if (!targetGuest) {
        res.status(404).json({ error: 'Guest profile not found.' });
        return;
      }
    }

    const roomType = await RoomType.findById(roomTypeId);
    if (!roomType || !roomType.isActive) {
      res.status(400).json({ error: 'Selected room type is invalid or inactive.' });
      return;
    }

    // Assign specific room if provided, or find first available room
    let assignedRoom = null;

    if (roomId) {
      // Verify requested room availability
      const existingOverlap = await Reservation.findOne({
        room: roomId,
        reservationStatus: { $in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
        $or: [{ checkInDate: { $lt: end }, checkOutDate: { $gt: start } }],
      });

      if (existingOverlap) {
        res.status(400).json({ error: 'The selected room is already booked for these dates.' });
        return;
      }
      assignedRoom = await Room.findById(roomId);
    } else {
      // Find candidate rooms of this roomType
      const candidateRooms = await Room.find({
        roomType: roomType._id,
        isActive: true,
        status: { $ne: 'MAINTENANCE' },
      });

      for (const room of candidateRooms) {
        const existingOverlap = await Reservation.findOne({
          room: room._id,
          reservationStatus: { $in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
          $or: [{ checkInDate: { $lt: end }, checkOutDate: { $gt: start } }],
        });

        if (!existingOverlap) {
          assignedRoom = room;
          break;
        }
      }
    }

    // Get Tax percentage from settings
    const taxSetting = await SystemSetting.findOne({ key: 'taxPercentage' });
    const taxPercentage = taxSetting ? Number(taxSetting.value) : 12;

    const numberOfNights = getDaysBetween(start, end);
    const roomRate = assignedRoom ? assignedRoom.pricePerNight : roomType.basePrice;
    const subtotal = roomRate * numberOfNights;
    const discount = Number(discountAmount) || 0;
    const taxableAmount = Math.max(0, subtotal - discount);
    const taxes = Math.round((taxableAmount * (taxPercentage / 100)) * 100) / 100;
    const totalAmount = Math.round((taxableAmount + taxes) * 100) / 100;

    const reservationId = `RES-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`;

    const reservation = await Reservation.create({
      reservationId,
      guest: targetGuest._id,
      room: assignedRoom ? assignedRoom._id : undefined,
      roomType: roomType._id,
      checkInDate: start,
      checkOutDate: end,
      numberOfGuests: numberOfGuests || 1,
      numberOfNights,
      roomRate,
      additionalServicesTotal: 0,
      subtotal,
      taxes,
      discount,
      totalAmount,
      paymentStatus: 'PENDING',
      reservationStatus: 'CONFIRMED',
      specialRequests: specialRequests || '',
      createdBy: req.user!._id,
    });

    if (assignedRoom) {
      assignedRoom.status = 'RESERVED';
      await assignedRoom.save();
    }

    // Notify Staff & Guest
    await Notification.create({
      recipientRole: 'RECEPTIONIST',
      title: 'New Reservation Created',
      message: `Reservation ${reservationId} created for ${targetGuest.fullName} (${roomType.name})`,
      type: 'RESERVATION',
      link: `/reservations/${reservation._id}`,
    });

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'CREATE_RESERVATION',
      module: 'RESERVATIONS',
      details: `Created reservation ${reservationId} ($${totalAmount})`,
    });

    const populated = await Reservation.findById(reservation._id)
      .populate('guest')
      .populate('room')
      .populate('roomType');

    res.status(201).json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Reservation Status / Room
router.put('/:id', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }

    const { reservationStatus, roomId, specialRequests, discount } = req.body;

    if (roomId && roomId !== reservation.room?.toString()) {
      const room = await Room.findById(roomId);
      if (room) {
        reservation.room = room._id;
      }
    }

    if (specialRequests !== undefined) reservation.specialRequests = specialRequests;
    if (discount !== undefined) {
      reservation.discount = Number(discount);
      const taxable = Math.max(0, reservation.subtotal - reservation.discount + reservation.additionalServicesTotal);
      reservation.taxes = Math.round((taxable * 0.12) * 100) / 100;
      reservation.totalAmount = Math.round((taxable + reservation.taxes) * 100) / 100;
    }

    if (reservationStatus) {
      reservation.reservationStatus = reservationStatus;
    }

    await reservation.save();

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'UPDATE_RESERVATION',
      module: 'RESERVATIONS',
      details: `Updated reservation ${reservation.reservationId} status to ${reservation.reservationStatus}`,
    });

    const populated = await Reservation.findById(reservation._id)
      .populate('guest')
      .populate('room')
      .populate('roomType');

    res.json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel Reservation
router.post('/:id/cancel', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }

    if (req.user!.role === 'GUEST') {
      const guest = await Guest.findOne({ user: req.user!._id });
      if (!guest || reservation.guest.toString() !== guest._id.toString()) {
        res.status(403).json({ error: 'Unauthorized to cancel this reservation.' });
        return;
      }
      if (['CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'].includes(reservation.reservationStatus)) {
        res.status(400).json({ error: `Cannot cancel reservation in '${reservation.reservationStatus}' status.` });
        return;
      }
    }

    reservation.reservationStatus = 'CANCELLED';
    await reservation.save();

    if (reservation.room) {
      const room = await Room.findById(reservation.room);
      if (room && room.status === 'RESERVED') {
        room.status = 'AVAILABLE';
        await room.save();
      }
    }

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'CANCEL_RESERVATION',
      module: 'RESERVATIONS',
      details: `Cancelled reservation ${reservation.reservationId}`,
    });

    res.json({ message: 'Reservation cancelled successfully.', reservation });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
