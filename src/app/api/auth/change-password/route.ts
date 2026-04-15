import { NextResponse } from 'next/server';
import { getSession, verifyPassword, hashPassword } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { validatePassword } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Both current and new passwords are required' }, { status: 400 });
    }

    // Password complexity validation
    const passwordCheck = validatePassword(newPassword);
    if (!passwordCheck.isValid) {
      return NextResponse.json({ error: passwordCheck.error }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.id },
    });

    if (!user || (!user.password && currentPassword !== 'demo')) {
      // Allow overriding if no password is set (demo accounts might not have real hashes in some iterations)
      return NextResponse.json({ error: 'User not found or invalid flow' }, { status: 400 });
    }

    // Verify current password
    if (user.password) {
      const isValid = await verifyPassword(currentPassword, user.password);
      if (!isValid) {
        return NextResponse.json({ error: 'Incorrect current password' }, { status: 400 });
      }

      // Prevent changing to the same password
      const isReusing = await verifyPassword(newPassword, user.password);
      if (isReusing) {
        return NextResponse.json({ error: 'New password cannot be the same as your current password' }, { status: 400 });
      }
    }

    const newHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: newHash },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Change password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
