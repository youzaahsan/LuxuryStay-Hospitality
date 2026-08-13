import { Router, Response } from 'express';
import { Reservation } from '../models/Reservation.js';
import { Room } from '../models/Room.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { Invoice } from '../models/Invoice.js';
import { Payment } from '../models/Payment.js';
import { HousekeepingTask } from '../models/HousekeepingTask.js';
import { SystemSetting } from '../models/SystemSetting.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Notification } from '../models/Notification.js';

const router = Router();

// Get checkout summary for a reservation
router.get('/summary/:reservationId', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const reservation = await Reservation.findById(req.params.reservationId)
      .populate('guest')
      .populate('room')
      .populate('roomType');

    if (!reservation) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }

    // Fetch extra service requests for this reservation/guest
    const serviceRequests = await ServiceRequest.find({
      reservation: reservation._id,
      status: { $ne: 'CANCELLED' },
    }).populate('service');

    const serviceCharges = serviceRequests.reduce((sum, item) => sum + item.totalPrice, 0);

    const roomCharges = reservation.subtotal;
    const discount = reservation.discount || 0;

    const taxSetting = await SystemSetting.findOne({ key: 'taxPercentage' });
    const taxPercentage = taxSetting ? Number(taxSetting.value) : 12;

    const taxableAmount = Math.max(0, roomCharges + serviceCharges - discount);
    const taxes = Math.round((taxableAmount * (taxPercentage / 100)) * 100) / 100;
    const totalAmount = Math.round((taxableAmount + taxes) * 100) / 100;

    res.json({
      reservation,
      serviceRequests,
      summary: {
        roomCharges,
        serviceCharges,
        discount,
        taxableAmount,
        taxPercentage,
        taxes,
        totalAmount,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Process Check-out
router.post('/process', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const { reservationId, paymentMethod, discountAmount, notes } = req.body;

    const reservation = await Reservation.findById(reservationId)
      .populate('guest')
      .populate('room');

    if (!reservation) {
      res.status(404).json({ error: 'Reservation record not found.' });
      return;
    }

    if (reservation.reservationStatus !== 'CHECKED_IN') {
      res.status(400).json({ error: `Reservation is in '${reservation.reservationStatus}' status. Only CHECKED_IN reservations can be checked out.` });
      return;
    }

    const room = await Room.findById(reservation.room);
    if (!room) {
      res.status(400).json({ error: 'Assigned room not found.' });
      return;
    }

    // Calculate services
    const serviceRequests = await ServiceRequest.find({
      reservation: reservation._id,
      status: { $ne: 'CANCELLED' },
    });

    const serviceCharges = serviceRequests.reduce((sum, item) => sum + item.totalPrice, 0);
    const roomCharges = reservation.subtotal;
    const discount = discountAmount !== undefined ? Number(discountAmount) : (reservation.discount || 0);

    const taxSetting = await SystemSetting.findOne({ key: 'taxPercentage' });
    const taxPercentage = taxSetting ? Number(taxSetting.value) : 12;

    const taxableAmount = Math.max(0, roomCharges + serviceCharges - discount);
    const taxes = Math.round((taxableAmount * (taxPercentage / 100)) * 100) / 100;
    const totalAmount = Math.round((taxableAmount + taxes) * 100) / 100;

    // Generate Invoice Number
    const invoiceCount = await Invoice.countDocuments();
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}-${(invoiceCount + 1).toString().padStart(3, '0')}`;

    const invoice = await Invoice.create({
      invoiceNumber,
      reservation: reservation._id,
      guest: reservation.guest._id,
      roomNumber: room.roomNumber,
      checkInDate: reservation.checkInDate,
      checkOutDate: new Date(),
      numberOfNights: reservation.numberOfNights,
      roomCharges,
      serviceCharges,
      subtotal: roomCharges + serviceCharges,
      taxes,
      discount,
      totalAmount,
      paymentStatus: 'PAID',
      paymentMethod: paymentMethod || 'Credit Card',
      invoiceDate: new Date(),
    });

    // Record Payment
    const paymentId = `PAY-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`;
    const payment = await Payment.create({
      paymentId,
      reservation: reservation._id,
      guest: reservation.guest._id,
      invoice: invoice._id,
      amount: totalAmount,
      paymentMethod: paymentMethod === 'CASH' ? 'CASH' : paymentMethod === 'BANK_TRANSFER' ? 'BANK_TRANSFER' : 'CARD',
      paymentDate: new Date(),
      paymentStatus: 'PAID',
      transactionRef: `TXN-${Date.now()}`,
    });

    // Update Reservation
    reservation.reservationStatus = 'CHECKED_OUT';
    reservation.paymentStatus = 'PAID';
    reservation.totalAmount = totalAmount;
    reservation.taxes = taxes;
    reservation.discount = discount;
    reservation.additionalServicesTotal = serviceCharges;
    await reservation.save();

    // Update Room status to CLEANING
    room.status = 'CLEANING';
    await room.save();

    // Create Housekeeping Task automatically for room cleaning
    const taskCount = await HousekeepingTask.countDocuments();
    const taskId = `HK-${Date.now().toString().slice(-5)}-${taskCount + 1}`;
    await HousekeepingTask.create({
      taskId,
      room: room._id,
      taskType: 'FULL_CLEAN',
      priority: 'HIGH',
      createdDate: new Date(),
      status: 'PENDING',
      notes: `Checkout clean for Room ${room.roomNumber} after stay of ${(reservation.guest as any).fullName}`,
    });

    // Notifications
    await Notification.create({
      recipientRole: 'HOUSEKEEPING',
      title: 'Room Cleaning Required',
      message: `Room ${room.roomNumber} needs cleaning after guest checkout.`,
      type: 'HOUSEKEEPING',
    });

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'CHECK_OUT',
      module: 'CHECKOUT',
      details: `Checked out reservation ${reservation.reservationId} (Invoice #${invoiceNumber}, $${totalAmount})`,
    });

    res.json({
      message: `Checkout completed successfully for Room ${room.roomNumber}.`,
      invoice,
      payment,
      reservation,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
