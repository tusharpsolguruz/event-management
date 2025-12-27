import User, { IUser } from '@/models/User';
import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token is required' });
  }

  const token = authHeader.split(' ')[1];

  console.log(process.env.JWT_SECRET);
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your_jwt_secret',
    ) as JwtPayload;

    console.log('Decoded JWT:', decoded);
    const user = await User.findById(decoded.id);

    if (!user) {
      console.warn('User not found for id:', decoded?.id);
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    let message = 'Authentication failed';
    if (error instanceof Error) {
      message = error.message;
    }
    return res.status(401).json({ message });
  }
};

export const role = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
};
