import request from 'supertest';
import express from 'express';
import authRoutes from '../routes/authRoutes';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import Token from '../models/Token';

jest.mock('../models/User');
jest.mock('../models/Token');
jest.mock('jsonwebtoken');

const app = express();
app.use(express.json());
app.use('/api', authRoutes);

describe('Auth Endpoints', () => {
  beforeEach(() => {
    jest.resetAllMocks();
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
