import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyPassword, createSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Support both old format (email) and new format (identifier)
    const identifier = body.identifier || body.email;
    const password = body.password;

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Email/Phone and password are required' }, { status: 400 });
    }

    // Detect if identifier is email or phone
    const isEmail = identifier.includes('@');
    const isPhone = /^\d{10}$/.test(identifier.replace(/[^0-9]/g, ''));

    let user = null;

    if (isEmail) {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(identifier)) {
        return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
      }
      user = await prisma.user.findUnique({ where: { email: identifier } });
    } else if (isPhone) {
      const cleanPhone = identifier.replace(/[^0-9]/g, '');
      user = await prisma.user.findFirst({ where: { phone: cleanPhone } });
    } else {
      // For malformed input, we can still be specific or generic
      return NextResponse.json({ error: 'Please enter a valid email or 10-digit phone number' }, { status: 400 });
    }

    // Standardized generic error to prevent account enumeration
    const genericError = 'Invalid email/phone or password';

    if (!user) {
      return NextResponse.json({ error: genericError }, { status: 401 });
    }

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return NextResponse.json({ error: genericError }, { status: 401 });
    }

    await createSession({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: user.company,
      avatar: user.avatar,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
