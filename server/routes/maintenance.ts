import { Router, Response } from 'express';
import { MaintenanceRequest } from '../models/MaintenanceRequest.js';
import { Room } from '../models/Room.js';
import { verifyToken, AuthRequest } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

// Get Maintenance Requests
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status, priority, roomNumber } = req.query;
    const query: any = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const requests = await MaintenanceRequest.find(query)
      .populate({ path: 'room', populate: { path: 'roomType' } })
      .populate('reporter', 'name role email')
      .populate('assignedStaff', 'name email phone department')
      .sort({ createdAt: -1 });

    if (roomNumber) {
      const filtered = requests.filter((r: any) => r.room?.roomNumber === roomNumber);
      res.json(filtered);
      return;
    }

    res.json(requests);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Maintenance Request (Guest, Staff, Admin)
router.post('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { roomId, roomNumber, issueType, description, priority, image, notes } = req.body;

    let room = null;
    if (roomId) {
      room = await Room.findById(roomId);
    } else if (roomNumber) {
      room = await Room.findOne({ roomNumber });
    }

    if (!room) {
      res.status(400).json({ error: 'Valid room ID or room number is required.' });
      return;
    }

    if (!description) {
      res.status(400).json({ error: 'Issue description is required.' });
      return;
    }

    const count = await MaintenanceRequest.countDocuments();
    const requestId = `MNT-${Date.now().toString().slice(-5)}-${count + 1}`;

    const maintenance = await MaintenanceRequest.create({
      requestId,
      room: room._id,
      reporter: req.user!._id,
      issueType: issueType || 'OTHER',
      description,
      priority: priority || 'MEDIUM',
      image: image || '',
      status: 'PENDING',
      notes: notes || '',
    });

    // Mark room as MAINTENANCE
    room.status = 'MAINTENANCE';
    await room.save();

    await Notification.create({
      recipientRole: 'MANAGER',
      title: 'Maintenance Issue Reported',
      message: `Maintenance request ${requestId} created for Room ${room.roomNumber}: ${issueType}`,
      type: 'MAINTENANCE',
    });

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'CREATE_MAINTENANCE',
      module: 'MAINTENANCE',
      details: `Reported maintenance issue for Room ${room.roomNumber}: ${description}`,
    });

    const populated = await MaintenanceRequest.findById(maintenance._id)
      .populate('room')
      .populate('reporter', 'name role');

    res.status(201).json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Maintenance status / resolve
router.put('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const maintenance = await MaintenanceRequest.findById(req.params.id);
    if (!maintenance) {
      res.status(404).json({ error: 'Maintenance request not found.' });
      return;
    }

    const { status, assignedStaffId, priority, notes, resolutionDate } = req.body;

    if (status) maintenance.status = status;
    if (assignedStaffId !== undefined) maintenance.assignedStaff = assignedStaffId || undefined;
    if (priority) maintenance.priority = priority;
    if (notes !== undefined) maintenance.notes = notes;

    if (status === 'RESOLVED') {
      maintenance.resolutionDate = resolutionDate || new Date();
    }

    await maintenance.save();

    // Check if room has any other pending maintenance issues
    const room = await Room.findById(maintenance.room);
    if (room && status === 'RESOLVED') {
      const activeMaintenance = await MaintenanceRequest.findOne({
        room: room._id,
        _id: { $ne: maintenance._id },
        status: { $in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS'] },
      });

      if (!activeMaintenance) {
        // Room becomes CLEANING so housekeeping inspects/cleans, or AVAILABLE
        room.status = 'CLEANING';
        await room.save();
      }
    }

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'UPDATE_MAINTENANCE',
      module: 'MAINTENANCE',
      details: `Maintenance ${maintenance.requestId} status updated to ${maintenance.status}`,
    });

    const populated = await MaintenanceRequest.findById(maintenance._id)
      .populate('room')
      .populate('reporter', 'name role')
      .populate('assignedStaff', 'name email');

    res.json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
