import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { generateDynamicChecklist } from '@/lib/checklist-generator';


// Compute profile completion percentage
function computeCompletion(profile: Record<string, unknown> | null, exportMode: string | null): number {
  if (!profile) return 0;

  const sections: { name: string; required: string[]; applicable: boolean }[] = [
    {
      name: 'business_basics',
      required: ['businessName', 'legalSetup', 'stateInIndia', 'city', 'yearStarted', 'teamSize', 'businessStage', 'revenueBand', 'businessTypeDesc'],
      applicable: true,
    },
    {
      name: 'current_business',
      required: ['currentOffering', 'businessCategory', 'currentCustomers', 'operatingScope', 'productionCapacity'],
      applicable: true,
    },
    {
      name: 'export_intent',
      required: ['exportMode', 'exportStatus', 'exportSameAsIndia', 'exportRole', 'likelyBuyer', 'hasBuyerLeads'],
      applicable: true,
    },
    {
      name: 'market_interests',
      required: profile?.hasTargetMarket === 'No' ? ['hasTargetMarket'] : ['hasTargetMarket', 'targetCountries', 'marketReasons'],
      applicable: true,
    },
  ];

  const applicableSections = sections.filter(s => s.applicable);
  if (applicableSections.length === 0) return 0;

  let completedCount = 0;
  for (const section of applicableSections) {
    const allFilled = section.required.every(
      field => profile[field] && String(profile[field]).trim() !== ''
    );
    if (allFilled) completedCount++;
  }

  return Math.round((completedCount / applicableSections.length) * 100);
}

// Map business category to a productCategory value for backward compat
function mapCategoryToProduct(category: string | null): string | null {
  if (!category) return null;
  const map: Record<string, string> = {
    'Food / Agriculture': 'food',
    'Textiles / Garments': 'textiles',
    'Handicrafts / Lifestyle': 'other',
    'Chemicals': 'chemicals',
    'Pharma / Healthcare': 'pharma',
    'Cosmetics / Personal Care': 'other',
    'Electronics / Electrical': 'electronics',
    'Machinery / Industrial Goods': 'other',
    'Automotive / Auto Parts': 'other',
    'Metals / Engineering': 'other',
    'Software / IT': 'other',
    'Professional Services': 'other',
    'Logistics / Support Services': 'other',
    'Other': 'other',
  };
  return map[category] || 'other';
}

// Map businessTypeDesc to a short businessType for backward compat
function mapBusinessType(desc: string | null): string | null {
  if (!desc) return null;
  const map: Record<string, string> = {
    'Manufacturer': 'manufacturer',
    'Trader / Distributor': 'trader',
    'Service Provider': 'service',
    'Manufacturer + Trader': 'manufacturer',
    'Service Provider + Trader': 'service',
  };
  return map[desc] || 'manufacturer';
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let profile = await prisma.businessProfile.findUnique({
    where: { userId: session.id },
  });

  if (!profile) {
    // Return empty profile shell
    return NextResponse.json({ profile: null, completionPercent: 0 });
  }

  const completionPercent = computeCompletion(
    profile as unknown as Record<string, unknown>,
    profile.exportMode
  );

  return NextResponse.json({ profile, completionPercent });
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();

  // Remove non-profile fields if accidentally sent
  const { id, userId, createdAt, updatedAt, email, phone, ...profileData } = body;

  let profile = await prisma.businessProfile.findUnique({
    where: { userId: session.id },
  });

  if (profile) {
    profile = await prisma.businessProfile.update({
      where: { userId: session.id },
      data: profileData,
    });
  } else {
    profile = await prisma.businessProfile.create({
      data: { userId: session.id, ...profileData },
    });
  }

  const completionPercent = computeCompletion(
    profile as unknown as Record<string, unknown>,
    profile.exportMode
  );

  // Sync key fields back to User model for backward compatibility
  const syncData: Record<string, unknown> = {
    profileCompletionPercent: completionPercent,
  };

  if (profile.businessTypeDesc) {
    syncData.businessType = mapBusinessType(profile.businessTypeDesc);
  }
  if (profile.businessCategory) {
    syncData.productCategory = mapCategoryToProduct(profile.businessCategory);
  }
  if (profile.targetCountries) {
    syncData.targetCountry = profile.targetCountries.split(',')[0]?.trim() || null;
  }
  if (profile.businessName) {
    syncData.company = profile.businessName;
  }

  await prisma.user.update({
    where: { id: session.id },
    data: syncData,
  });

  // Always trigger dynamic checklist generation on profile save
  // This ensures common documents (based on business type) update immediately
  const hsCode = profile.goodsProductCode || '';
  const productName = profile.goodsType === 'Other' 
    ? (profile.goodsTypeOther || profile.exportOffering || '') 
    : (profile.goodsType || profile.exportOffering || '');
  const targetCountry = profile.targetCountries ? profile.targetCountries.split(',')[0]?.trim() : '';
  let businessType = mapBusinessType(profile.businessTypeDesc) || 'manufacturer';
  if (profile.exportMode === 'Services') {
    businessType = 'service';
  }
  const businessCategory = profile.businessCategory || 'Other';

  // Get existing items
  const existingItems = await prisma.checklistItem.findMany({ where: { userId: session.id } });
    
  const availableDocs = existingItems
    .filter(i => i.docStatus !== 'missing')
    .map(i => i.linkedDocType || i.title)
    .filter((t): t is string => t !== null);

  const newChecklist = await generateDynamicChecklist(
    hsCode, 
    productName, 
    targetCountry, 
    availableDocs,
    businessType,
    businessCategory
  );

  // Safely delete only 'missing' items to avoid deleting progress
  await prisma.checklistItem.deleteMany({
    where: { 
      userId: session.id,
      docStatus: 'missing'
    }
  });

  const keptItemNames = existingItems
    .filter(i => i.docStatus !== 'missing')
    .map(i => (i.linkedDocType || i.title).toLowerCase());
    
  // Insert new items that are not in kept items
  for (const item of newChecklist) {
    if (!keptItemNames.includes((item.linkedDocType || item.title).toLowerCase())) {
      await prisma.checklistItem.create({
        data: {
          userId: session.id,
          category: item.category,
          checklistType: item.checklistType,
          title: item.title,
          description: item.description,
          completed: item.docStatus === 'available',
          docStatus: item.docStatus,
          priority: item.priority,
          linkedDocType: item.linkedDocType,
        }
      });
    }
  }

  return NextResponse.json({ profile, completionPercent });
}
