import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser, destroySession } from '@/lib/auth';

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      console.error('Delete account: Unauthorized - no session user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log(`Deleting account for user: ${user.email} (${user.id})`);

    // Delete all related records first to avoid foreign key/referential integrity errors
    await prisma.$transaction([
      prisma.notification.deleteMany({ where: { userId: user.id } }),
      prisma.document.deleteMany({ where: { userId: user.id } }),
      prisma.document.deleteMany({ where: { uploadedById: user.id } }),
      prisma.checklistItem.deleteMany({ where: { userId: user.id } }),
      prisma.cARequest.deleteMany({ where: { requesterId: user.id } }),
      prisma.cARequest.deleteMany({ where: { assignedCAId: user.id } }),
      prisma.onboardingAnswer.deleteMany({ where: { userId: user.id } }),
      // Clear RawDocItems tied to any of the user's DocumentRequests
      prisma.rawDocItem.deleteMany({ 
        where: { documentRequest: { userId: user.id } } 
      }),
      prisma.documentRequest.deleteMany({ where: { userId: user.id } }),
      prisma.documentRequest.deleteMany({ where: { caId: user.id } }),
      prisma.update.deleteMany({ where: { createdById: user.id } }),
      prisma.documentReminder.deleteMany({ where: { userId: user.id } }),
      prisma.cHAAssignment.deleteMany({ where: { userId: user.id } }),
      prisma.businessProfile.deleteMany({ where: { userId: user.id } }),
      prisma.user.delete({ where: { id: user.id } }),
    ]);

    await destroySession();
    console.log(`Account deleted successfully for user: ${user.id}`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete account error detailed:', error);
    return NextResponse.json({ 
      error: 'Failed to delete account due to a database error. Please contact support.',
      details: error.message 
    }, { status: 500 });
  }
}
