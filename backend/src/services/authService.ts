import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { LoginRequest, AuthResponse, JwtPayload } from '../types';
import { generateToken } from '../utils/jwt';

export class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email: credentials.email },
    });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isValidPassword = await bcrypt.compare(
      credentials.password,
      user.passwordHash
    );

    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    const payload: JwtPayload = {
      email: user.email,
      role: user.role,
      userId: user.id,
    };

    const accessToken = generateToken(payload);

    return {
      accessToken,
      email: user.email,
      roles: [user.role],
    };
  }

  async refreshToken(email: string): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const payload: JwtPayload = {
      email: user.email,
      role: user.role,
      userId: user.id,
    };

    const accessToken = generateToken(payload);

    return {
      accessToken,
      email: user.email,
      roles: [user.role],
    };
  }

  async logout(): Promise<void> {
    // In a real application, you might want to blacklist the token
    // For now, we'll just return success
  }
}

