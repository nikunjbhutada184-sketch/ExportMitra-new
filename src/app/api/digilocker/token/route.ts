import { NextResponse } from 'next/server';
import { getAuthToken, isSandboxConfigured } from '@/lib/sandbox';

export async function POST() {
  try {
    if (!isSandboxConfigured()) {
      return NextResponse.json(
        { success: false, error: 'Sandbox API keys not configured' },
        { status: 500 }
      );
    }

    const token = await getAuthToken();
    return NextResponse.json({ success: true, access_token: token });
  } catch (err: any) {
    console.error('[DigiLocker Token] Failed:', err.message);
    return NextResponse.json(
      { success: false, error: err.message, details: err.body },
      { status: err.status || 500 }
    );
  }
}
