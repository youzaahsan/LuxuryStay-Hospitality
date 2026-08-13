import { Router, Response } from 'express';
import { Service } from '../models/Service.js';
import { verifyToken, authorizeRoles, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get active services (Public/Guest)
router.get('/', async (req, res: Response) => {
  try {
    const { category } = req.query;
    const query: any = { isActive: true };
    if (category) query.category = category;

    const services = await Service.find(query).sort({ category: 1, name: 1 });
    res.json(services);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin/Staff: Get all services
router.get('/all', verifyToken, authorizeRoles('ADMIN', 'MANAGER', 'RECEPTIONIST'), async (req: AuthRequest, res: Response) => {
  try {
    const services = await Service.find().sort({ name: 1 });
    res.json(services);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create service (Admin, Manager)
router.post('/', verifyToken, authorizeRoles('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const { code, name, category, description, price, isActive, image } = req.body;

    if (!code || !name || !price) {
      res.status(400).json({ error: 'Code, name, and price are required.' });
      return;
    }

    const service = await Service.create({
      code: code.toUpperCase(),
      name,
      category: category || 'ROOM_SERVICE',
      description: description || '',
      price: Number(price),
      isActive: isActive ?? true,
      image: image || '',
    });

    res.status(201).json(service);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update service (Admin, Manager)
router.put('/:id', verifyToken, authorizeRoles('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }

    const { name, category, description, price, isActive, image } = req.body;

    if (name) service.name = name;
    if (category) service.category = category;
    if (description !== undefined) service.description = description;
    if (price !== undefined) service.price = Number(price);
    if (isActive !== undefined) service.isActive = isActive;
    if (image !== undefined) service.image = image;

    await service.save();
    res.json(service);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
