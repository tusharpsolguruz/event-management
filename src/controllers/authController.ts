/// <reference path="../types/express/index.d.ts" />

import { Request, Response } from 'express';
import User from '../models/User';
import Token from '../models/Token';
import { sendOtp, verifyOtp } from '../services/otpService';
import { OtpType } from '../models/Otp';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

export const register = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ status: false, message: 'User already exists' });
    }

    const user = new User({ name, email, password, role });
    await user.save();

    await sendOtp(email, OtpType.EMAIL_VERIFICATION);

    return res
      .status(201)
      .json({ status: true, message: 'User registered. OTP sent to email.' });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { email, password, fcmToken } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ status: false, message: 'User not found' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ status: false, message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        status: false,
        message: 'Please verify your email before logging in.',
      });
    }

    const expiresIn = '1d'; // Token validity
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
      expiresIn,
    });
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day from now

    await Token.findOneAndDelete({ user: user._id });

    const newToken = new Token({
      user: user._id,
      jwtToken: token,
      fcmToken: fcmToken,
      expiresAt: expiresAt,
    });
    await newToken.save();

    return res.status(200).json({
      status: true,
      message: 'Logged in successfully.',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

export const verifyEmail = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { email, otp, fcmToken } = req.body;

    const isValid = await verifyOtp(email, otp, OtpType.EMAIL_VERIFICATION);

    if (!isValid) {
      return res
        .status(400)
        .json({ status: false, message: 'Invalid or expired OTP' });
    }

    // Prepare update object to avoid overwriting fcmToken with undefined
    const updateData: { isVerified: boolean; fcmToken?: string } = {
      isVerified: true,
    };
    if (fcmToken) {
      updateData.fcmToken = fcmToken;
    }

    const user = await User.findOneAndUpdate({ email }, updateData, {
      new: true,
    });

    if (!user) {
      return res.status(404).json({ status: false, message: 'User not found' });
    }

    console.log(process.env.JWT_SECRET);
    const expiresIn = '1d'; // Token validity
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET as string,
      {
        expiresIn,
      },
    );
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day from now

    // Ensure single session by deleting old token
    await Token.findOneAndDelete({ user: user._id });

    const newToken = new Token({
      user: user._id,
      jwtToken: token,
      fcmToken: user.fcmToken, // Use the fcmToken from the updated user object
      expiresAt: expiresAt,
    });
    await newToken.save();

    return res.status(200).json({
      status: true,
      message: 'Email verified successfully',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          fcmToken: user.fcmToken,
        },
      },
    });
  } catch (error) {
    console.error('Email verification error:', error);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ status: false, message: 'User not found' });
    }

    await sendOtp(email, OtpType.PASSWORD_RESET);

    return res
      .status(200)
      .json({ status: true, message: 'Password reset OTP sent to email' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { email, otp, newPassword } = req.body;

    const isValid = await verifyOtp(email, otp, OtpType.PASSWORD_RESET);

    if (!isValid) {
      return res
        .status(400)
        .json({ status: false, message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ status: false, message: 'User not found' });
    }

    user.password = newPassword;
    await user.save();

    return res
      .status(200)
      .json({ status: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

export const verifyToken = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    if (!req.user) {
      return res.status(401).json({ status: false, message: 'Unauthorized' });
    }

    return res.status(200).json({
      status: true,
      message: 'Token is valid.',
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};
