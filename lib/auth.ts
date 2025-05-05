import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import User, { IUser } from '@/models/User';
import { connectToDatabase } from './mongodb';

const JWT_SECRET = process.env.JWT_SECRET || 'your-default-secret-key-change-in-production';

interface JwtPayload {
  userId: string;
}

export async function createToken(user: IUser) {
  const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
  return token;
}

export async function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) {
      return null;
    }

    const decoded = await verifyToken(token);
    
    if (!decoded) {
      return null;
    }

    await connectToDatabase();
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return null;
    }

    return user;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

export async function authenticateRequest(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value;

  if (!token) {
    return { isAuthenticated: false, user: null };
  }

  const decoded = await verifyToken(token);
  
  if (!decoded) {
    return { isAuthenticated: false, user: null };
  }

  await connectToDatabase();
  const user = await User.findById(decoded.userId).select('-password');
  
  if (!user) {
    return { isAuthenticated: false, user: null };
  }

  return { isAuthenticated: true, user };
}