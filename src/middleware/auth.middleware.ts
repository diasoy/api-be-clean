import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

// Extend Express Request type to include user data
export interface AuthRequest extends Request {
  user?: {
    id: string;
    username: string;
    fullName: string;
  };
}

/**
 * Authentication Middleware
 * Verifies JWT token from Authorization header
 * Format: Authorization: Bearer <token>
 */
export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    // Check if token exists
    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Token tidak ditemukan. Silakan login terlebih dahulu'
      });
      return;
    }

    // Verify token
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        // Token invalid or expired
        if (err.name === 'TokenExpiredError') {
          res.status(401).json({
            success: false,
            message: 'Token sudah kadaluarsa. Silakan login kembali'
          });
          return;
        }

        res.status(403).json({
          success: false,
          message: 'Token tidak valid'
        });
        return;
      }

      // Attach user data to request
      req.user = decoded as {
        id: string;
        username: string;
        fullName: string;
      };

      // Continue to next middleware or route handler
      next();
    });
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat verifikasi token'
    });
  }
};

/**
 * Optional: Middleware to get user info if token is present
 * but doesn't block if token is missing
 */
export const optionalAuth = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    next();
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (!err && decoded) {
      req.user = decoded as {
        id: string;
        username: string;
        fullName: string;
      };
    }
    next();
  });
};
