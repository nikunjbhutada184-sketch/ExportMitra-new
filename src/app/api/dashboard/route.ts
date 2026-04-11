import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Get full user info
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, name: true, role: true, stage: true, onboardingComplete: true, businessType: true, productCategory: true },
  });

  // Calculate stage based on actual data
  const checklistTotal = await prisma.checklistItem.count({ where: { userId: session.id } });
  const checklistDone = await prisma.checklistItem.count({ where: { userId: session.id, docStatus: { in: ['available', 'uploaded', 'verified'] } } });
  const checklistMissing = await prisma.checklistItem.count({ where: { userId: session.id, docStatus: 'missing' } });
  const checklistRequested = await prisma.checklistItem.count({ where: { userId: session.id, docStatus: 'requested' } });

  const docTotal = await prisma.document.count({ where: { userId: session.id } });
  const docVerified = await prisma.document.count({ where: { userId: session.id, status: 'verified' } });
  const docPending = await prisma.document.count({ where: { userId: session.id, status: 'pending' } });

  const caTotal = await prisma.cARequest.count({ where: { requesterId: session.id } });
  const caCompleted = await prisma.cARequest.count({ where: { requesterId: session.id, status: 'completed' } });
  const caPending = await prisma.cARequest.count({ where: { requesterId: session.id, status: { in: ['submitted', 'assigned', 'in-progress'] } } });

  const unreadNotifs = await prisma.notification.count({ where: { userId: session.id, read: false } });

  // Auto-calculate stage
  let calculatedStage = 1;
  if (user?.onboardingComplete) calculatedStage = 2;      // Completed assessment
  if (checklistTotal > 0 && checklistDone > 0) calculatedStage = 2; // Working on checklist
  if (checklistRequested > 0 || caPending > 0) calculatedStage = 3; // Consultant Evaluation
  if (checklistTotal > 0 && checklistMissing === 0 && checklistRequested === 0) calculatedStage = 4; // All docs ready
  if (user?.stage === 5) calculatedStage = 5;              // Export active (manual)
  if (user?.stage === 6) calculatedStage = 6;              // Ongoing compliance (manual)

  // Update stage if changed
  if (user && calculatedStage !== user.stage && calculatedStage <= 4) {
    await prisma.user.update({ where: { id: session.id }, data: { stage: calculatedStage } });
  }

  // Get recent notifications for activity feed
  const recentNotifications = await prisma.notification.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  // Get documents with upcoming expiry (within 30 days)
  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const expiringDocs = await prisma.document.findMany({
    where: {
      userId: session.id,
      expiryDate: { gte: now, lte: thirtyDaysLater },
    },
  });

  return NextResponse.json({
    user: { ...user, stage: calculatedStage },
    checklist: { total: checklistTotal, completed: checklistDone, missing: checklistMissing, requested: checklistRequested },
    documents: { total: docTotal, verified: docVerified, pending: docPending },
    caRequests: { total: caTotal, completed: caCompleted, pending: caPending },
    notifications: { unread: unreadNotifs },
    recentActivity: recentNotifications,
    expiringDocs,
  });
}
