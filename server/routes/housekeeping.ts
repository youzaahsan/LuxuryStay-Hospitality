import { Router, Response } from 'express';
import { HousekeepingTask } from '../models/HousekeepingTask.js';
import { Room } from '../models/Room.js';
import { MaintenanceRequest } from '../models/MaintenanceRequest.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

// Get Housekeeping tasks
router.get('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING'), async (req: AuthRequest, res: Response) => {
  try {
    const { status, priority, roomNumber } = req.query;
    const query: any = {};

    if (req.user!.role === 'HOUSEKEEPING') {
      // Show assigned tasks or unassigned pending tasks
      query.$or = [{ assignedStaff: req.user!._id }, { status: 'PENDING' }];
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const tasks = await HousekeepingTask.find(query)
      .populate({ path: 'room', populate: { path: 'roomType' } })
      .populate('assignedStaff', 'name email phone department')
      .sort({ createdAt: -1 });

    if (roomNumber) {
      const filtered = tasks.filter((t: any) => t.room?.roomNumber === roomNumber);
      res.json(filtered);
      return;
    }

    res.json(tasks);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Housekeeping Task (Admin, Manager, Receptionist)
router.post('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const { roomId, assignedStaffId, taskType, priority, dueDate, notes } = req.body;

    if (!roomId) {
      res.status(400).json({ error: 'Room ID is required.' });
      return;
    }

    const room = await Room.findById(roomId);
    if (!room) {
      res.status(404).json({ error: 'Room not found.' });
      return;
    }

    const taskCount = await HousekeepingTask.countDocuments();
    const taskId = `HK-${Date.now().toString().slice(-5)}-${taskCount + 1}`;

    const task = await HousekeepingTask.create({
      taskId,
      room: room._id,
      assignedStaff: assignedStaffId || undefined,
      taskType: taskType || 'FULL_CLEAN',
      priority: priority || 'MEDIUM',
      dueDate: dueDate || undefined,
      status: assignedStaffId ? 'ASSIGNED' : 'PENDING',
      notes: notes || '',
    });

    room.status = 'CLEANING';
    await room.save();

    await Notification.create({
      recipientRole: 'HOUSEKEEPING',
      title: 'Housekeeping Task Created',
      message: `${taskType || 'Cleaning'} required for Room ${room.roomNumber}`,
      type: 'HOUSEKEEPING',
    });

    const populated = await HousekeepingTask.findById(task._id)
      .populate('room')
      .populate('assignedStaff', 'name email');

    res.status(201).json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Task status / assign staff
router.put('/:id', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING'), async (req: AuthRequest, res: Response) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id).populate('room');
    if (!task) {
      res.status(404).json({ error: 'Housekeeping task not found.' });
      return;
    }

    const { status, assignedStaffId, priority, notes } = req.body;

    if (status) task.status = status;
    if (assignedStaffId !== undefined) task.assignedStaff = assignedStaffId || undefined;
    if (priority) task.priority = priority;
    if (notes !== undefined) task.notes = notes;

    await task.save();

    const room = await Room.findById(task.room._id);

    // If task COMPLETED, set room to AVAILABLE unless active maintenance exists
    if (status === 'COMPLETED' && room) {
      const activeMaintenance = await MaintenanceRequest.findOne({
        room: room._id,
        status: { $in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS'] },
      });

      if (activeMaintenance) {
        room.status = 'MAINTENANCE';
      } else if (room.status === 'CLEANING') {
        room.status = 'AVAILABLE';
      }
      await room.save();
    }

    await ActivityLog.create({
      user: req.user!._id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'UPDATE_HOUSEKEEPING',
      module: 'HOUSEKEEPING',
      details: `Task ${task.taskId} status updated to ${task.status}`,
    });

    const populated = await HousekeepingTask.findById(task._id)
      .populate('room')
      .populate('assignedStaff', 'name email phone');

    res.json(populated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
