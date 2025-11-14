// src/middleware/auth.js
import jwt from 'jsonwebtoken';
import { User } from '../models/index.model.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';

export const verifyToken = (options = {}) => {
  const { required = true } = options;

  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        if (required) return res.status(401).json({ error: 'No token provided' });
        req.user = null;
        return next();
      }

      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      const user = await User.findByPk(decoded.id, {
        attributes: ['id', 'username', 'email', 'wallet_address'], // include wallet if needed later
      });

      if (!user) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      req.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        // wallet_address: user.wallet_address,  // NEVER expose in JWT or req.user
      };

      next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Token expired' });
      }
      if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({ error: 'Invalid token' });
      }
      res.status(500).json({ error: 'Server error' });
    }
  };
};