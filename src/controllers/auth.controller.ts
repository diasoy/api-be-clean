import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../utils/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Login Controller
 * POST /api/auth/login
 * Body: { username: string, password: string }
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    // Validasi input
    if (!username || !password) {
      res.status(400).json({
        success: false,
        message: 'Username dan password harus diisi'
      });
      return;
    }

    // Cari user berdasarkan username
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        fullName: true,
        passwordHash: true,
        isActive: true
      }
    });

    // Cek apakah user ditemukan
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Username atau password salah'
      });
      return;
    }

    // Cek apakah user aktif
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Akun tidak aktif. Hubungi administrator'
      });
      return;
    }

    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Username atau password salah'
      });
      return;
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        fullName: user.fullName
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
    );

    // Kirim response sukses
    res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat login',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
