import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      origin_city,
      dest_country,
      product_type,
      weight,
      weight_unit,
      priority
    } = await req.json();

    if (!origin_city || !dest_country || !product_type || !weight || !priority) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Convert weight to kg for consistent AI analysis
    const unit = (weight_unit || 'kg').toLowerCase();
    const conversionFactors: Record<string, number> = {
      'kg': 1,
      'tons': 1000,
      'mt': 1000,
      'lbs': 0.4536,
    };
    const factor = conversionFactors[unit] || 1;
    const weightInKg = Math.round(weight * factor);

    const weightDisplay = weight_unit && weight_unit !== 'kg'
      ? `${weight} ${weight_unit} (${weightInKg}kg)`
      : `${weightInKg}kg`;

    const prompt = `Indian export shipping expert. Generate 3 ranked shipping options.

Input:
- Origin: ${origin_city}
- Destination: ${dest_country} 
- Product: ${product_type}
- Weight: ${weightDisplay}
- Priority: ${priority}

Generate 3 realistic 2026 options using:
- Origin ports: All indian big ports (Jnpt , Mundra , chennai , Vizag)
- Sea rates: ₹20-60/kg, 12-25 days
- Air rates: ₹200-500/kg, 2-5 days  
- Multimodal: ₹50-150/kg, 7-15 days
- Food/pharma prefer air, textiles/general prefer sea

Output ONLY valid JSON:
{
  "options": [
    {
      "rank": 1,
      "mode": "Sea",
      "origin": "Nhava Sheva (JNPT)",
      "destination": "Jebel Ali",
      "days": 16,
      "cost_per_kg": 32,
      "total_cost": 3200,
      "viable": true,
      "reason": "Cost-effective for bulk"
    },
    {
      "rank": 2,
      "mode": "Air", 
      "origin": "Mumbai (BOM)",
      "destination": "Dubai (DXB)",
      "days": 3,
      "cost_per_kg": 280,
      "total_cost": 28000,
      "viable": true,
      "reason": "Fastest option"
    },
    {
      "rank": 3,
      "mode": "Multimodal",
      "origin": "Chennai Sea + Air",
      "destination": "Sharjah", 
      "days": 9,
      "cost_per_kg": 75,
      "total_cost": 7500,
      "viable": true,
      "reason": "Balanced speed/cost"
    }
  ],
  "alert": "JNPT moderate congestion",
  "recommended_port": "Nhava Sheva"
}`;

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
          { role: 'system', content: 'You are an expert shipping routing system. Always respond with valid JSON only. No markdown, no code fences, no explanations — just the JSON object.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.1,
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

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Shipping API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
