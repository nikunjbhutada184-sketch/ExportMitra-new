import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// Raw document items API

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const requestId = searchParams.get('requestId');

  if (!requestId) return NextResponse.json({ error: 'requestId required' }, { status: 400 });

  const items = await prisma.rawDocItem.findMany({
    where: { documentRequestId: requestId },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json({ items });
}

// CA creates raw document requirements
export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'ca') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { requestId, items } = body;

  const created = [];
  for (const item of items) {
    const rawDoc = await prisma.rawDocItem.create({
      data: {
        documentRequestId: requestId,
        name: item.name,
        description: item.description || null,
      },
    });
    created.push(rawDoc);
  }

  const docRequest = await prisma.documentRequest.update({
    where: { id: requestId },
    data: { status: 'raw-docs-pending' },
  });

  if (docRequest.checklistItemId) {
    await prisma.checklistItem.update({
      where: { id: docRequest.checklistItemId },
      data: { docStatus: 'raw-docs-pending' },
    });
  }

  await prisma.notification.create({
    data: {
      userId: docRequest.userId,
      title: `Consultant requested raw documents for ${docRequest.documentName}`,
      message: `your Consultant has listed ${items.length} documents required to prepare your ${docRequest.documentName}. Please upload them.`,
      type: 'action',
      link: '/documents',
    },
  });

  return NextResponse.json({ items: created }, { status: 201 });
}

// User uploads a raw document (with real file URL)
export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, fileUrl, fileName } = body;

  const item = await prisma.rawDocItem.update({
    where: { id },
    data: {
      status: 'uploaded',
      fileUrl: fileUrl || `/uploads/${Date.now()}_raw_doc.pdf`,
      uploadedAt: new Date(),
    },
  });

  // Check if all raw docs for this request are uploaded
  const allItems = await prisma.rawDocItem.findMany({
    where: { documentRequestId: item.documentRequestId },
  });
  const allUploaded = allItems.every(i => i.status === 'uploaded');

  if (allUploaded) {
    const docRequest = await prisma.documentRequest.update({
      where: { id: item.documentRequestId },
      data: { status: 'raw-docs-uploaded' },
      include: { user: { select: { name: true } } },
    });

    if (docRequest.checklistItemId) {
      await prisma.checklistItem.update({
        where: { id: docRequest.checklistItemId },
        data: { docStatus: 'raw-docs-uploaded' },
      });
    }

    if (docRequest.caId) {
      await prisma.notification.create({
        data: {
          userId: docRequest.caId,
          title: `Client uploaded all raw documents for ${docRequest.documentName}`,
          message: `${docRequest.user.name} has uploaded all required raw documents for ${docRequest.documentName}. Please review and prepare the final document.`,
          type: 'success',
          link: '/ca-portal',
        },
      });
    }
  }

  return NextResponse.json({ item, allUploaded });
}
