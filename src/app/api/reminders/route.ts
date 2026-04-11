import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// Document Reminders CRUD API

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const reminders = await prisma.documentReminder.findMany({
    where: { userId: session.id },
    orderBy: { expiryDate: 'asc' },
  });

  // Auto-compute status based on expiry date
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const updatedReminders = reminders.map((r) => {
    let computedStatus = 'active';
    if (r.expiryDate < now) {
      computedStatus = 'expired';
    } else if (r.expiryDate <= thirtyDaysFromNow) {
      computedStatus = 'expiring-soon';
    }

    return { ...r, status: computedStatus };
  });

  // Batch update statuses in DB if changed
  for (const r of updatedReminders) {
    const original = reminders.find((o) => o.id === r.id);
    if (original && original.status !== r.status) {
      await prisma.documentReminder.update({
        where: { id: r.id },
        data: { status: r.status },
      });
    }
  }

  return NextResponse.json({ reminders: updatedReminders });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { documentName, expiryDate, note, source } = body;

  if (!documentName || !expiryDate) {
    return NextResponse.json(
      { error: 'documentName and expiryDate are required.' },
      { status: 400 }
    );
  }

  const expiry = new Date(expiryDate);
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  let status = 'active';
  if (expiry < now) status = 'expired';
  else if (expiry <= thirtyDaysFromNow) status = 'expiring-soon';

  const reminder = await prisma.documentReminder.create({
    data: {
      userId: session.id,
      documentName,
      expiryDate: expiry,
      note: note || null,
      source: source || 'manual',
      status,
    },
  });

  return NextResponse.json({ reminder }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, documentName, expiryDate, note } = body;

  if (!id) {
    return NextResponse.json({ error: 'Reminder ID is required.' }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {};
  if (documentName !== undefined) updateData.documentName = documentName;
  if (note !== undefined) updateData.note = note;
  if (expiryDate !== undefined) {
    const expiry = new Date(expiryDate);
    updateData.expiryDate = expiry;
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    if (expiry < now) updateData.status = 'expired';
    else if (expiry <= thirtyDaysFromNow) updateData.status = 'expiring-soon';
    else updateData.status = 'active';
  }

  const reminder = await prisma.documentReminder.update({
    where: { id },
    data: updateData,
  });

  return NextResponse.json({ reminder });
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Reminder ID is required.' }, { status: 400 });
  }

  await prisma.documentReminder.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
