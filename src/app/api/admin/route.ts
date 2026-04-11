import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// Admin API — dashboard stats, user/CA management, CA assignment, activities

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const section = searchParams.get('section') || 'dashboard';

  if (section === 'dashboard') {
    const [totalUsers, totalCAs, activeRequests, pendingDocs, completedCases, recentUploads] = await Promise.all([
      prisma.user.count({ where: { role: 'business' } }),
      prisma.user.count({ where: { role: 'ca' } }),
      prisma.documentRequest.count({ where: { status: { notIn: ['completed'] } } }),
      prisma.checklistItem.count({ where: { docStatus: 'missing' } }),
      prisma.documentRequest.count({ where: { status: 'completed' } }),
      prisma.document.count({ where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } }),
    ]);
    return NextResponse.json({ totalUsers, totalCAs, activeRequests, pendingDocs, completedCases, recentUploads });
  }

  if (section === 'cas') {
    const cas = await prisma.user.findMany({
      where: { role: 'ca' },
      select: {
        id: true, name: true, email: true, phone: true, company: true,
        docRequestsHandled: { select: { id: true, status: true, userId: true, user: { select: { name: true } } } },
      },
    });
    return NextResponse.json({ cas });
  }

  if (section === 'users') {
    const users = await prisma.user.findMany({
      where: { role: 'business' },
      select: {
        id: true, name: true, email: true, company: true, phone: true,
        businessType: true, productCategory: true, industry: true, targetCountry: true,
        stage: true, onboardingComplete: true,
        docRequestsSent: { select: { caId: true, status: true, ca: { select: { name: true } } } },
        checklistItems: { select: { docStatus: true } },
      },
    });
    return NextResponse.json({ users });
  }

  if (section === 'activities') {
    const activities = await prisma.notification.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, role: true } } },
    });
    return NextResponse.json({ activities });
  }

  return NextResponse.json({ error: 'Invalid section' }, { status: 400 });
}

// Admin assigns or changes CA for a user
export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { userId, caId } = body;

  // Update all pending document requests for this user to the new CA
  await prisma.documentRequest.updateMany({
    where: { userId, status: { notIn: ['completed'] } },
    data: { caId },
  });

  // Create notification for CA
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
  if (caId) {
    await prisma.notification.create({
      data: {
        userId: caId,
        title: 'Admin assigned you a new client',
        message: `You have been assigned to client ${user?.name || 'Unknown'}. Please review their document requests.`,
        type: 'action',
        link: '/ca-clients',
      },
    });
  }

  return NextResponse.json({ success: true });
}
