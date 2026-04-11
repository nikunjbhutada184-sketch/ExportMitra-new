import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// CA uploads final document for a user's request

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'ca') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { requestId, documentName, fileUrl, issueDate, expiryDate, remarks } = body;

  const docRequest = await prisma.documentRequest.update({
    where: { id: requestId },
    data: {
      status: 'completed',
      finalDocUrl: fileUrl || `/uploads/${Date.now()}_final_${documentName?.replace(/\s/g, '_')}.pdf`,
      finalDocName: documentName,
      issueDate: issueDate ? new Date(issueDate) : new Date(),
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      remarks: remarks || null,
    },
  });

  // Create a Document record for the user
  await prisma.document.create({
    data: {
      userId: docRequest.userId,
      uploadedById: session.id,
      name: documentName || docRequest.documentName,
      type: docRequest.documentType,
      status: 'verified',
      fileUrl: docRequest.finalDocUrl,
      issueDate: issueDate ? new Date(issueDate) : new Date(),
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      remarks: remarks || null,
    },
  });

  // Update checklist item to completed
  if (docRequest.checklistItemId) {
    await prisma.checklistItem.update({
      where: { id: docRequest.checklistItemId },
      data: { docStatus: 'completed', completed: true },
    });
  }

  // Notify user
  await prisma.notification.create({
    data: {
      userId: docRequest.userId,
      title: `Consultant uploaded ${documentName || docRequest.documentName}`,
      message: `your Consultant has uploaded your ${documentName || docRequest.documentName} document. You can now download it from the Documents section.`,
      type: 'success',
      link: '/documents',
    },
  });

  // === AUTO-ADD TO DOCUMENT REMINDERS ===
  if (expiryDate) {
    const reminderExpiry = new Date(expiryDate);

    // Check if auto-reminder already exists for this document
    const existingReminder = await prisma.documentReminder.findFirst({
      where: {
        userId: docRequest.userId,
        documentName: documentName || docRequest.documentName,
        source: 'auto',
      },
    });

    if (existingReminder) {
      // Update existing reminder
      await prisma.documentReminder.update({
        where: { id: existingReminder.id },
        data: { expiryDate: reminderExpiry, status: 'active' },
      });
    } else {
      // Create new auto-reminder
      await prisma.documentReminder.create({
        data: {
          userId: docRequest.userId,
          documentName: documentName || docRequest.documentName,
          expiryDate: reminderExpiry,
          source: 'auto',
          note: `Auto-created when ${documentName || docRequest.documentName} was uploaded by Consultant.`,
          status: 'active',
        },
      });
    }

    // Add a notification about the reminder
    await prisma.notification.create({
      data: {
        userId: docRequest.userId,
        title: `📅 Reminder set for ${documentName || docRequest.documentName}`,
        message: `A document reminder has been automatically created. ${documentName || docRequest.documentName} expires on ${reminderExpiry.toLocaleDateString()}.`,
        type: 'info',
        link: '/compliance',
      },
    });
  }

  // Check if ALL checklist items are now completed → Export Ready
  const pendingItems = await prisma.checklistItem.count({
    where: { userId: docRequest.userId, docStatus: { notIn: ['available', 'completed'] } },
  });

  if (pendingItems === 0) {
    await prisma.user.update({
      where: { id: docRequest.userId },
      data: { stage: 5 },
    });
    await prisma.notification.create({
      data: {
        userId: docRequest.userId,
        title: '🎉 You are now Ready to Export!',
        message: 'All your compliance documents are verified and ready. Congratulations — you can now begin your export operations!',
        type: 'success',
        link: '/dashboard',
      },
    });
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
