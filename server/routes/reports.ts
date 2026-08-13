import { Router, Response } from 'express';
import { Room } from '../models/Room.js';
import { Reservation } from '../models/Reservation.js';
import { Invoice } from '../models/Invoice.js';
import { Guest } from '../models/Guest.js';
import { HousekeepingTask } from '../models/HousekeepingTask.js';
import { MaintenanceRequest } from '../models/MaintenanceRequest.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Comprehensive Reports endpoint (Admin, Manager)
router.get('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate as string) : new Date();

    // 1. Occupancy Report
    const totalRooms = await Room.countDocuments({ isActive: true });
    const roomStatusCounts = await Room.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const statusMap: Record<string, number> = {};
    roomStatusCounts.forEach((item) => {
      statusMap[item._id] = item.count;
    });

    const occupiedRooms = statusMap['OCCUPIED'] || 0;
    const availableRooms = statusMap['AVAILABLE'] || 0;
    const reservedRooms = statusMap['RESERVED'] || 0;
    const cleaningRooms = statusMap['CLEANING'] || 0;
    const maintenanceRooms = statusMap['MAINTENANCE'] || 0;
    const occupancyRate = totalRooms > 0 ? Number(((occupiedRooms / totalRooms) * 100).toFixed(1)) : 0;

    // 2. Revenue Report
    const invoices = await Invoice.find({
      invoiceDate: { $gte: start, $lte: end },
      paymentStatus: 'PAID',
    });

    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const roomRevenue = invoices.reduce((sum, inv) => sum + inv.roomCharges, 0);
    const serviceRevenue = invoices.reduce((sum, inv) => sum + inv.serviceCharges, 0);
    const totalTaxesCollected = invoices.reduce((sum, inv) => sum + inv.taxes, 0);

    // 3. Booking Report
    const reservations = await Reservation.find({
      createdAt: { $gte: start, $lte: end },
    });

    const bookingStatusCounts: Record<string, number> = {
      CONFIRMED: 0,
      CHECKED_IN: 0,
      CHECKED_OUT: 0,
      CANCELLED: 0,
      PENDING: 0,
      NO_SHOW: 0,
    };

    reservations.forEach((r) => {
      bookingStatusCounts[r.reservationStatus] = (bookingStatusCounts[r.reservationStatus] || 0) + 1;
    });

    // 4. Guest Report
    const totalGuests = await Guest.countDocuments();
    const newGuestsInPeriod = await Guest.countDocuments({ createdAt: { $gte: start, $lte: end } });

    // 5. Housekeeping Report
    const totalHkTasks = await HousekeepingTask.countDocuments({ createdDate: { $gte: start, $lte: end } });
    const completedHkTasks = await HousekeepingTask.countDocuments({
      createdDate: { $gte: start, $lte: end },
      status: 'COMPLETED',
    });
    const pendingHkTasks = await HousekeepingTask.countDocuments({
      createdDate: { $gte: start, $lte: end },
      status: { $in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS'] },
    });

    // 6. Maintenance Report
    const totalMntRequests = await MaintenanceRequest.countDocuments({ createdDate: { $gte: start, $lte: end } });
    const resolvedMntRequests = await MaintenanceRequest.countDocuments({
      createdDate: { $gte: start, $lte: end },
      status: 'RESOLVED',
    });
    const pendingMntRequests = await MaintenanceRequest.countDocuments({
      createdDate: { $gte: start, $lte: end },
      status: { $in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS'] },
    });

    res.json({
      period: { start, end },
      occupancy: {
        totalRooms,
        occupiedRooms,
        availableRooms,
        reservedRooms,
        cleaningRooms,
        maintenanceRooms,
        occupancyRate,
      },
      revenue: {
        totalRevenue,
        roomRevenue,
        serviceRevenue,
        totalTaxesCollected,
        invoiceCount: invoices.length,
      },
      bookings: {
        totalBookings: reservations.length,
        statusCounts: bookingStatusCounts,
      },
      guests: {
        totalGuests,
        newGuestsInPeriod,
      },
      housekeeping: {
        totalTasks: totalHkTasks,
        completedTasks: completedHkTasks,
        pendingTasks: pendingHkTasks,
      },
      maintenance: {
        totalRequests: totalMntRequests,
        resolvedRequests: resolvedMntRequests,
        pendingRequests: pendingMntRequests,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
