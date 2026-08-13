import { Router, Response } from 'express';
import { Invoice } from '../models/Invoice.js';
import { Guest } from '../models/Guest.js';
import { verifyToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get all invoices (Staff or Guest)
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status, search } = req.query;
    const query: any = {};

    if (req.user!.role === 'GUEST') {
      const guest = await Guest.findOne({ user: req.user!._id });
      if (!guest) {
        res.json([]);
        return;
      }
      query.guest = guest._id;
    }

    if (status) query.paymentStatus = status;

    const invoices = await Invoice.find(query)
      .populate('guest')
      .populate('reservation')
      .sort({ createdAt: -1 });

    if (search && req.user!.role !== 'GUEST') {
      const searchRegex = new RegExp(search as string, 'i');
      const filtered = invoices.filter((inv: any) => {
        return (
          inv.invoiceNumber?.match(searchRegex) ||
          inv.guest?.fullName?.match(searchRegex) ||
          inv.roomNumber?.match(searchRegex)
        );
      });
      res.json(filtered);
      return;
    }

    res.json(invoices);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get invoice by ID
router.get('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('guest')
      .populate({ path: 'reservation', populate: [{ path: 'room' }, { path: 'roomType' }] });

    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }

    if (req.user!.role === 'GUEST') {
      const guest = await Guest.findOne({ user: req.user!._id });
      if (!guest || invoice.guest._id.toString() !== guest._id.toString()) {
        res.status(403).json({ error: 'Unauthorized to view this invoice.' });
        return;
      }
    }

    res.json(invoice);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
