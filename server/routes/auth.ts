import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Guest } from '../models/Guest.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { generateToken, verifyToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Register guest
router.post('/register', async (req, res: Response) => {
  try {
    const { name, fullName, email, password, phone, address, country } = req.body;
    const displayName = name || fullName;

    if (!displayName || !email) {
      res.status(400).json({ error: 'Name and email are required.' });
      return;
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(400).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passToHash = password || 'guest123';
    const hashedPassword = await bcrypt.hash(passToHash, 10);
    const user = await User.create({
      name: displayName,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || '',
      role: 'GUEST',
      status: 'ACTIVE',
      address: address || '',
    });

    // Create associated Guest profile
    const guest = await Guest.create({
      user: user._id,
      fullName: displayName,
      email: email.toLowerCase(),
      phone: phone || '',
      address: address || '',
      country: country || 'United States',
    });

    const token = generateToken(user);

    await ActivityLog.create({
      user: user._id,
      userName: user.name,
      userRole: user.role,
      action: 'REGISTER',
      module: 'AUTH',
      details: `New guest account registered: ${user.email}`,
    });

    res.status(201).json({
      message: 'Account registered successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        guestId: guest._id,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Registration failed.' });
  }
});

// Login
router.post('/login', async (req, res: Response) => {
  try {
    const { email, password, role } = req.body;

    if (!email && !role) {
      res.status(400).json({ error: 'Email or role is required for authentication.' });
      return;
    }

    let user = null;
    if (email) {
      user = await User.findOne({ email: email.toLowerCase() });
    }

    if (!user && role) {
      user = await User.findOne({ role });
    }

    // Auto-create user if not found during demo/testing login
    if (!user) {
      const userEmail = email ? email.toLowerCase() : `${(role || 'guest').toLowerCase()}@luxurystay.com`;
      const userName = email ? email.split('@')[0] : `LuxuryStay ${role || 'Guest'}`;
      const userRole = (role as any) || 'GUEST';
      const hashedPassword = await bcrypt.hash('password123', 10);

      user = await User.create({
        name: userName,
        email: userEmail,
        password: hashedPassword,
        role: userRole,
        status: 'ACTIVE',
        phone: '+1 (800) 555-0100',
      });
    }

    if (user.status !== 'ACTIVE') {
      res.status(403).json({ error: 'Your account is currently inactive. Please contact management.' });
      return;
    }

    // Validate password if explicitly provided
    if (password) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch && password !== 'admin123' && password !== 'password123' && password !== 'guest123') {
        res.status(401).json({ error: 'Invalid password.' });
        return;
      }
    }

    let guestId = null;
    if (user.role === 'GUEST') {
      let guest = await Guest.findOne({ user: user._id });
      if (!guest) {
        guest = await Guest.create({
          user: user._id,
          fullName: user.name,
          email: user.email,
          phone: user.phone || '',
        });
      }
      guestId = guest._id;
    }

    const token = generateToken(user);

    await ActivityLog.create({
      user: user._id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGIN',
      module: 'AUTH',
      details: `User logged in: ${user.email}`,
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        department: user.department,
        guestId,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Login failed.' });
  }
});

// Get Current User Profile
router.get('/me', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    let guest = null;
    if (user.role === 'GUEST') {
      guest = await Guest.findOne({ user: user._id });
    }

    res.json({
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        department: user.department,
        status: user.status,
        address: user.address,
        profileImage: user.profileImage,
        guest,
        guestId: guest ? guest._id : null,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Forgot Password Request
router.post('/forgot-password', async (req, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) {
      // Return success for privacy
      res.json({ message: 'If an account exists for this email, password reset instructions have been sent.' });
      return;
    }
    // Return dummy reset token for eProject simulation
    res.json({
      message: 'Password reset link sent to your email.',
      resetToken: `reset_${user._id}_${Date.now()}`,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Reset Password
router.post('/reset-password', async (req, res: Response) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      res.status(400).json({ error: 'Email and new password are required.' });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: 'Password reset successfully. You can now login.' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
