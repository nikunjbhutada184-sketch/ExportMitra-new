import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const requests = await prisma.cARequest.findMany({
    where: session.role === 'ca'
      ? { assignedCAId: session.id }
      : { requesterId: session.id },
    include: {
      requester: { select: { name: true, email: true, company: true } },
      assignedCA: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();

  // Find an available CA
  const availableCA = await prisma.user.findFirst({
    where: { role: 'ca' },
  });

  const caRequest = await prisma.cARequest.create({
    data: {
      requesterId: session.id,
      assignedCAId: availableCA?.id || null,
      title: body.title,
      description: body.description,
      category: body.category || 'general',
      priority: body.priority || 'medium',
      status: availableCA ? 'assigned' : 'submitted',
    },
  });
  return NextResponse.json({ request: caRequest }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const updated = await prisma.cARequest.update({
    where: { id: body.id },
    data: {
      status: body.status,
      response: body.response || undefined,
    },
  });
  return NextResponse.json({ request: updated });
}
