import { Router, Response } from 'express';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { Service } from '../models/Service.js';
import { Guest } from '../models/Guest.js';
import { Reservation } from '../models/Reservation.js';
import { verifyToken, AuthRequest } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';

const router = Router();

// Get service requests
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status, roomNumber } = req.query;
    const query: any = {};

    if (req.user!.role === 'GUEST') {
      const guest = await Guest.findOne({ user: req.user!._id });
      if (!guest) {
        res.json([]);
        return;
      }
      query.guest = guest._id;
    }

    if (status) query.status = status;
    if (roomNumber) query.roomNumber = roomNumber;

    const requests = await ServiceRequest.find(query)
      .populate('guest')
      .populate('service')
      .populate('assignedTo', 'name role')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create service request (Guest or Staff)
router.post('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { serviceId, roomNumber, quantity, notes, guestId, reservationId } = req.body;

    if (!serviceId || !roomNumber) {
      res.status(400).json({ error: 'Service ID and room number are required.' });
      return;
    }

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      res.status(400).json({ error: 'Service not found or inactive.' });
      return;
    }

    let targetGuest;
    let targetReservation;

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
      targetReservation = await Reservation.findOne({
        guest: targetGuest._id,
        reservationStatus: 'CHECKED_IN',
      });
    } else {
      if (guestId) {
        targetGuest = await Guest.findById(guestId);
      }
      if (reservationId) {
        targetReservation = await Reservation.findById(reservationId);
      }
    }

    if (!targetGuest) {
      res.status(400).json({ error: 'Guest information missing.' });
      return;
    }

    const qty = Number(quantity) || 1;
    const totalPrice = service.price * qty;
    const requestId = `SRV-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`;

    const serviceRequest = await ServiceRequest.create({
      requestId,
      guest: targetGuest._id,
      reservation: targetReservation ? targetReservation._id : undefined,
      roomNumber,
      service: service._id,
      quantity: qty,
      unitPrice: service.price,
      totalPrice,
      notes: notes || '',
      status: 'REQUESTED',
    });

    // Notify Receptionist / Staff
    await Notification.create({
      recipientRole: 'RECEPTIONIST',
      title: 'New Service Request',
      message: `${service.name} requested for Room ${roomNumber} ($${totalPrice})`,
      type: 'INFO',
    });

    const populated = await ServiceRequest.findById(serviceRequest._id)
      .populate('guest')
      .populate('service');

    res.status(201).json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Service Request status (Staff)
router.put('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const serviceRequest = await ServiceRequest.findById(req.params.id);
    if (!serviceRequest) {
      res.status(404).json({ error: 'Service request not found.' });
      return;
    }

    const { status, assignedTo } = req.body;
    if (status) serviceRequest.status = status;
    if (assignedTo) serviceRequest.assignedTo = assignedTo;

    await serviceRequest.save();

    const populated = await ServiceRequest.findById(serviceRequest._id)
      .populate('guest')
      .populate('service')
      .populate('assignedTo', 'name role');

    res.json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
