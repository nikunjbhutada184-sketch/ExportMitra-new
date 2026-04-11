import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const documents = await prisma.document.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ documents });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const doc = await prisma.document.create({
    data: {
      userId: session.id,
      name: body.name,
      type: body.type,
      status: 'pending',
      fileUrl: body.fileUrl || null,
      fileSize: body.fileSize || null,
    },
  });
  return NextResponse.json({ document: doc }, { status: 201 });
}
