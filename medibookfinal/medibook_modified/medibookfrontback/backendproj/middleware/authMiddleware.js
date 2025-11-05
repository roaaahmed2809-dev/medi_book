import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export const protect = async (req,res,next)=>{
  try{
    const header = req.headers.authorization;
    if(!header) return res.status(401).json({ message: 'No token' });
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if(!user) return res.status(401).json({ message: 'User not found' });
    req.user = { id: user._id, role: user.role, name: user.name, email: user.email };
    next();
  }catch(err){
    console.error(err);
    res.status(401).json({ message: 'Not authorized' });
  }
};
export const requireRole = (role) => (req,res,next)=>{
  if(!req.user) return res.status(401).json({ message: 'Not authorized' });
  if(req.user.role !== role) return res.status(403).json({ message: 'Forbidden' });
  next();
};
