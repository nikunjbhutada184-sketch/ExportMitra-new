import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Shared completion computation — same logic as profile/route.ts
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

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null }, { status: 401 });

  // Fetch full user data including onboarding status and profile completion
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      company: true,
      phone: true,
      avatar: true,
      onboardingComplete: true,
      profileCompletionPercent: true,
      stage: true,
    },
  });

  if (!user) return NextResponse.json({ user: null }, { status: 401 });

  // For business users, recompute profile completion % fresh from BusinessProfile
  let freshPercent = user.profileCompletionPercent;
  if (user.role === 'business') {
    const profile = await prisma.businessProfile.findUnique({
      where: { userId: user.id },
    });
    if (profile) {
      freshPercent = computeCompletion(
        profile as unknown as Record<string, unknown>,
        profile.exportMode
      );
      // Sync to DB if it differs
      if (freshPercent !== user.profileCompletionPercent) {
        await prisma.user.update({
          where: { id: user.id },
          data: { profileCompletionPercent: freshPercent },
        });
      }
    } else {
      freshPercent = 0;
    }
  } else {
    // CA and Admin always show 100% — they don't have profile requirements
    freshPercent = 100;
  }

  return NextResponse.json({
    user: {
      ...user,
      profileCompletionPercent: freshPercent,
    },
  });
}
