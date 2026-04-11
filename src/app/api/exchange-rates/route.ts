import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const apiKey = process.env.EXCHANGERATE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'ExchangeRate API key not configured' }, { status: 500 });
    }

    // Fetch latest rates relative to INR
    // We cache for 1 hour (3600 seconds) so we don't blow through API quota
    const response = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/INR`, {
      next: { revalidate: 3600 } 
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ExchangeRate API error:', errorText);
      return NextResponse.json({ error: 'Failed to fetch exchange rates' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
