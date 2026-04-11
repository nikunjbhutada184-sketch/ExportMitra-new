import { NextResponse } from 'next/server';
import { checkSessionStatus } from '@/lib/sandbox';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;
    const result = await checkSessionStatus(sessionId);

    console.log('[DigiLocker Status]', sessionId, '→', result.status);
    return NextResponse.json({
      success: true,
      status: result.status,
    });
  } catch (err: any) {
    console.error('[DigiLocker Status] Failed:', err.message);
    return NextResponse.json(
      { success: false, error: err.message, details: err.body },
      { status: err.status || 500 }
    );
  }
}
