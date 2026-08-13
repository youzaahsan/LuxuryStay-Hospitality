import { Router, Response } from 'express';
import { Room } from '../models/Room.js';
import { Reservation } from '../models/Reservation.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

// Public / Guest / Staff: Get available rooms based on dates
router.get('/availability', async (req, res: Response) => {
  try {
    const { checkInDate, checkOutDate, guests, roomTypeId } = req.query;

    if (!checkInDate || !checkOutDate) {
      res.status(400).json({ error: 'Check-in and check-out dates are required.' });
      return;
    }

    const start = new Date(checkInDate as string);
    const end = new Date(checkOutDate as string);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
      res.status(400).json({ error: 'Invalid check-in or check-out date range.' });
      return;
    }

    // Find conflicting reservations
    const conflictingReservations = await Reservation.find({
      reservationStatus: { $in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
      $or: [
        { checkInDate: { $lt: end }, checkOutDate: { $gt: start } },
      ],
    }).select('room');

    const reservedRoomIds = conflictingReservations
      .map((r) => r.room)
      .filter((r) => r !== undefined && r !== null);

    const query: any = {
      isActive: true,
      status: { $ne: 'MAINTENANCE' },
      _id: { $nin: reservedRoomIds },
    };

    if (roomTypeId) {
      query.roomType = roomTypeId;
    }

    if (guests) {
      query.capacity = { $gte: Number(guests) };
    }

    const availableRooms = await Room.find(query)
      .populate('roomType')
      .sort({ roomNumber: 1 });

    res.json({
      checkInDate: start,
      checkOutDate: end,
      totalAvailable: availableRooms.length,
      rooms: availableRooms,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get all rooms (Public or Staff)
router.get('/', async (req, res: Response) => {
  try {
    const { status, floor, roomType, search } = req.query;
    const query: any = { isActive: true };

    if (status) query.status = status;
    if (floor) query.floor = Number(floor);
    if (roomType) query.roomType = roomType;
    if (search) {
      query.roomNumber = { $regex: search as string, $options: 'i' };
    }

    const rooms = await Room.find(query).populate('roomType').sort({ roomNumber: 1 });
    res.json(rooms);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get room details by ID
router.get('/:id', async (req, res: Response) => {
  try {
    const room = await Room.findById(req.params.id).populate('roomType');
    if (!room) {
      res.status(404).json({ error: 'Room not found.' });
      return;
    }
    res.json(room);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Room (Admin, Manager)
router.post('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const { roomNumber, roomType, floor, capacity, pricePerNight, description, amenities, images, status } = req.body;

    if (!roomNumber || !roomType || !floor || !pricePerNight) {
      res.status(400).json({ error: 'Room number, type, floor, and price per night are required.' });
      return;
    }

    const existing = await Room.findOne({ roomNumber });
    if (existing) {
      res.status(400).json({ error: `Room number ${roomNumber} already exists.` });
      return;
    }

    const room = await Room.create({
      roomNumber,
      roomType,
      floor: Number(floor),
      capacity: Number(capacity) || 2,
      pricePerNight: Number(pricePerNight),
      description: description || '',
      amenities: amenities || [],
      images: images || [],
      status: status || 'AVAILABLE',
      isActive: true,
    });

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'ADD_ROOM',
      module: 'ROOMS',
      details: `Created room ${room.roomNumber}`,
    });

    const populated = await Room.findById(room._id).populate('roomType');
    res.status(201).json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Room (Admin, Manager, Receptionist, Housekeeping)
router.put('/:id', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING'), async (req: AuthRequest, res: Response) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404).json({ error: 'Room not found.' });
      return;
    }

    const { roomType, floor, capacity, pricePerNight, description, amenities, images, status, isActive } = req.body;

    if (roomType) room.roomType = roomType;
    if (floor !== undefined) room.floor = Number(floor);
    if (capacity !== undefined) room.capacity = Number(capacity);
    if (pricePerNight !== undefined) room.pricePerNight = Number(pricePerNight);
    if (description !== undefined) room.description = description;
    if (amenities !== undefined) room.amenities = amenities;
    if (images !== undefined) room.images = images;
    if (status) room.status = status;
    if (isActive !== undefined) room.isActive = isActive;

    await room.save();

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'UPDATE_ROOM',
      module: 'ROOMS',
      details: `Updated room ${room.roomNumber} status to ${room.status}`,
    });

    const populated = await Room.findById(room._id).populate('roomType');
    res.json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Soft Delete / Deactivate Room
router.delete('/:id', verifyToken, authorizeRoles('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404).json({ error: 'Room not found.' });
      return;
    }

    // Check if room has active reservations
    const activeRes = await Reservation.findOne({
      room: room._id,
      reservationStatus: { $in: ['CONFIRMED', 'CHECKED_IN'] },
    });

    if (activeRes) {
      res.status(400).json({ error: 'Cannot delete/deactivate room with active or confirmed reservations.' });
      return;
    }

    room.isActive = false;
    await room.save();

    res.json({ message: `Room ${room.roomNumber} deactivated successfully.` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
