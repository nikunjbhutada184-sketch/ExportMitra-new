import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// CA-specific endpoints for document management

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (session.role === 'ca') {
    // CA: get all users assigned to this CA + their documents and checklist
    const caRequests = await prisma.cARequest.findMany({
      where: { assignedCAId: session.id },
      include: {
        requester: {
          select: {
            id: true, name: true, email: true, company: true, stage: true,
            businessType: true, productCategory: true, targetCountry: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Get unique users assigned to this CA
    const userIds = [...new Set(caRequests.map(r => r.requesterId))];
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: {
        id: true, name: true, email: true, company: true, stage: true,
        businessType: true, productCategory: true, targetCountry: true,
        documents: { orderBy: { createdAt: 'desc' } },
        checklistItems: { where: { docStatus: { in: ['missing', 'requested'] } }, orderBy: { priority: 'desc' } },
      },
    });

    // Also get doc-request type CA requests
    const docRequests = caRequests.filter(r => r.category === 'document-request');

    return NextResponse.json({ users, docRequests, allRequests: caRequests });
  }

  // Business user: get their docs
  const documents = await prisma.document.findMany({
    where: { userId: session.id },
    include: { uploadedBy: { select: { name: true, role: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ documents });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();

  if (session.role === 'ca') {
    // CA uploading a document for a user
    const doc = await prisma.document.create({
      data: {
        userId: body.userId,
        uploadedById: session.id,
        name: body.name,
        type: body.type,
        status: 'verified',
        fileUrl: body.fileUrl || `/uploads/${Date.now()}_${body.type.replace(/\s/g, '_')}.pdf`,
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : null,
        remarks: body.remarks || null,
      },
    });

    // Update matching checklist item if exists
    const matchingChecklist = await prisma.checklistItem.findFirst({
      where: { userId: body.userId, linkedDocType: body.type, docStatus: { in: ['missing', 'requested'] } },
    });
    if (matchingChecklist) {
      await prisma.checklistItem.update({
        where: { id: matchingChecklist.id },
        data: { completed: true, docStatus: 'verified' },
      });
    }

    // If there was a matching CA request, mark it completed
    const matchingRequest = await prisma.cARequest.findFirst({
      where: {
        requesterId: body.userId,
        assignedCAId: session.id,
        category: 'document-request',
        status: { in: ['submitted', 'assigned', 'in-progress'] },
      },
    });
    if (matchingRequest) {
      await prisma.cARequest.update({
        where: { id: matchingRequest.id },
        data: { status: 'completed', response: `Document ${body.type} uploaded with ${body.remarks || 'no remarks'}` },
      });
    }

    // Notify the user
    await prisma.notification.create({
      data: {
        userId: body.userId,
        title: `Document uploaded by Consultant: ${body.name}`,
        message: `your Consultant has uploaded ${body.type}${body.expiryDate ? ` (expires: ${new Date(body.expiryDate).toLocaleDateString()})` : ''}. ${body.remarks || ''}`,
        type: 'success',
        link: '/documents',
      },
    });

    // Check if all checklist items are now complete → update user stage
    const pendingItems = await prisma.checklistItem.count({
      where: { userId: body.userId, docStatus: { in: ['missing', 'requested'] } },
    });
    if (pendingItems === 0) {
      await prisma.user.update({
        where: { id: body.userId },
        data: { stage: 4 }, // Documents Ready
      });
      await prisma.notification.create({
        data: {
          userId: body.userId,
          title: '🎉 All documents ready!',
          message: 'All your compliance documents have been verified. You\'re ready to start exporting!',
          type: 'success',
          link: '/dashboard',
        },
      });
    }

    return NextResponse.json({ document: doc }, { status: 201 });
  }

  // Regular request-from-Consultant action
  const doc = await prisma.document.create({
    data: {
      userId: session.id,
      name: body.name,
      type: body.type,
      status: body.requestedFrom ? 'requested' : 'pending',
      requestedFrom: body.requestedFrom || null,
      expiryDate: body.expiryDate ? new Date(body.expiryDate) : null,
      remarks: body.remarks || null,
    },
  });

  return NextResponse.json({ document: doc }, { status: 201 });
}
