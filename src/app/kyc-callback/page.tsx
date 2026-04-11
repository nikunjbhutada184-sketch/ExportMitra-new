'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertTriangle, Loader2, RefreshCw, ArrowLeft, Shield } from 'lucide-react';

type Phase = 'polling' | 'fetching' | 'success' | 'error';

interface DocResult {
  docType: string;
  success: boolean;
  info?: { name: string; number: string; dob: string; gender: string; address: string };
  error?: string;
}

export default function KYCCallbackPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('polling');
  const [statusText, setStatusText] = useState('Checking DigiLocker consent…');
  const [progress, setProgress] = useState(10);
  const [pollCount, setPollCount] = useState(0);
  const [docResults, setDocResults] = useState<DocResult[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);

  const MAX_POLLS = 60;

  // Extract session_id from URL or localStorage
  const getSessionId = useCallback((): string | null => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return (
      params.get('session_id') ||
      params.get('sessionId') ||
      params.get('id') ||
      localStorage.getItem('dl_session_id')
    );
  }, []);

  // Fetch documents after consent is granted
  const fetchDocuments = useCallback(async (sid: string) => {
    setPhase('fetching');
    setStatusText('Consent granted! Fetching your documents…');
    setProgress(70);

    const docTypes = ['aadhaar', 'pan'];
    const results: DocResult[] = [];

    for (const docType of docTypes) {
      setStatusText(`Fetching ${docType.toUpperCase()}…`);
      setProgress(70 + docTypes.indexOf(docType) * 12);

      try {
        const res = await fetch(`/api/digilocker/documents/${sid}/${docType}`);
        const data = await res.json();

        if (data.success) {
          results.push({ docType, success: true, info: data.info });
        } else {
          results.push({ docType, success: false, error: data.error || 'Unknown error' });
        }
      } catch (err: any) {
        results.push({ docType, success: false, error: err.message });
      }
    }

    setDocResults(results);
    const allSuccess = results.every(r => r.success);

    if (allSuccess) {
      setPhase('success');
      setStatusText('All documents fetched successfully!');
      setProgress(100);
      // Clean up localStorage
      localStorage.removeItem('dl_session_id');
    } else {
      const failedDocs = results.filter(r => !r.success).map(r => r.docType.toUpperCase());
      setPhase('error');
      setErrorMessage(`Failed to fetch: ${failedDocs.join(', ')}. Successfully fetched documents have been saved.`);
      setProgress(100);
    }
  }, []);

  // Poll session status
  const pollStatus = useCallback(async (sid: string, count: number) => {
    if (count >= MAX_POLLS) {
      setPhase('error');
      setErrorMessage('Session polling timed out. You may not have completed consent on DigiLocker.');
      setProgress(100);
      return;
    }

    setPollCount(count + 1);
    setStatusText(`Checking consent status… (attempt ${count + 1})`);
    setProgress(Math.min(15 + count * 2, 60));

    try {
      const res = await fetch(`/api/digilocker/status/${sid}`);
      const data = await res.json();

      if (!data.success) {
        // API error — retry
        setTimeout(() => pollStatus(sid, count + 1), 3000);
        return;
      }

      const status = data.status;

      if (['succeeded', 'completed', 'success'].includes(status)) {
        await fetchDocuments(sid);
        return;
      }

      if (['failed', 'expired', 'rejected'].includes(status)) {
        setPhase('error');
        setErrorMessage(`DigiLocker session ${status}. Please try again from the Compliance Checklist.`);
        setProgress(100);
        return;
      }

      // Still pending — poll again
      setTimeout(() => pollStatus(sid, count + 1), 3000);
    } catch {
      // Network error — retry
      setTimeout(() => pollStatus(sid, count + 1), 3000);
    }
  }, [fetchDocuments]);

  // Init
  useEffect(() => {
    const sid = getSessionId();
    setSessionId(sid);

    if (sid) {
      setTimeout(() => pollStatus(sid, 0), 1000);
    } else {
      setPhase('error');
      setErrorMessage('No session ID found. Please go back and start the DigiLocker flow again.');
      setProgress(0);
    }
  }, [getSessionId, pollStatus]);

  const phaseConfig = {
    polling: { icon: <Loader2 size={48} style={{ animation: 'spin 1s linear infinite' }} />, color: 'var(--accent-primary)' },
    fetching: { icon: <Shield size={48} />, color: 'var(--accent-secondary)' },
    success: { icon: <CheckCircle2 size={48} />, color: 'var(--status-success)' },
    error: { icon: <AlertTriangle size={48} />, color: 'var(--status-error)' },
  };

  const currentPhase = phaseConfig[phase];

  return (
    <div style={{
      minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px',
    }}>
      <div className="glass-card no-hover animate-in" style={{
        maxWidth: 560, width: '100%', padding: '48px 40px', textAlign: 'center',
      }}>
        {/* Icon */}
        <div style={{
          width: 96, height: 96, borderRadius: '50%', margin: '0 auto 24px',
          background: `${currentPhase.color}20`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: currentPhase.color,
          transition: 'all 0.3s ease',
        }}>
          {currentPhase.icon}
        </div>

        {/* Title */}
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
          {phase === 'polling' && 'Processing Consent…'}
          {phase === 'fetching' && 'Fetching Documents…'}
          {phase === 'success' && '🎉 Documents Retrieved!'}
          {phase === 'error' && 'Something went wrong'}
        </h1>

        {/* Status text */}
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6 }}>
          {phase === 'error' ? errorMessage : statusText}
        </p>

        {/* Progress bar */}
        <div className="progress-bar" style={{ height: 8, marginBottom: 32 }}>
          <div className="progress-fill" style={{
            width: `${progress}%`,
            transition: 'width 0.5s ease',
            background: phase === 'error'
              ? 'var(--status-error)'
              : 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
          }} />
        </div>

        {/* Document results */}
        {docResults.length > 0 && (
          <div style={{ textAlign: 'left', marginBottom: 24 }}>
            {docResults.map((r) => (
              <div key={r.docType} style={{
                padding: '16px', borderRadius: 'var(--radius-md)',
                background: r.success ? 'rgba(6,214,160,0.08)' : 'rgba(239,68,68,0.08)',
                border: `1px solid ${r.success ? 'rgba(6,214,160,0.3)' : 'rgba(239,68,68,0.3)'}`,
                marginBottom: 12,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  {r.success
                    ? <CheckCircle2 size={18} style={{ color: 'var(--status-success)' }} />
                    : <AlertTriangle size={18} style={{ color: 'var(--status-error)' }} />}
                  <h4 style={{ fontSize: 15, fontWeight: 700 }}>
                    {r.docType === 'aadhaar' ? '🪪 Aadhaar Card' : '💳 PAN Card'}
                  </h4>
                  <span className={`badge ${r.success ? 'badge-success' : 'badge-error'}`} style={{ marginLeft: 'auto', fontSize: 11 }}>
                    {r.success ? 'Fetched ✓' : 'Failed'}
                  </span>
                </div>
                {r.success && r.info && (
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8, paddingLeft: 28 }}>
                    {r.info.name && <div><strong>Name:</strong> {r.info.name}</div>}
                    {r.info.number && <div><strong>Number:</strong> {r.info.number}</div>}
                    {r.info.dob && <div><strong>DOB:</strong> {r.info.dob}</div>}
                    {r.info.gender && <div><strong>Gender:</strong> {r.info.gender}</div>}
                  </div>
                )}
                {!r.success && r.error && (
                  <p style={{ fontSize: 12, color: 'var(--status-error)', paddingLeft: 28 }}>{r.error}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => router.push('/compliance')}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={14} /> Back to Checklist
          </button>

          {phase === 'error' && sessionId && (
            <button className="btn btn-primary" onClick={() => {
              setPollCount(0);
              setPhase('polling');
              setProgress(10);
              setDocResults([]);
              setErrorMessage('');
              pollStatus(sessionId, 0);
            }}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <RefreshCw size={14} /> Retry
            </button>
          )}

          {phase === 'success' && (
            <button className="btn btn-primary" onClick={() => router.push('/compliance')}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={14} /> Continue to Checklist
            </button>
          )}
        </div>

        {/* Session debug info */}
        {sessionId && (
          <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 20 }}>
            Session: {sessionId.substring(0, 16)}…
          </p>
        )}
      </div>
    </div>
  );
}
