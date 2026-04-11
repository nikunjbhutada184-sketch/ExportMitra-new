import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// Consultant can fetch a specific client's checklist items
// Only accessible if the Consultant has active document requests for that client

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'ca') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  }

  // Verify Consultant has document requests for this user
  const hasRelation = await prisma.documentRequest.findFirst({
    where: { caId: session.id, userId },
  });

  if (!hasRelation) {
    return NextResponse.json({ error: 'Not authorized to view this client' }, { status: 403 });
  }

  // Fetch the client's full checklist
  const items = await prisma.checklistItem.findMany({
    where: { userId },
    orderBy: [{ checklistType: 'asc' }, { createdAt: 'asc' }],
    select: {
      id: true,
      title: true,
      description: true,
      docStatus: true,
      completed: true,
      category: true,
      checklistType: true,
      priority: true,
      linkedDocType: true,
    },
  });

  return NextResponse.json({ items });
}
