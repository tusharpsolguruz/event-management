
import mongoose, { Document, Schema } from 'mongoose';

export enum OtpType {
  EMAIL_VERIFICATION = 'email-verification',
  PASSWORD_RESET = 'password-reset',
}

export interface IOtp extends Document {
  email: string;
  otp: string;
  type: OtpType;
  createdAt: Date;
}

const otpSchema: Schema<IOtp> = new Schema({
  email: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: Object.values(OtpType),
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '10m', // OTP expires in 10 minutes
  },
});

const Otp = mongoose.model<IOtp>('Otp', otpSchema);

export default Otp;
