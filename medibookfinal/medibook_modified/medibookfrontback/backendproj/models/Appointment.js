import mongoose from 'mongoose';
const appointmentSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'DoctorProfile' },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  datetime: { type: Date, required: true },
  location: { type: String },
  type: { type: String },
  reason: { type: String },
  status: { type: String, enum: ['Pending','Confirmed','Cancelled','Completed','Rescheduled'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model('Appointment', appointmentSchema);
