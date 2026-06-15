import { Request, Response } from 'express';
import { sendOtpEmail } from '../services/otpService.js';
import User from '../models/User.js';

// In a real app, store OTPs in DB with expiration or Redis.
const otpStore = new Map<string, { otp: string, expires: number }>();

export const requestOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes

    otpStore.set(email, { otp, expires });
    await sendOtpEmail(email, otp);

    res.status(200).json({ message: 'OTP sent successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body;
    
    const record = otpStore.get(email);
    if (!record) {
      res.status(400).json({ message: 'OTP not requested or expired' });
      return;
    }

    if (Date.now() > record.expires) {
      otpStore.delete(email);
      res.status(400).json({ message: 'OTP expired' });
      return;
    }

    if (record.otp === otp) {
      otpStore.delete(email);
      res.status(200).json({ message: 'OTP verified successfully' });
    } else {
      res.status(400).json({ message: 'Invalid OTP' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
