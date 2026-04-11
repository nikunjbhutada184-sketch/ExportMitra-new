import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

/* =========================================================
   POST /api/bi-tools
   Accepts: { productName, productCode, productCodeType }
   Returns AI-generated country suggestions with ratings
   ========================================================= */

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { productName, productCode, productCodeType } = body;

    if (!productName) {
      return NextResponse.json({ error: 'productName is required' }, { status: 400 });
    }

    // Fetch user's full business profile
    const profile = await prisma.businessProfile.findUnique({
      where: { userId: session.id },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Business profile not found. Please complete your profile first.' }, { status: 404 });
    }

    // Build context from profile
    const businessType = profile.businessTypeDesc || 'Not specified';
    const currentBusiness = profile.currentOffering || 'Not specified';
    const businessCategory = profile.businessCategory || 'Not specified';
    const exportOffering = profile.exportOffering || productName;
    const hsCode = productCode || profile.goodsProductCode || '';
    const codeType = productCodeType || (profile.exportMode === 'Services' ? 'SAC' : 'HS');
    const exportRole = profile.exportRole || 'Not specified';
    const likelyBuyer = profile.likelyBuyer || 'Not specified';
    const goodsTraits = profile.goodsTraits || 'Standard';
    const goodsMaterial = profile.goodsMaterial || 'Not specified';
    const goodsForm = profile.goodsForm || 'Not specified';
    const targetRegions = profile.targetCountries || '';
    const exportMode = profile.exportMode || 'Goods';

    // Build the structured prompt
    const prompt = `You are an expert international trade analyst specializing in Indian exports.

CONTEXT — INDIAN EXPORTER PROFILE:
- Business Type: ${businessType}
- Current Domestic Business: ${currentBusiness}
- Business Category: ${businessCategory}
- Export Items: ${exportOffering}
- Product Being Analyzed: ${productName}
- ${codeType} Code: ${hsCode || 'Not provided'}
- Role in Export: ${exportRole}
- Likely Buyer Type: ${likelyBuyer}
- Goods Traits: ${goodsTraits}
- Product Composition / Material: ${goodsMaterial}
- Export Form: ${goodsForm}
- Export Mode: ${exportMode}
${targetRegions ? `- User's Preferred Regions: ${targetRegions}` : ''}

TASK:
Generate exactly 5 best countries for this exporter to target with the product "${productName}".

RESPOND IN THIS EXACT JSON FORMAT (no markdown, no code fences, just raw JSON):
{
  "countries": [
    {
      "name": "Country Name",
      "flag": "🏳️ (emoji flag of the country)",
      "reasoning": "2-3 line explanation of why this country is recommended",
      "marketStatus": "Growing | Stable | Emerging | Saturated",
      "rating": 85,
      "demand": 90,
      "ease": 75,
      "competition": 70,
      "pricing": 80,
      "justification": "1-2 line rating justification",
      "currency": "USD",
      "detail": {
        "marketDemand": "2-3 lines on market demand for this specific product",
        "importTrends": "1-2 lines on import trends (high-level)",
        "competitionLevel": "1-2 lines on competition from other exporters",
        "entryDifficulty": "1-2 lines on how hard it is to enter this market",
        "opportunities": "2-3 lines on product-specific opportunities",
        "suggestedVariations": "1-2 lines on product variations based on the exporter's current production in India"
      }
    }
  ]
}

RULES:
- Return EXACTLY 5 countries
- rating, demand, ease, competition, pricing must be integers 0-100
- rating = weighted average of (demand 30%, ease 25%, competition inverted 20%, pricing 25%)
- Sort countries by rating descending (best first)
- marketStatus must be one of: Growing, Stable, Emerging, Saturated
- currency must be the ISO 4217 code (e.g. USD, EUR, GBP, AED)
- flag must be the correct emoji flag for the country
- All text must be specific to the product "${productName}", not generic
- Consider the user's preferred regions but don't limit to them
- Return ONLY valid JSON, no other text`;

    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return NextResponse.json({ error: 'Groq API key not configured' }, { status: 500 });
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are an expert trade analyst. Always respond with valid JSON only. No markdown, no code fences, no explanations — just the JSON object.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.6,
        max_tokens: 3000,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Groq API error:', response.status, errText);
      const isQuota = response.status === 429;
      return NextResponse.json(
        { error: isQuota ? 'AI quota temporarily reached. Please try again in a few minutes.' : 'AI service temporarily unavailable.' },
        { status: isQuota ? 429 : 500 }
      );
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || '';

    // Parse the JSON from AI response
    let parsed;
    try {
      // Try to extract JSON if wrapped in code fences
      const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        parsed = JSON.parse(rawContent);
      }
    } catch (parseError) {
      console.error('Failed to parse Groq response:', rawContent);
      return NextResponse.json({ error: 'Failed to parse AI response. Please try again.' }, { status: 500 });
    }

    // Validate structure
    if (!parsed.countries || !Array.isArray(parsed.countries) || parsed.countries.length === 0) {
      return NextResponse.json({ error: 'AI returned invalid country data. Please try again.' }, { status: 500 });
    }

    // Sanitize & ensure all fields exist
    const countries = parsed.countries.slice(0, 6).map((c: any) => ({
      name: c.name || 'Unknown',
      flag: c.flag || '🏳️',
      reasoning: c.reasoning || '',
      marketStatus: ['Growing', 'Stable', 'Emerging', 'Saturated'].includes(c.marketStatus) ? c.marketStatus : 'Stable',
      rating: Math.min(100, Math.max(0, parseInt(c.rating) || 50)),
      demand: Math.min(100, Math.max(0, parseInt(c.demand) || 50)),
      ease: Math.min(100, Math.max(0, parseInt(c.ease) || 50)),
      competition: Math.min(100, Math.max(0, parseInt(c.competition) || 50)),
      pricing: Math.min(100, Math.max(0, parseInt(c.pricing) || 50)),
      justification: c.justification || '',
      currency: c.currency || 'USD',
      detail: {
        marketDemand: c.detail?.marketDemand || 'Data not available',
        importTrends: c.detail?.importTrends || 'Data not available',
        competitionLevel: c.detail?.competitionLevel || 'Data not available',
        entryDifficulty: c.detail?.entryDifficulty || 'Data not available',
        opportunities: c.detail?.opportunities || 'Data not available',
        suggestedVariations: c.detail?.suggestedVariations || 'Data not available',
      },
    }));

    return NextResponse.json({ countries, productName, productCode: hsCode });

  } catch (error) {
    console.error('BI Tools API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
