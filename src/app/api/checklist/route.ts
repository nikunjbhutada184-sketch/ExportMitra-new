import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const items = await prisma.checklistItem.findMany({
    where: { userId: session.id },
    orderBy: [{ checklistType: 'asc' }, { createdAt: 'asc' }],
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const item = await prisma.checklistItem.create({
    data: {
      userId: session.id,
      title: body.title,
      description: body.description || '',
      category: body.category || 'compliance',
      checklistType: body.checklistType || 'common',
      priority: body.priority || 'medium',
      docStatus: body.docStatus || 'missing',
      linkedDocType: body.linkedDocType || null,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
    },
  });
  return NextResponse.json({ item }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const updateData: Record<string, unknown> = {};
  if (body.completed !== undefined) updateData.completed = body.completed;
  if (body.docStatus !== undefined) updateData.docStatus = body.docStatus;

  const item = await prisma.checklistItem.update({
    where: { id: body.id },
    data: updateData,
  });
  return NextResponse.json({ item });
}
