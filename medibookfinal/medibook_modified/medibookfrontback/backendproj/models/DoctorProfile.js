import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    isBooked: { type: Boolean, default: false },
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', default: null },
  },
  { _id: true }
);

const doctorProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    specialty: { type: String, default: '' },
    rating: { type: Number, default: 0 },
    reviews: { type: Number, default: 0 },
    experience: { type: Number },
    location: { type: String, default: '' },
    languages: [String],
    description: { type: String, default: '' },
    education: { type: String, default: '' },
    avatar: { type: String, default: '' },
    patients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    // availability is an array of slot objects
    availability: [slotSchema],
  },
  { timestamps: true }
);

const DoctorProfile = mongoose.model('DoctorProfile', doctorProfileSchema);
export default DoctorProfile;
