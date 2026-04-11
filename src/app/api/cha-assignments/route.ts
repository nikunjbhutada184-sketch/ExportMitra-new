import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

// POST — Create a new CHA assignment
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      chaName, chaEmail, chaPhone, chaFees,
      shippingMode, routeOrigin, routeDestination,
      estDays, costPerKg, totalCost,
      destCountry, productType, weight,
      shipDateFrom, shipDateTo
    } = body;

    if (!chaName || !shippingMode || !routeOrigin || !routeDestination) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const assignment = await prisma.cHAAssignment.create({
      data: {
        userId: session.id,
        chaName,
        chaEmail: chaEmail || null,
        chaPhone: chaPhone || null,
        chaFees: chaFees || null,
        shippingMode,
        routeOrigin,
        routeDestination,
        estDays: estDays ? Number(estDays) : null,
        costPerKg: costPerKg ? Number(costPerKg) : null,
        totalCost: totalCost ? Number(totalCost) : null,
        destCountry: destCountry || null,
        productType: productType || null,
        weight: weight ? Number(weight) : null,
        shipDateFrom: shipDateFrom || null,
        shipDateTo: shipDateTo || null,
      },
    });

    return NextResponse.json({ assignment, message: 'CHA assigned successfully' });
  } catch (error) {
    console.error('CHA assignment error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET — Get CHA assignments (admin gets all, regular user gets their own)
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = session.role === 'admin';

    const assignments = await prisma.cHAAssignment.findMany({
      where: isAdmin ? {} : { userId: session.id },
      include: {
        user: {
          select: { id: true, name: true, email: true, company: true, phone: true }
        }
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ assignments });
  } catch (error) {
    console.error('CHA assignment fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
