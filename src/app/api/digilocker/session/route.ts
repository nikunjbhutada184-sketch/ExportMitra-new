import { NextResponse } from 'next/server';
import { createDigiLockerSession, isSandboxConfigured } from '@/lib/sandbox';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    if (!isSandboxConfigured()) {
      return NextResponse.json(
        { success: false, error: 'Sandbox API keys not configured' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const docTypes = body.doc_types || ['aadhaar', 'pan'];

    const result = await createDigiLockerSession(docTypes);

    if (!result.session_id || !result.authorization_url) {
      console.error('[DigiLocker Session] Missing fields:', result);
      return NextResponse.json(
        { success: false, error: 'Missing session_id or authorization_url in response', raw: result.raw },
        { status: 500 }
      );
    }

    console.log('[DigiLocker Session] Created:', result.session_id);
    return NextResponse.json({
      success: true,
      session_id: result.session_id,
      authorization_url: result.authorization_url,
    });
  } catch (err: any) {
    console.error('[DigiLocker Session] Failed:', err.message);
    return NextResponse.json(
      { success: false, error: err.message, details: err.body },
      { status: err.status || 500 }
    );
  }
}
