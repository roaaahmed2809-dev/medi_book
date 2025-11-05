import mongoose from 'mongoose';

const doctorAvailabilitySchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  start: { type: Date, required: true },
  end: { type: Date, required: true }
}, { timestamps: true });

export default mongoose.model('DoctorAvailability', doctorAvailabilitySchema);
