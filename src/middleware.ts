import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// Define the paths that don't require authentication
const publicPaths = ['/', '/login', '/signup', '/api/auth/login', '/api/auth/signup', '/api/auth/logout'];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  // Public paths bypass auth checks
  if (publicPaths.includes(path) || path.startsWith('/_next') || path.startsWith('/static')) {
    return NextResponse.next();
  }

  // Check for session cookie
  const sessionToken = request.cookies.get('session')?.value;
  
  if (!sessionToken) {
    console.log(`[Middleware] No session token found for path ${path}. Redirecting to /login`);
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const JWT_SECRET_STRING = process.env.JWT_SECRET;
    if (!JWT_SECRET_STRING && process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable is not set in production!');
    }
    const SECRET = new TextEncoder().encode(
      JWT_SECRET_STRING || 'fallback-secret-for-development-only-do-not-use-in-prod-xyz123'
    );
    // Vefify token cryptographically over the Edge
    await jwtVerify(sessionToken, SECRET);
    
    // Everything checks out
    return NextResponse.next();
  } catch (error) {
    console.error(`[Middleware] JWT verification failed for path ${path}:`, error);
    // Clear cookie forcefully and redirect
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('session');
    return response;
  }
}

export const config = {
  // Use a targeted matcher to run on specific secure paths rather than all API routes
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/documents/:path*',
    '/compliance/:path*',
    '/admin/:path*',
    '/settings/:path*'
  ],
};
