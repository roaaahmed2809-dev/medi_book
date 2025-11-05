import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Appointment from '../models/Appointment.js';

dotenv.config();

async function seed(){
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/medibook');
  console.log('Connected for seeding');
  await Appointment.deleteMany({});
  await DoctorProfile.deleteMany({});
  await User.deleteMany({});

  const patient = new User({ name: 'John Doe', email: 'john@example.com', password: 'password123', role: 'patient' });
  await patient.save();

  const mollyUser = new User({ name: 'Molly', email: 'molly@example.com', password: 'password123', role: 'doctor' });
  await mollyUser.save();

  const mollyProfile = new DoctorProfile({
    user: mollyUser._id,
    specialty: 'Cardiologist',
    rating: 4.9,
    reviews: 324,
    experience: 15,
    location: 'Downtown Medical Center',
    nextAvailable: new Date(Date.now() + 1000*60*60*24),
    languages: ['English','Spanish'],
    description: 'Expert cardiologist with 15 years experience.',
    education: 'Harvard Medical School',
    avatar: '',
    availability: [
      {
        start: new Date(Date.now() + 1000*60*60*2), // 2 hours from now
        end: new Date(Date.now() + 1000*60*60*2 + 1000*60*30), // 30 min slot
        isBooked: false
      },
      {
        start: new Date(Date.now() + 1000*60*60*24 + 1000*60*60*9), // tomorrow 9am
        end: new Date(Date.now() + 1000*60*60*24 + 1000*60*60*9 + 1000*60*30),
        isBooked: false
      }
    ]
  });
  await mollyProfile.save();

  // sample appointments: one confirmed, one completed
  const appt1 = new Appointment({
    doctor: mollyUser._id,
    patient: patient._id,
    datetime: new Date(Date.now() + 1000*60*60*24*2),
    location: 'Downtown Medical Center',
    type: 'Consultation',
    reason: 'Chest pain',
    status: 'Confirmed'
  });
  await appt1.save();

  const appt2 = new Appointment({
    doctor: mollyUser._id,
    patient: patient._id,
    datetime: new Date(Date.now() - 1000*60*60*24*30),
    location: 'Downtown Medical Center',
    type: 'Follow-up',
    reason: 'Post-op check',
    status: 'Completed'
  });
  await appt2.save();

  console.log('Seed complete: John (patient), Molly (doctor) and sample appointments');
  process.exit(0);
}

seed().catch(err=> { console.error(err); process.exit(1); });
