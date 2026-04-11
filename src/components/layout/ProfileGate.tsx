'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

interface ProfileGateProps {
  children: React.ReactNode;
}

interface ProfileData {
  exportMode?: string;
  goodsProductCode?: string;
  serviceAccountingCode?: string;
  goodsType?: string;
  exportOffering?: string;
  targetCountries?: string;
}

export default function ProfileGate({ children }: ProfileGateProps) {
  const [loading, setLoading] = useState(true);
  const [profilePercent, setProfilePercent] = useState<number>(0);
  const [role, setRole] = useState<string>('');
  const [profile, setProfile] = useState<ProfileData | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then((r) => r.json()),
      fetch('/api/profile').then((r) => r.json()),
    ])
      .then(([authData, profileData]) => {
        if (authData.user) {
          setRole(authData.user.role);
          setProfilePercent(authData.user.profileCompletionPercent ?? 100);
        }
        if (profileData.profile) {
          setProfile(profileData.profile);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-secondary)' }}>
        Loading...
      </div>
    );
  }

  // Non-business users bypass profile gating
  if (role !== 'business') {
    return <>{children}</>;
  }

  if (profilePercent < 100) {
    return (
      <div className="glass-card animate-in" style={{
        maxWidth: 600, margin: '60px auto', padding: '40px',
        textAlign: 'center', borderColor: 'var(--accent-primary)',
        boxShadow: 'var(--shadow-glow)'
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%', background: 'rgba(6, 214, 160, 0.1)',
          color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
        }}>
          <ShieldAlert size={40} />
        </div>
        
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>
          Profile Completion Required
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, lineHeight: 1.5, marginBottom: 32 }}>
          First complete your profile to unlock all advanced services, personalized checklists, and intelligent insights.
        </p>

        <div style={{ width: '100%', marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
            <span>Current Status</span>
            <span style={{ color: 'var(--accent-primary)' }}>{profilePercent}%</span>
          </div>
          <div className="progress-bar" style={{ height: 6 }}>
            <div className="progress-fill" style={{ width: `${profilePercent}%` }} />
          </div>
        </div>

        {/* Show specific missing fields */}
        {profile && (
          <div style={{ textAlign: 'left', marginBottom: 24 }}>
            {getMissingFields(profile).length > 0 && (
              <div style={{ padding: '12px 16px', background: 'rgba(245, 158, 11, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <AlertTriangle size={14} style={{ color: 'var(--status-warning)' }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--status-warning)' }}>Missing required fields:</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {getMissingFields(profile).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <Link href="/profile" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
          Complete Profile Now
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}

function getMissingFields(profile: ProfileData): string[] {
  const missing: string[] = [];
  
  const exportMode = profile.exportMode;

  if (!profile.exportOffering && !profile.goodsType) {
    missing.push('Product/Service Name');
  }
  if (!profile.targetCountries) {
    missing.push('Target Country/Region');
  }

  // Goods exporters need HS Code
  if (exportMode === 'Goods' || exportMode === 'Both') {
    if (!profile.goodsProductCode) {
      missing.push('HS Code (Goods Details section)');
    }
  }

  // Service exporters need SAC Code
  if (exportMode === 'Services' || exportMode === 'Both') {
    if (!profile.serviceAccountingCode) {
      missing.push('SAC Code (Service Details section)');
    }
  }

  return missing;
}
