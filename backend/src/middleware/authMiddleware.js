import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // passwordChangedAt explicitly select karein (select: false hai)
      req.user = await User.findById(decoded.id).select(
        '-password +passwordChangedAt'
      );

      if (!req.user) {
        return res.status(401).json({ message: 'User no longer exists' });
      }

      // 🔒 SECURITY: Password reset ke baad purana token invalid
      if (
        req.user.passwordChangedAt &&
        decoded.iat < req.user.passwordChangedAt.getTime() / 1000
      ) {
        return res.status(401).json({
          message: 'Password was recently changed. Please log in again.',
        });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};