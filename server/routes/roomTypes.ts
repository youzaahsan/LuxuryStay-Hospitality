import { Router, Response } from 'express';
import { RoomType } from '../models/RoomType.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Public: Get all active room types
router.get('/', async (req, res: Response) => {
  try {
    const roomTypes = await RoomType.find({ isActive: true }).sort({ basePrice: 1 });
    res.json(roomTypes);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin / Staff: Get all room types including inactive
router.get('/all', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const roomTypes = await RoomType.find().sort({ name: 1 });
    res.json(roomTypes);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Create room type
router.post('/', verifyToken, authorizeRoles('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { code, name, description, basePrice, capacity, amenities, images, isActive } = req.body;

    if (!code || !name || !basePrice) {
      res.status(400).json({ error: 'Code, name, and base price are required.' });
      return;
    }

    const roomType = await RoomType.create({
      code: code.toUpperCase(),
      name,
      description: description || '',
      basePrice,
      capacity: capacity || 2,
      amenities: amenities || [],
      images: images || [],
      isActive: isActive ?? true,
    });

    res.status(201).json(roomType);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Update room type
router.put('/:id', verifyToken, authorizeRoles('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const roomType = await RoomType.findById(req.params.id);
    if (!roomType) {
      res.status(404).json({ error: 'Room type not found.' });
      return;
    }

    const { name, description, basePrice, capacity, amenities, images, isActive } = req.body;

    if (name) roomType.name = name;
    if (description !== undefined) roomType.description = description;
    if (basePrice !== undefined) roomType.basePrice = basePrice;
    if (capacity !== undefined) roomType.capacity = capacity;
    if (amenities !== undefined) roomType.amenities = amenities;
    if (images !== undefined) roomType.images = images;
    if (isActive !== undefined) roomType.isActive = isActive;

    await roomType.save();
    res.json(roomType);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
