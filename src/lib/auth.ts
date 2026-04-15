import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import prisma from './prisma';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string | null;
  avatar: string | null;
}

const JWT_SECRET_STRING = process.env.JWT_SECRET;
if (!JWT_SECRET_STRING && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET environment variable is not set in production!');
}

const SECRET = new TextEncoder().encode(
  JWT_SECRET_STRING || 'fallback-secret-for-development-only-do-not-use-in-prod-xyz123'
);
const SESSION_EXPIRATION_DAYS = 7; // Industry standard for seamless web login without refresh-token overhead

export async function createSession(user: SessionUser): Promise<void> {
  // Generate a secure JWT token containing the user payload
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_EXPIRATION_DAYS}d`)
    .sign(SECRET);

  // Set the encrypted token as an HttpOnly secure cookie
  const cookieStore = await cookies();
  cookieStore.set('session', token, {
    httpOnly: true, // Prevents JavaScript XSS attacks
    secure: process.env.NODE_ENV === 'production', // Use secure cookies in production only (requires HTTPS)
    sameSite: 'lax', // Protects against CSRF
    maxAge: 60 * 60 * 24 * SESSION_EXPIRATION_DAYS,
    path: '/',
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('session')?.value;
  
  if (!sessionToken) return null;
  
  try {
    // Cryptographically verify and decode the token
    const { payload } = await jwtVerify(sessionToken, SECRET);
    
    // Extrapolate the SessionUser from the verified payload
    return {
      id: payload.id as string,
      name: payload.name as string,
      email: payload.email as string,
      role: payload.role as string,
      company: (payload.company as string) || null,
      avatar: (payload.avatar as string) || null,
    };
  } catch (error) {
    console.error('JWT Verification failed:', error);
    // Explicitly delete the corrupted or legacy JSON cookie so they can log in fresh
    cookieStore.delete('session');
    // If the token is manually tampered with, expired, or invalid, we reject it
    return null;
  }
}

export async function destroySession(): Promise<void> {
  // Instantly expire and clear the cookie, matching industry logout flows
  const cookieStore = await cookies();
  cookieStore.delete('session');
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      company: true,
      avatar: true,
      onboardingComplete: true,
    },
  });
  return user;
}
