import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import PatientProfile from "../models/PatientProfile.js";

const router = express.Router();

// helper to create JWT
const createToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || "secret",
    { expiresIn: "7d" }
  );
};

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const user = await User.create({ name, email, password, role });

    try {
      // create empty profile for doctor or patient
      if (role === "doctor") {
        await DoctorProfile.create({ user: user._id });
      } else if (role === "patient") {
        await PatientProfile.create({ user: user._id });
      }
    } catch (profileErr) {
      // if profile creation fails, delete the user
      await User.findByIdAndDelete(user._id);
      return res.status(500).json({ message: "Failed to create profile" });
    }

    const token = createToken(user);
    res.json({ token, user });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Optional: validate role if provided
    if (role && user.role !== role) {
      return res.status(400).json({ message: "Invalid role for this account" });
    }

    const match = await bcrypt.compare(password, user.password);
    console.log('Login attempt for:', email, 'match:', match, 'stored hash starts with:', user.password.substring(0,10));
    if (!match) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = createToken(user);
    res.json({ token, user });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// LOGOUT (stateless, just respond OK)
router.post("/logout", (req, res) => {
  res.json({ message: "Logged out" });
});

// GET CURRENT USER
router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");

    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    // ✅ return plain user object instead of { user: ... }
    res.json(user);
  } catch (err) {
    console.error("Me error:", err);
    res.status(401).json({ message: "Invalid token" });
  }
});

export default router;

