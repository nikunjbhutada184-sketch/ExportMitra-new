import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, term } = body;

    const apiKey = process.env.RAPIDAPI_HS_CODE_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'RAPIDAPI_HS_CODE_KEY is not configured in .env' }, { status: 500 });
    }
    
    const apiHost = 'hs-code-harmonized-system.p.rapidapi.com';
    const baseUrl = `https://${apiHost}`;
    
    let url = '';
    if (action === 'search') {
      url = `${baseUrl}/search?term=${encodeURIComponent(term || '')}`;
    } else if (action === 'details') {
      url = `${baseUrl}/code?term=${encodeURIComponent(term || '')}`;
    } else {
      return NextResponse.json({ error: 'Invalid action specified. Use "search" or "details".' }, { status: 400 });
    }

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': apiHost,
        'Content-Type': 'application/json'
      }
    });

    const text = await res.text();
    let data;
    try { 
      data = JSON.parse(text); 
    } catch { 
      data = { raw: text }; 
    }

    // IF RAPIDAPI IS DOWN (which happens), FALLBACK TO GROQ AI
    if (!res.ok || (data && data.messages && data.messages.includes('API is unreachable'))) {
      const groqApiKey = process.env.GROQ_API_KEY;
      if (groqApiKey && action === 'details') {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${groqApiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: 'You are an HS code dictionary. User gives an HS code. Return ONLY the official standard HS code description text for that code, and nothing else (no conversational text).' },
              { role: 'user', content: `HS Code: ${term}` }
            ]
          })
        });
        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const desc = groqData.choices?.[0]?.message?.content?.trim();
          if (desc) return NextResponse.json({ status: 200, data: { description: desc } });
        }
      }
      // If Groq fails too or it's a search action, just return the rapidapi error
      return NextResponse.json({ status: res.status, data });
    }

    return NextResponse.json({ status: res.status, data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
