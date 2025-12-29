import request from 'supertest';
import express from 'express';
import authRoutes from '../routes/authRoutes';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import Token from '../models/Token';
import { sendOtp, verifyOtp } from '../services/otpService';

jest.mock('../models/User');
jest.mock('../models/Token');
jest.mock('jsonwebtoken');
jest.mock('../services/otpService');

const app = express();
app.use(express.json());
app.use('/api', authRoutes);

describe('Auth Endpoints', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('POST /api/register', () => {
    it('should register a new user successfully', async () => {
      (User.findOne as jest.Mock).mockResolvedValue(null);
      const mockUser = {
        _id: 'someid',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
        save: jest.fn().mockResolvedValue(true),
      };
      (User as any).mockImplementation(() => mockUser);
      (sendOtp as jest.Mock).mockResolvedValue(true);

      const res = await request(app)
        .post('/api/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
          role: 'user',
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body.message).toEqual('User registered. OTP sent to email.');
    });

    it('should return 400 if user already exists', async () => {
      (User.findOne as jest.Mock).mockResolvedValue({ _id: 'someid' });

      const res = await request(app)
        .post('/api/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
          role: 'user',
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.message).toEqual('User already exists');
    });
  });

  describe('POST /api/verify-email', () => {
    it('should verify email successfully', async () => {
        const mockUser = {
            _id: 'someid',
            name: 'Test User',
            email: 'test@example.com',
            role: 'user',
            fcmToken: 'somefcmtoken'
        };
        (verifyOtp as jest.Mock).mockResolvedValue(true);
        (User.findOneAndUpdate as jest.Mock).mockResolvedValue(mockUser);
        (jwt.sign as jest.Mock).mockReturnValue('sometoken');
        (Token.findOneAndDelete as jest.Mock).mockResolvedValue(null);

        const res = await request(app)
            .post('/api/verify-email')
            .send({
                email: 'test@example.com',
                otp: '123456',
                fcmToken: 'somefcmtoken'
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.message).toEqual('Email verified successfully');
        expect(res.body.data).toHaveProperty('token', 'sometoken');
    });

    it('should return 400 for invalid OTP', async () => {
        (verifyOtp as jest.Mock).mockResolvedValue(false);

        const res = await request(app)
            .post('/api/verify-email')
            .send({
                email: 'test@example.com',
                otp: 'wrongotp',
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body.message).toEqual('Invalid or expired OTP');
    });
  });

  describe('POST /api/forgot-password', () => {
    it('should send password reset OTP successfully', async () => {
        (User.findOne as jest.Mock).mockResolvedValue({ _id: 'someid' });
        (sendOtp as jest.Mock).mockResolvedValue(true);

        const res = await request(app)
            .post('/api/forgot-password')
            .send({ email: 'test@example.com' });

        expect(res.statusCode).toEqual(200);
        expect(res.body.message).toEqual('Password reset OTP sent to email');
    });

    it('should return 404 if user not found', async () => {
        (User.findOne as jest.Mock).mockResolvedValue(null);

        const res = await request(app)
            .post('/api/forgot-password')
            .send({ email: 'test@example.com' });

        expect(res.statusCode).toEqual(404);
        expect(res.body.message).toEqual('User not found');
    });
  });

  describe('POST /api/reset-password', () => {
    it('should reset password successfully', async () => {
        const mockUser = {
            _id: 'someid',
            password: 'newpassword',
            save: jest.fn().mockResolvedValue(true),
        };
        (verifyOtp as jest.Mock).mockResolvedValue(true);
        (User.findOne as jest.Mock).mockResolvedValue(mockUser);

        const res = await request(app)
            .post('/api/reset-password')
            .send({
                email: 'test@example.com',
                otp: '123456',
                newPassword: 'newpassword'
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.message).toEqual('Password reset successfully');
    });

    it('should return 400 for invalid OTP', async () => {
        (verifyOtp as jest.Mock).mockResolvedValue(false);

        const res = await request(app)
            .post('/api/reset-password')
            .send({
                email: 'test@example.com',
                otp: 'wrongotp',
                newPassword: 'newpassword'
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body.message).toEqual('Invalid or expired OTP');
    });
  });

  it('should login a user successfully', async () => {
    const mockUser = {
      _id: 'someid',
      name: 'Test User',
      email: 'testuser@example.com',
      role: 'user',
      isVerified: true,
      comparePassword: jest.fn().mockResolvedValue(true),
    };
    (User.findOne as jest.Mock).mockResolvedValue(mockUser);
    (jwt.sign as jest.Mock).mockReturnValue('sometoken');
    (Token.findOneAndDelete as jest.Mock).mockResolvedValue(null);


    const res = await request(app)
      .post('/api/login')
      .send({
        email: 'testuser@example.com',
        password: 'password123',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body.data).toHaveProperty('token', 'sometoken');
  });

  it('should return 401 for invalid credentials', async () => {
    const mockUser = {
      _id: 'someid',
      name: 'Test User',
      email: 'testuser@example.com',
      role: 'user',
      isVerified: true,
      comparePassword: jest.fn().mockResolvedValue(false),
    };
    (User.findOne as jest.Mock).mockResolvedValue(mockUser);
    const res = await request(app)
      .post('/api/login')
      .send({
        email: 'testuser@example.com',
        password: 'wrongpassword',
      });
    expect(res.statusCode).toEqual(401);
  });

  it('should verify a valid token', async () => {
    const mockUser = { id: 'someid', role: 'user' };
    (jwt.verify as jest.Mock).mockReturnValue(mockUser);
    (User.findById as jest.Mock).mockResolvedValue({ _id: 'someid', name: 'Test User', email: 'testuser@example.com', role: 'user' });

    const res = await request(app)
      .get('/api/verify-token')
      .set('Authorization', 'Bearer validtoken');
    expect(res.statusCode).toEqual(200);
  });

  it('should return 401 for missing token', async () => {
    const res = await request(app)
      .get('/api/verify-token');
    expect(res.statusCode).toEqual(401);
  });

  it('should return 401 for invalid token', async () => {
    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const res = await request(app)
      .get('/api/verify-token')
      .set('Authorization', 'Bearer invalidtoken');
    expect(res.statusCode).toEqual(401);
  });
});
