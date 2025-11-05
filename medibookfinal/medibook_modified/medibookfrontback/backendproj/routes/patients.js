import express from 'express';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads', 'avatars'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });
const router = express.Router();

// PUT /api/patients/me/profile
router.put('/me/profile', protect, requireRole('patient'), upload.single('avatar'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { name, phone } = req.body;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (req.file) {
      user.avatar = `/uploads/avatars/${req.file.filename}`;
    }
    await user.save();
    res.json(user);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
});

export default router;
