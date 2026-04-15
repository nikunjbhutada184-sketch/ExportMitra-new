import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { generateChecklist } from '@/lib/checklist-generator';

// Map new business category to old productCategory format
function mapCategory(cat: string | null): string {
  if (!cat) return 'other';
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
  return map[cat] || 'other';
}

function mapBusinessType(desc: string | null): string {
  if (!desc) return 'manufacturer';
  const map: Record<string, string> = {
    'Manufacturer': 'manufacturer',
    'Trader / Distributor': 'trader',
    'Service Provider': 'service',
    'Manufacturer + Trader': 'manufacturer',
    'Service Provider + Trader': 'service',
  };
  return map[desc] || 'manufacturer';
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const {
      // Screen 1
      businessName,
      businessTypeDesc,
      businessCategory,
      businessCategoryOther,
      // Screen 2
      currentOffering,
      exportMode,
      exportOffering,
      exportStatus,
      // Screen 3
      hasTargetMarket,
      targetCountries,
    } = body;

    // Create or update BusinessProfile
    const existingProfile = await prisma.businessProfile.findUnique({
      where: { userId: session.id },
    });

    const profileData = {
      businessName,
      businessTypeDesc,
      businessCategory,
      businessCategoryOther: businessCategory === 'Other' ? businessCategoryOther : null,
      currentOffering,
      exportMode,
      exportOffering,
      exportStatus,
      hasTargetMarket,
      targetCountries: Array.isArray(targetCountries) ? targetCountries.join(', ') : targetCountries || null,
    };

    if (existingProfile) {
      await prisma.businessProfile.update({
        where: { userId: session.id },
        data: profileData,
      });
    } else {
      await prisma.businessProfile.create({
        data: { userId: session.id, ...profileData },
      });
    }

    // Save onboarding answers (backward compat)
    const questions = [
      { question: 'Business Name', answer: businessName || '' },
      { question: 'Business Type', answer: businessTypeDesc || '' },
      { question: 'Business Category', answer: businessCategory === 'Other' ? (businessCategoryOther || 'Other') : (businessCategory || '') },
      { question: 'Current Offering', answer: currentOffering || '' },
      { question: 'Export Mode', answer: exportMode || '' },
      { question: 'Export Offering', answer: exportOffering || '' },
      { question: 'Export Status', answer: exportStatus || '' },
      { question: 'Target Market', answer: hasTargetMarket || '' },
      { question: 'Target Countries', answer: Array.isArray(targetCountries) ? targetCountries.join(', ') : (targetCountries || '') },
    ];

    // Delete old onboarding answers before creating new
    await prisma.onboardingAnswer.deleteMany({ where: { userId: session.id } });

    for (const qa of questions) {
      if (qa.answer) {
        await prisma.onboardingAnswer.create({
          data: { userId: session.id, question: qa.question, answer: qa.answer },
        });
      }
    }

    // Map to old format for backward compat
    const productCategory = mapCategory(businessCategory);
    let businessType = mapBusinessType(businessTypeDesc);
    if (exportMode === 'Services') {
      businessType = 'service';
    }
    const targetCountry = Array.isArray(targetCountries) && targetCountries.length > 0
      ? targetCountries[0]
      : typeof targetCountries === 'string' && targetCountries
        ? targetCountries.split(',')[0]?.trim()
        : null;

    // Compute initial profile completion
    const applicableSections = exportMode === 'Both' ? 6 : exportMode === 'Services' ? 5 : 5;
    const completeSections = 3;
    const profileCompletionPercent = Math.round((completeSections / applicableSections) * 100);

    // Update user profile fields
    await prisma.user.update({
      where: { id: session.id },
      data: {
        onboardingComplete: true,
        stage: 2,
        businessType,
        productCategory,
        industry: 'msme', // default, user can update in profile
        targetCountry: targetCountry || null,
        company: businessName || undefined,
        profileCompletionPercent,
      },
    });

    // Generate checklists using the new smart engine
    // Business type drives common docs, business category drives specific docs
    const checklistItems = await generateChecklist({
      businessType,
      productCategory,
      industry: 'msme',
      targetCountry: targetCountry || '',
      availableDocs: [],
      availableProductDocs: [],
    });

    // Delete any existing checklist items
    await prisma.checklistItem.deleteMany({ where: { userId: session.id } });

    // Create checklist items in DB
    for (const item of checklistItems) {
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
        },
      });
    }

    // Create welcome notifications
    await prisma.notification.createMany({
      data: [
        {
          userId: session.id,
          title: 'Welcome to ExportMitra! 🎉',
          message: `Your onboarding is complete. Visit your Profile to add more details and unlock advanced export guidance.`,
          type: 'success',
          link: '/profile',
        },
        {
          userId: session.id,
          title: 'Compliance checklist generated',
          message: `${checklistItems.filter(i => i.docStatus === 'missing').length} documents identified. Visit Compliance to upload or request from CA.`,
          type: 'action',
          link: '/compliance',
        },
      ],
    });

    return NextResponse.json({ success: true, itemsGenerated: checklistItems.length });
  } catch (error) {
    console.error('Onboarding error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
