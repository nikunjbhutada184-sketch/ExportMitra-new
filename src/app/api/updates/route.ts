import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// Updates API — admin creates, user/CA reads

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const industry = searchParams.get('industry');
  const country = searchParams.get('country');
  const product = searchParams.get('product');

  const where: Record<string, unknown> = {};
  if (category && category !== 'all') where.category = category;
  
  const orConditions: any[] = [];
  
  if (industry && industry !== 'all') {
    orConditions.push({ OR: [{ industry: null }, { industry: '' }, { industry: { contains: industry } }] });
  }
  if (country && country !== 'all') {
    orConditions.push({ OR: [{ country: null }, { country: '' }, { country: { contains: country } }] });
  }
  if (product && product !== 'all') {
    // If a product filter is provided, we match updates specifically for that product, OR generic updates where product is null/empty.
    orConditions.push({ OR: [{ product: null }, { product: '' }, { product: { contains: product } }] });
  }

  if (orConditions.length > 0) {
    where.AND = orConditions;
  }

  // 1. Fetch Admin Updates from DB
  const dbUpdates = await prisma.update.findMany({
    where,
    include: { createdBy: { select: { name: true, role: true } } },
    orderBy: { createdAt: 'desc' },
  });

  // 2. Fetch AI-generated updates using Groq with role-based context
  let aiUpdates: any[] = [];
  try {
    let userProductsStr = '';
    let profile: any = null;
    if (session.role === 'business') {
      profile = await prisma.businessProfile.findUnique({ where: { userId: session.id } });
      if (profile && profile.exportProducts) {
        try {
          const parsed = JSON.parse(profile.exportProducts);
          userProductsStr = parsed.map((p: any) => p.name).filter(Boolean).join(', ');
        } catch {}
      }
    }

    let promptContext = '';
    if (session.role === 'business') {
      const profileInfo = profile ? `
- Business Category: ${profile.businessCategory || 'Not specified'}
- Revenue Band: ${profile.revenueBand || 'Not specified'}
- Export Role: ${profile.exportRole || 'Not specified'}
- Target Markets: ${profile.targetCountries || 'Not specified'}` : '';

      promptContext = `The user is an Indian exporter with the following profile:${profileInfo}
They are currently focused on these products: ${userProductsStr || 'General Goods/Services'}.
Generate 2 highly relevant, realistic regulatory or market updates tailored to their specific products, industry, or target markets (with "product" field set to the specific product name), and 2 general import/export policy updates affecting Indian exporters.`;
    } else if (session.role === 'ca') {
      promptContext = `The user is a Consultant managing multiple exporter businesses.
Generate 4 updates: 2 regarding specific industries, compliance, or taxation, and 2 general regulatory/import-export policy updates.`;
    } else {
      promptContext = `Generate 4 realistic, overall general import/export regulatory updates, policy changes, or market alerts affecting exporters in India.`;
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      console.warn('GROQ_API_KEY is not set — skipping AI updates');
    } else {
      const prompt = `You are a regulatory and market intelligence AI for Indian exporters.
${promptContext}
Return a JSON array of objects with exactly this format:
[
  {
    "id": "random-uuid-string",
    "title": "Clear concise title",
    "description": "Detailed description of the update",
    "impact": "Business impact",
    "suggestedAction": "What exporters should do",
    "category": "law" or "compliance" or "market" or "general",
    "priority": "high" or "medium" or "low",
    "industry": "food" or "electronics" or "chemicals" or "pharma" or "agriculture" or null,
    "country": "Specific target country name" or null,
    "product": "Specific product name" or null,
    "createdAt": "${new Date().toISOString()}",
    "createdBy": { "name": "AI Market Watch", "role": "system" }
  }
]`;

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: 'You are a regulatory AI. Always respond with valid JSON only. No text outside JSON array.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.6,
        }),
      });

      if (response.ok) {
        const d = await response.json();
        const rawContent = d.choices?.[0]?.message?.content || '';
        const jsonMatch = rawContent.match(/\[[\s\S]*\]/);
        if (jsonMatch || rawContent) {
          const data = JSON.parse(jsonMatch ? jsonMatch[0] : rawContent);
          if (Array.isArray(data)) {
            aiUpdates = data;
          }
        }
      } else {
        console.warn('Groq API returned an error:', response.status);
      }
    }
  } catch (error) {
    console.error('Error fetching AI updates (non-fatal):', error instanceof Error ? error.message : error);
    // AI updates are non-critical — continue with DB updates only
  }

  // Combine AI + DB updates, sort by date
  const combinedUpdates = [...aiUpdates, ...dbUpdates];
  
  // Apply filtering to AI updates as well if searchParams exist
  const filteredUpdates = combinedUpdates.filter(u => {
    if (category && category !== 'all' && u.category !== category) return false;
    if (industry && industry !== 'all' && u.industry && !u.industry.toLowerCase().includes(industry.toLowerCase())) return false;
    if (country && country !== 'all' && u.country && !u.country.toLowerCase().includes(country.toLowerCase())) return false;
    if (product && product !== 'all' && u.product && !u.product.toLowerCase().includes(product.toLowerCase())) return false;
    return true;
  });

  return NextResponse.json({ updates: filteredUpdates });
}

// Admin creates a new update
export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { title, description, impact, suggestedAction, category, priority, industry, country, product } = body;

  if (!title || !description) return NextResponse.json({ error: 'Title and description required' }, { status: 400 });

  const update = await prisma.update.create({
    data: {
      title,
      description,
      impact: impact || null,
      suggestedAction: suggestedAction || null,
      category: category || 'general',
      priority: priority || 'medium',
      industry: industry || null,
      country: country || null,
      product: product || null,
      createdById: session.id,
    },
  });

  // If high priority, notify all business users and Consultants
  if (priority === 'high') {
    const users = await prisma.user.findMany({
      where: { role: { in: ['business', 'ca'] } },
      select: { id: true },
    });
    for (const user of users) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: `⚠️ Important Update: ${title}`,
          message: description.substring(0, 200),
          type: 'warning',
          link: '/updates',
        },
      });
    }
  }

  return NextResponse.json({ update }, { status: 201 });
}

// Admin deletes an update
export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await prisma.update.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
