import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import doctorRoutes from './routes/doctors.js';
import appointmentRoutes from './routes/appointments.js';
import patientRoutes from './routes/patients.js';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import path from 'path';
import usersRoutes from './routes/users.js';
import { fileURLToPath } from 'url';
import multer from 'multer';

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true, credentials: true }));
app.use(express.json());

// __dirname workaround for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer config for avatar uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'uploads', 'avatars'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Serve static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Load swagger.json safely
const swaggerDocument = JSON.parse(
  fs.readFileSync(path.join(__dirname, './docs/swagger.json'), 'utf-8')
);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
console.log('Swagger docs available at http://localhost:' + (process.env.PORT || 5000) + '/api-docs');

const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/doctor_app';

mongoose
  .connect(MONGO)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/users', usersRoutes);

app.get('/', (_, res) => res.json({ message: 'API running' }));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
