import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/jwt.js';

export class AuthService {
  static async register(userData: any) {
    const { firstName, lastName, email, password, phoneNumber, role } = userData;

    const userExists = await User.findOne({ email });
    if (userExists) {
      throw new Error('User already exists');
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
    const { redis } = await import('../utils/redis.js');
    await redis.setex(`verify:email:${user.email}`, 600, otp);

    // Send email
    const { sendVerificationEmail } = await import('./emailService.js');
    await sendVerificationEmail(user.email, otp);

    const accessToken = generateAccessToken((user._id as any).toString());
    const refreshToken = generateRefreshToken((user._id as any).toString());

    user.refreshToken = refreshToken;
    await user.save();

    return {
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
    };
  }

  static async login(credentials: any) {
    const { email, password } = credentials;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Explicitly use bcrypt to compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const accessToken = generateAccessToken((user._id as any).toString());
    const refreshToken = generateRefreshToken((user._id as any).toString());

    user.refreshToken = refreshToken;
    await user.save();

    return {
      user: {
        id: user._id,
        firstName: (user as any).firstName,
        lastName: (user as any).lastName,
        email: user.email,
        role: (user as any).role,
      },
      accessToken,
      refreshToken,
    };
  }

  static async refresh(token: string) {
    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id);

      if (!user || user.refreshToken !== token) {
        throw new Error('Invalid refresh token');
      }

      const accessToken = generateAccessToken((user._id as any).toString());
      const refreshToken = generateRefreshToken((user._id as any).toString());

      user.refreshToken = refreshToken;
      await user.save();

      return { accessToken, refreshToken };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  static async verifyEmail(email: string, otp: string) {
    const { redis } = await import('../utils/redis.js');
    const storedOtp = await redis.get(`verify:email:${email}`);

    if (!storedOtp) {
      throw new Error('OTP expired or not found');
    }

    if (storedOtp !== otp) {
      throw new Error('Invalid OTP');
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('User not found');
    }

    user.isEmailVerified = true;
    await user.save();
    
    await redis.del(`verify:email:${email}`);
    return { message: 'Email verified successfully' };
  }

  static async resendVerification(email: string) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('User not found');
    }

    if (user.isEmailVerified) {
      throw new Error('Email is already verified');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const { redis } = await import('../utils/redis.js');
    await redis.setex(`verify:email:${user.email}`, 600, otp);

    const { sendVerificationEmail } = await import('./emailService.js');
    await sendVerificationEmail(user.email, otp);

    return { message: 'Verification email sent' };
  }

  static async logout(userId: string) {
    await User.findByIdAndUpdate(userId, { refreshToken: null });
  }
}
