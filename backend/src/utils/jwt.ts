import jwt from 'jsonwebtoken';
import { JwtPayload } from '../types';

export const generateToken = (payload: JwtPayload): string => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '60m';
  const issuer = process.env.JWT_ISSUER || 'HotelManagementSystem';
  const audience = process.env.JWT_AUDIENCE || 'HotelManagementSystem';

  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(payload, secret, {
    expiresIn,
    issuer,
    audience,
  });
};

export const verifyToken = (token: string): JwtPayload => {
  const secret = process.env.JWT_SECRET;
  const issuer = process.env.JWT_ISSUER || 'HotelManagementSystem';
  const audience = process.env.JWT_AUDIENCE || 'HotelManagementSystem';

  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.verify(token, secret, {
    issuer,
    audience,
  }) as JwtPayload;
};

