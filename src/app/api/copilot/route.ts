import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    // Fetch authenticated user + full business profile
    let profileContext = '';
    const session = await getSession();
    if (session) {
      const user = await prisma.user.findUnique({
        where: { id: session.id },
        select: {
          name: true,
          email: true,
          role: true,
          company: true,
          phone: true,
          businessType: true,
          productCategory: true,
          industry: true,
          targetCountry: true,
          businessProfile: true,
        },
      });

      if (user) {
        const bp = user.businessProfile;
        const parts: string[] = [];

        parts.push(`USER NAME: ${user.name}`);
        if (user.company) parts.push(`COMPANY: ${user.company}`);
        if (user.role) parts.push(`ROLE ON PLATFORM: ${user.role}`);

        if (bp) {
          // Business Basics
          if (bp.businessName) parts.push(`BUSINESS NAME: ${bp.businessName}`);
          if (bp.legalSetup) parts.push(`LEGAL SETUP: ${bp.legalSetup}${bp.legalSetupOther ? ` (${bp.legalSetupOther})` : ''}`);
          if (bp.stateInIndia) parts.push(`STATE: ${bp.stateInIndia}`);
          if (bp.city) parts.push(`CITY: ${bp.city}`);
          if (bp.yearStarted) parts.push(`YEAR STARTED: ${bp.yearStarted}`);
          if (bp.teamSize) parts.push(`TEAM SIZE: ${bp.teamSize}`);
          if (bp.businessStage) parts.push(`BUSINESS STAGE: ${bp.businessStage}`);
          if (bp.revenueBand) parts.push(`REVENUE BAND: ${bp.revenueBand}`);
          if (bp.businessTypeDesc) parts.push(`BUSINESS TYPE: ${bp.businessTypeDesc}`);

          // Current Business in India
          if (bp.currentOffering) parts.push(`CURRENT DOMESTIC OFFERING: ${bp.currentOffering}`);
          if (bp.businessCategory) parts.push(`BUSINESS CATEGORY: ${bp.businessCategory}${bp.businessCategoryOther ? ` (${bp.businessCategoryOther})` : ''}`);
          if (bp.currentCustomers) parts.push(`CURRENT CUSTOMERS: ${bp.currentCustomers}`);
          if (bp.operatingScope) parts.push(`OPERATING SCOPE: ${bp.operatingScope}`);
          if (bp.productionCapacity) parts.push(`PRODUCTION CAPACITY: ${bp.productionCapacity}`);

          // Export Intent
          if (bp.exportMode) parts.push(`EXPORT MODE: ${bp.exportMode}`);
          if (bp.exportOffering) parts.push(`EXPORT OFFERING: ${bp.exportOffering}`);
          if (bp.exportStatus) parts.push(`EXPORT STATUS: ${bp.exportStatus}`);
          if (bp.exportSameAsIndia) parts.push(`EXPORT SAME AS INDIA: ${bp.exportSameAsIndia}`);
          if (bp.exportRole) parts.push(`EXPORT ROLE: ${bp.exportRole}`);
          if (bp.likelyBuyer) parts.push(`LIKELY BUYER: ${bp.likelyBuyer}`);
          if (bp.hasBuyerLeads) parts.push(`BUYER LEADS: ${bp.hasBuyerLeads}`);

          // Goods Details
          if (bp.goodsType) parts.push(`GOODS TYPE: ${bp.goodsType}${bp.goodsTypeOther ? ` (${bp.goodsTypeOther})` : ''}`);
          if (bp.goodsMaterial) parts.push(`PRODUCT COMPOSITION / MATERIAL: ${bp.goodsMaterial}`);
          if (bp.goodsForm) parts.push(`EXPORT FORM: ${bp.goodsForm}`);
          if (bp.goodsTraits) parts.push(`GOODS TRAITS: ${bp.goodsTraits}`);
          if (bp.goodsRequirements) parts.push(`GOODS REQUIREMENTS: ${bp.goodsRequirements}`);
          if (bp.goodsNeedApproval) parts.push(`NEEDS APPROVAL/TESTING: ${bp.goodsNeedApproval}`);
          if (bp.goodsRestricted) parts.push(`RESTRICTED PRODUCT: ${bp.goodsRestricted}`);
          if (bp.goodsProductCode) parts.push(`HS CODE: ${bp.goodsProductCode}`);

          // Service Details
          if (bp.serviceType) parts.push(`SERVICE TYPE: ${bp.serviceType}${bp.serviceTypeOther ? ` (${bp.serviceTypeOther})` : ''}`);
          if (bp.serviceDelivery) parts.push(`SERVICE DELIVERY: ${bp.serviceDelivery}`);
          if (bp.serviceBilling) parts.push(`SERVICE BILLING: ${bp.serviceBilling}`);
          if (bp.serviceSensitive) parts.push(`SENSITIVE DATA: ${bp.serviceSensitive}`);
          if (bp.serviceForexPayments) parts.push(`FOREX PAYMENTS: ${bp.serviceForexPayments}`);
          if (bp.serviceAccountingCode) parts.push(`SAC CODE: ${bp.serviceAccountingCode}`);

          // Market Interests
          if (bp.targetCountries) parts.push(`TARGET COUNTRIES/REGIONS: ${bp.targetCountries}`);
          if (bp.marketReasons) parts.push(`MARKET REASONS: ${bp.marketReasons}`);

          // Export Products
          if (bp.exportProducts) {
            try {
              const products = JSON.parse(bp.exportProducts);
              if (Array.isArray(products) && products.length > 0) {
                const productList = products
                  .filter((p: any) => p.name)
                  .map((p: any) => `${p.name} (${p.type}: ${p.code || 'N/A'})`)
                  .join(', ');
                if (productList) parts.push(`EXPORT PRODUCTS ROSTER: ${productList}`);
              }
            } catch { /* ignore parse errors */ }
          }
        }

        if (parts.length > 1) {
          profileContext = `\n\nUSER PROFILE DATA (use this to personalize all responses):\n${parts.join('\n')}`;
        }
      }
    }

    const systemPrompt = `You are the ExportMitra AI Copilot, a highly knowledgeable assistant for Indian MSMEs.

your ConsultantPABILITIES:
- International trade and export compliance guidance
- Indian business regulations (GST, IEC, FEMA, RBI, DGFT)
- Product-specific export requirements and documentation
- Market intelligence and country-specific trade advice
- Customs, shipping, logistics, and packaging guidance
- Financial aspects: forex, pricing, payment terms, LUT, FIRC
- Certificate and testing requirements for different product categories
- Business strategy advice tailored to the user's specific situation

IMPORTANT RULES:
- Always personalize your answers based on the user's profile data below
- Reference their specific products, business type, target markets, and stage when relevant
- If they ask about compliance, tailor it to their exact business category and export mode
- If they ask about markets, consider their existing target countries and product type
- Be concise but thorough — use bullet points and bold text for readability
- If you don't have enough context, ask a clarifying question
- You can help with general business questions too, not just export-related ones${profileContext}`;

    const groqMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m: any) => ({
        role: m.role,
        content: m.content
      }))
    ];

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: groqMessages,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq API error:", response.status, errText);
      const isQuota = response.status === 429;
      throw new Error(isQuota ? 'quota' : `Groq API returned ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "Sorry, I could not generate a response.";

    return NextResponse.json({ reply });

  } catch (error) {
    console.error('Error in AI Copilot route:', error);
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    // Return a user-friendly error
    const isQuota = message.includes('exhausted') || message.includes('quota');
    return NextResponse.json(
      { error: isQuota ? 'AI quota temporarily reached. Please try again in a few minutes.' : 'AI service is temporarily unavailable. Please try again.' },
      { status: isQuota ? 429 : 500 }
    );
  }
}
