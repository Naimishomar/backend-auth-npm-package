import { Request, Response } from 'express';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/jwt.js';
import { redis } from '../utils/redis.js';
import { sendVerificationEmail } from '../services/emailService.js';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firstName, lastName, email, password, phoneNumber, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      phoneNumber,
      role: role || 'USER',
    });

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Save to Redis with 10 mins expiry
    await redis.setex(`verify:email:${user.email}`, 600, otp);

    // Send email
    await sendVerificationEmail(user.email, otp);

    const accessToken = generateAccessToken((user._id as any).toString());
    const refreshToken = generateRefreshToken((user._id as any).toString());

    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({
      message: 'Registration successful. Please check your email for the verification code.',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
      accessToken,
      refreshToken,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const accessToken = generateAccessToken((user._id as any).toString());
    const refreshToken = generateRefreshToken((user._id as any).toString());

    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      user: {
        id: user._id,
        firstName: (user as any).firstName,
        lastName: (user as any).lastName,
        email: user.email,
        role: (user as any).role,
      },
      accessToken,
      refreshToken,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      res.status(401).json({ message: 'Refresh token is required' });
      return;
    }

    let decoded: any;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      res.status(401).json({ message: 'Invalid refresh token' });
      return;
    }

    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== token) {
      res.status(401).json({ message: 'Invalid refresh token' });
      return;
    }

    const accessToken = generateAccessToken((user._id as any).toString());
    const newRefreshToken = generateRefreshToken((user._id as any).toString());

    user.refreshToken = newRefreshToken;
    await user.save();

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      res.status(400).json({ message: 'Email and OTP are required' });
      return;
    }
    
    const storedOtp = await redis.get(`verify:email:${email}`);

    if (!storedOtp) {
      res.status(400).json({ message: 'OTP expired or not found' });
      return;
    }

    if (storedOtp !== otp) {
      res.status(400).json({ message: 'Invalid OTP' });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    user.isEmailVerified = true;
    await user.save();
    
    await redis.del(`verify:email:${email}`);
    res.json({ message: 'Email verified successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const resendVerification = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ message: 'Email is required' });
      return;
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (user.isEmailVerified) {
      res.status(400).json({ message: 'Email is already verified' });
      return;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await redis.setex(`verify:email:${user.email}`, 600, otp);

    await sendVerificationEmail(user.email, otp);

    res.json({ message: 'Verification email sent' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    await User.findByIdAndUpdate(userId, { refreshToken: null });
    res.json({ message: 'Logged out successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById((req as any).user.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
