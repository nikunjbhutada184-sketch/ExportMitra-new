import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const rules = await prisma.documentRequirementRule.findMany({
      where: { ruleType: 'COUNTRY_SPECIFIC' }
    });

    const mappedRules = rules.map(r => ({
      country: r.country || '',
      category: r.category || '',
      documents: r.documents.map(d => d.name)
    }));

    return NextResponse.json({ success: true, data: mappedRules }, { status: 200 });
  } catch (error) {
    console.error('Error fetching country documents:', error);
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}
