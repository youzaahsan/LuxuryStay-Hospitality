import { Router, Response } from 'express';
import { Reservation } from '../models/Reservation.js';
import { Room } from '../models/Room.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Notification } from '../models/Notification.js';

const router = Router();

// Perform Guest Check-in (Receptionist, Admin, Manager)
router.post('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const { reservationId, roomId } = req.body;

    if (!reservationId) {
      res.status(400).json({ error: 'Reservation ID is required.' });
      return;
    }

    let reservation = await Reservation.findById(reservationId).populate('guest').populate('roomType');
    if (!reservation) {
      reservation = await Reservation.findOne({ reservationId }).populate('guest').populate('roomType');
    }

    if (!reservation) {
      res.status(404).json({ error: 'Reservation record not found.' });
      return;
    }

    if (reservation.reservationStatus === 'CANCELLED') {
      res.status(400).json({ error: 'Cannot check in a cancelled reservation.' });
      return;
    }

    if (reservation.reservationStatus === 'CHECKED_IN') {
      res.status(400).json({ error: 'Guest is already checked in for this reservation.' });
      return;
    }

    if (reservation.reservationStatus === 'CHECKED_OUT') {
      res.status(400).json({ error: 'This reservation has already been completed and checked out.' });
      return;
    }

    const selectedRoomId = roomId || reservation.room;
    if (!selectedRoomId) {
      res.status(400).json({ error: 'A room must be assigned before checking in.' });
      return;
    }

    const room = await Room.findById(selectedRoomId);
    if (!room || !room.isActive) {
      res.status(400).json({ error: 'Assigned room is invalid or inactive.' });
      return;
    }

    if (room.status === 'MAINTENANCE') {
      res.status(400).json({ error: `Room ${room.roomNumber} is currently under maintenance.` });
      return;
    }

    if (room.status === 'OCCUPIED') {
      res.status(400).json({ error: `Room ${room.roomNumber} is currently occupied by another guest.` });
      return;
    }

    // Assign room and set status
    reservation.room = room._id;
    reservation.reservationStatus = 'CHECKED_IN';
    await reservation.save();

    room.status = 'OCCUPIED';
    await room.save();

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'CHECK_IN',
      module: 'CHECKIN',
      details: `Checked in reservation ${reservation.reservationId} to Room ${room.roomNumber}`,
    });

    await Notification.create({
      recipientRole: 'MANAGER',
      title: 'Guest Check-in Completed',
      message: `${(reservation.guest as any).fullName} checked into Room ${room.roomNumber}`,
      type: 'SUCCESS',
    });

    const updated = await Reservation.findById(reservation._id)
      .populate('guest')
      .populate({ path: 'room', populate: { path: 'roomType' } })
      .populate('roomType');

    res.json({
      message: `Check-in successful. Guest assigned to Room ${room.roomNumber}.`,
      reservation: updated,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
