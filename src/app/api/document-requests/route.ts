import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// Document Request lifecycle API

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (session.role === 'ca') {
    // Consultant sees all requests assigned to them
    const requests = await prisma.documentRequest.findMany({
      where: { caId: session.id },
      include: {
        user: { select: { id: true, name: true, email: true, company: true, businessType: true, productCategory: true, targetCountry: true, stage: true } },
        rawDocItems: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ requests });
  }

  // Business user sees their own requests
  const requests = await prisma.documentRequest.findMany({
    where: { userId: session.id },
    include: {
      ca: { select: { name: true, email: true } },
      rawDocItems: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();

  // Find a Consultant to assign (pick first available CA)
  const ca = await prisma.user.findFirst({ where: { role: 'ca' } });

  // Create document request
  const docRequest = await prisma.documentRequest.create({
    data: {
      userId: session.id,
      caId: ca?.id || null,
      documentType: body.documentType,
      documentName: body.documentName,
      checklistItemId: body.checklistItemId || null,
      status: 'requested',
    },
    include: { rawDocItems: true },
  });

  // Update checklist item status
  if (body.checklistItemId) {
    await prisma.checklistItem.update({
      where: { id: body.checklistItemId },
      data: { docStatus: 'requested' },
    });
  }

  // Notify Consultant
  if (ca) {
    await prisma.notification.create({
      data: {
        userId: ca.id,
        title: `${session.name} requested ${body.documentName}`,
        message: `Client ${session.name} has requested ${body.documentName} document. Please review and provide raw document requirements.`,
        type: 'action',
        link: '/ca-portal',
      },
    });
  }

  return NextResponse.json({ request: docRequest }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, status, expiryDate, issueDate } = body;

  const updateData: Record<string, unknown> = {};
  if (status) updateData.status = status;
  if (expiryDate) updateData.expiryDate = new Date(expiryDate);
  if (issueDate) updateData.issueDate = new Date(issueDate);

  const docRequest = await prisma.documentRequest.update({
    where: { id },
    data: updateData,
    include: { user: { select: { id: true, name: true } }, rawDocItems: true },
  });

  // When CA uploads final doc with expiry date → create auto-reminder for user
  if (
    (status === 'final-uploaded' || status === 'completed') && 
    (expiryDate || docRequest.expiryDate)
  ) {
    const reminderExpiry = expiryDate ? new Date(expiryDate) : docRequest.expiryDate!;
    
    // Check if auto-reminder already exists
    const existingReminder = await prisma.documentReminder.findFirst({
      where: {
        userId: docRequest.userId,
        documentName: docRequest.documentName,
        source: 'auto',
      },
    });

    if (existingReminder) {
      await prisma.documentReminder.update({
        where: { id: existingReminder.id },
        data: { expiryDate: reminderExpiry, status: 'active' },
      });
    } else {
      await prisma.documentReminder.create({
        data: {
          userId: docRequest.userId,
          documentName: docRequest.documentName,
          expiryDate: reminderExpiry,
          source: 'auto',
          note: `Auto-created when ${docRequest.documentName} was uploaded by Consultant.`,
          status: 'active',
        },
      });
    }

    // Notify user that document is ready
    await prisma.notification.create({
      data: {
        userId: docRequest.userId,
        title: `${docRequest.documentName} is ready`,
        message: `your Consultant has uploaded ${docRequest.documentName}. ${expiryDate ? `Expires on ${new Date(expiryDate).toLocaleDateString()}.` : ''}`,
        type: 'success',
        link: '/compliance',
      },
    });

    // Update checklist item status
    if (docRequest.checklistItemId) {
      await prisma.checklistItem.update({
        where: { id: docRequest.checklistItemId },
        data: { docStatus: status === 'completed' ? 'completed' : 'final-uploaded', completed: status === 'completed' },
      });
    }
  }

  // When user uploads raw docs → Notify Consultant
  if (status === 'raw-docs-uploaded' && docRequest.user) {
    const ca = await prisma.user.findFirst({ where: { role: 'ca' } });
    if (ca) {
      await prisma.notification.create({
        data: {
          userId: ca.id,
          title: `${docRequest.user.name} uploaded raw documents`,
          message: `Client ${docRequest.user.name} has uploaded raw documents for ${docRequest.documentName}. Please review and process.`,
          type: 'action',
          link: '/ca-portal',
        },
      });
    }
  }

  return NextResponse.json({ request: docRequest });
}

