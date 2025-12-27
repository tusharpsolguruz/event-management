import Otp, { OtpType } from '../models/Otp';
import { sendEmail } from '../utils/email';
import crypto from 'crypto';

export const generateOtp = (): string => {
  return crypto.randomInt(100000, 999999).toString();
};

export const sendOtp = async (
  email: string,
  type: OtpType,
): Promise<string> => {
  const otp = '123456';
  await Otp.create({ email, otp, type });

  const emailOptions = {
    to: email,
    subject: 'Your OTP for verification',
    html: `<p>Your OTP is: <strong>${otp}</strong></p>`,
  };

  // await sendEmail(emailOptions);
  return otp;
};

export const verifyOtp = async (
  email: string,
  otp: string,
  type: OtpType,
): Promise<boolean> => {
  const otpRecord = await Otp.findOne({ email, otp, type });
  if (otpRecord) {
    await Otp.deleteOne({ _id: otpRecord._id });
    return true;
  }
  return false;
};
