import express from 'express';
import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import DoctorProfile from '../models/DoctorProfile.js';
import PatientProfile from '../models/PatientProfile.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/appointments
 * @desc    Book an appointment for a patient with a doctor
 * @access  Private (patient)
 */
router.post('/', protect, async (req, res) => {
  try {
    const { doctorProfileId, slotId } = req.body;
    if (!doctorProfileId || !slotId) {
      return res.status(400).json({ message: 'Missing doctorProfileId or slotId' });
    }

    const docProfile = await DoctorProfile.findById(doctorProfileId);
    if (!docProfile) return res.status(404).json({ message: 'Doctor not found' });

    const slot = docProfile.availability.id(slotId);
    if (!slot) return res.status(400).json({ message: 'Slot not found' });
    if (slot.isBooked) return res.status(400).json({ message: 'Slot already booked' });

    const appt = new Appointment({
      doctor: docProfile.user,
      doctorProfile: docProfile._id,
      patient: req.user.id,
      datetime: slot.start,
      status: 'Pending',
    });
    await appt.save();

    // Mark slot booked
    slot.isBooked = true;
    slot.appointmentId = appt._id;
    await docProfile.save();

    // Update relationships
    if (!docProfile.patients.includes(req.user.id)) {
      docProfile.patients.push(req.user.id);
      await docProfile.save();
    }

    const patProfile = await PatientProfile.findOne({ user: req.user.id });
    if (patProfile && !patProfile.doctors.includes(docProfile.user)) {
      patProfile.doctors.push(docProfile.user);
      await patProfile.save();
    }

    await appt.populate('doctor', 'name email');
    await appt.populate('patient', 'name email');
    await appt.populate('doctorProfile', 'specialty description location avatar experience languages education');

    res.json(appt);
  } catch (err) {
    console.error('Create appointment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/appointments/my
 * @desc    Get logged in user's appointments (patient or doctor)
 * @access  Private
 */
router.get('/my', protect, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') {
      filter.patient = req.user.id;
    } else if (req.user.role === 'doctor') {
      filter.doctor = req.user.id;
    }

    const appts = await Appointment.find(filter)
      .populate('doctor', 'name email avatar')
      .populate('patient', 'name email avatar')
      .populate('doctorProfile', 'specialty description location avatar experience languages education')
      .sort({ datetime: 1 });

    res.json(appts);
  } catch (err) {
    console.error('Get my appointments error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   PUT /api/appointments/:id/status
 * @desc    Doctor confirms or cancels appointment, patient cancels pending
 * @access  Private
 */
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['Confirmed', 'Cancelled', 'Rescheduled', 'Completed'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });

    if (req.user.role === 'doctor') {
      console.log('Doctor confirming appointment:', { apptDoctor: appt.doctor.toString(), reqUserId: req.user.id.toString(), apptId: appt._id });
      if (appt.doctor.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: 'Not your appointment' });
      }
    } else if (req.user.role === 'patient') {
      if (appt.patient.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: 'Not your appointment' });
      }
      if (appt.status !== 'Pending') {
        return res.status(400).json({ message: 'Can only cancel pending appointments' });
      }
      if (status !== 'Cancelled') {
        return res.status(400).json({ message: 'Patients can only cancel' });
      }
    } else {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    appt.status = status;
    await appt.save();

    // If cancelled, unbook the slot
    if (status === 'Cancelled') {
      const docProfile = await DoctorProfile.findById(appt.doctorProfile);
      if (docProfile) {
        const slot = docProfile.availability.find(s => s.appointmentId && s.appointmentId.toString() === appt._id.toString());
        if (slot) {
          slot.isBooked = false;
          slot.appointmentId = null;
          await docProfile.save();
        }
      }
    }

    res.json(appt);
  } catch (err) {
    console.error('Update appointment status error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/appointments/doctor/:doctorId
 * @desc    Get all appointments for a specific doctor (for patients to view availability/history)
 * @access  Public
 */
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.doctorId)) {
      return res.status(400).json({ message: 'Invalid doctor ID' });
    }
    const appts = await Appointment.find({ doctor: req.params.doctorId })
      .populate('patient', 'name email')
      .sort({ datetime: 1 });

    res.json(appts);
  } catch (err) {
    console.error('Get doctor appointments error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
