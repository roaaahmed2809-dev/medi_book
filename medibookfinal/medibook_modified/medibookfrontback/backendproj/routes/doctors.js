import express from 'express';
import DoctorProfile from '../models/DoctorProfile.js';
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

// Get all doctor profiles (with optional search)
router.get('/', async (req, res) => {
  try {
    const { specialty, q } = req.query;
    const filter = {};
    if (specialty) filter.specialty = { $regex: specialty, $options: 'i' };
    if (q) filter.$or = [{ 'user.name': { $regex: q, $options: 'i' } }, { specialty: { $regex: q, $options: 'i' } }];
    // populate user
    const docs = await DoctorProfile.find(filter).populate('user', 'name email');
    // filter availability to only future and not booked
    const now = new Date();
    docs.forEach(doc => {
      doc.availability = (doc.availability || []).filter(s => {
        try {
          return new Date(s.end) >= now && !s.isBooked;
        } catch {
          return false;
        }
      });
    });
    res.json(docs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current doctor's profile
router.get('/me', protect, requireRole('doctor'), async (req, res) => {
  try {
    const prof = await DoctorProfile.findOne({ user: req.user.id }).populate('user', 'name email phone');
    if (!prof) return res.status(404).json({ message: 'Profile not found' });
    res.json(prof);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Doctor: get my availability (future)
router.get('/me/availability', protect, requireRole('doctor'), async (req, res) => {
  try {
    const prof = await DoctorProfile.findOne({ user: req.user.id });
    if (!prof) return res.status(404).json({ message: 'Profile not found' });
    const now = new Date();
    let availability = prof.availability;
    if (!Array.isArray(availability)) {
      console.warn('Availability is not an array, resetting to empty:', availability);
      availability = [];
      // Optionally save the profile with empty availability
      prof.availability = [];
      await prof.save();
    }
    const slots = availability.filter(s => {
      if (!s || typeof s !== 'object' || !s.end) return false;
      try {
        const endDate = new Date(s.end);
        return endDate >= now && !s.isBooked;
      } catch (e) {
        console.error('Error parsing date for slot:', s, e);
        return false;
      }
    });
    res.json(slots);
  } catch (err) {
    console.error('Get my availability error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get a doctor's availability by doctor profile id (public)
router.get('/:id/availability', async (req, res) => {
  try {
    const doc = await DoctorProfile.findById(req.params.id).populate('user', 'name email');
    if (!doc) return res.status(404).json({ message: 'Not found' });
    // return only future slots and those not booked
    const now = new Date();
    const slots = (doc.availability || []).filter(s => new Date(s.end) >= now && !s.isBooked);
    res.json(slots);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Doctor: add an availability slot (POST /api/doctors/me/availability)
router.post('/me/availability', protect, requireRole('doctor'), async (req, res) => {
  try {
    const { start, end } = req.body;
    if (!start || !end) return res.status(400).json({ message: 'Missing start or end' });
    const prof = await DoctorProfile.findOne({ user: req.user.id });
    if (!prof) return res.status(404).json({ message: 'Profile not found' });
    // push a new slot
    prof.availability.push({ start: new Date(start), end: new Date(end) });
    await prof.save();
    // return the latest slot
    const newSlot = prof.availability[prof.availability.length - 1];
    res.json(newSlot);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Doctor: delete availability slot
router.delete('/me/availability/:slotId', protect, requireRole('doctor'), async (req, res) => {
  try {
    const prof = await DoctorProfile.findOne({ user: req.user.id });
    if (!prof) return res.status(404).json({ message: 'Profile not found' });
    let availability = prof.availability;
    if (!Array.isArray(availability)) {
      console.warn('Availability is not an array, resetting to empty:', availability);
      availability = [];
      prof.availability = [];
      await prof.save();
      return res.status(404).json({ message: 'Slot not found' });
    }
    const slotIndex = availability.findIndex(s => s._id && s._id.toString() === req.params.slotId);
    if (slotIndex === -1) return res.status(404).json({ message: 'Slot not found' });
    const slot = availability[slotIndex];
    // ensure not booked
    if (slot.isBooked) return res.status(400).json({ message: 'Cannot remove booked slot' });
    availability.splice(slotIndex, 1);
    await prof.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Delete availability error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Doctor: update profile fields
router.put('/me/profile', protect, requireRole('doctor'), upload.single('avatar'), async (req, res) => {
  try {
    const updates = req.body;
    const prof = await DoctorProfile.findOne({ user: req.user.id });
    if (!prof) return res.status(404).json({ message: 'Profile not found' });
    // allowed updates
    const allowed = ['specialty', 'description', 'location', 'experience', 'languages', 'education', 'avatar'];
    allowed.forEach(k => {
      if (updates[k] !== undefined) prof[k] = updates[k];
    });
    if (req.file) {
      prof.avatar = `/uploads/avatars/${req.file.filename}`;
    }
    await prof.save();
    res.json(prof);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
