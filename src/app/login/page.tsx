'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn, Mail, Phone, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [loginMode, setLoginMode] = useState<'email' | 'phone'>('email');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhoneInput = (value: string) => {
    setIdentifier(value.replace(/[^0-9]/g, '').slice(0, 10));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Strict validation
    if (!identifier) {
      setError('Please provide an email or phone number');
      return;
    }
    if (!password) {
      setError('Please provide a password');
      return;
    }

    if (loginMode === 'email') {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(identifier)) {
        setError('Please enter a valid email address');
        return;
      }
    }

    if (loginMode === 'phone' && identifier.length !== 10) {
      setError('Phone number must be exactly 10 digits');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid credentials');
        setLoading(false);
        return;
      }
      router.push('/dashboard');
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const setDemoAccount = (email: string) => {
    setLoginMode('email');
    setIdentifier(email);
    setPassword('password123');
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-in">
        <div style={{ marginBottom: 20 }}>
          <Link href="/" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
            ← Back to Home
          </Link>
        </div>
        <div className="auth-logo">
          <h1>ExportMitra</h1>
          <p>Sign in to your account</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        {/* Login Mode Toggle */}
        <div style={{
          display: 'flex', gap: 0, marginBottom: 20,
          background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)',
          padding: 3, border: '1px solid var(--border-primary)',
        }}>
          <button
            type="button"
            onClick={() => { setLoginMode('email'); setIdentifier(''); }}
            style={{
              flex: 1, padding: '10px 16px', border: 'none',
              borderRadius: 'var(--radius-sm)',
              background: loginMode === 'email' ? 'var(--accent-glow)' : 'transparent',
              color: loginMode === 'email' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontWeight: loginMode === 'email' ? 600 : 400,
              cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              transition: 'all 0.2s',
            }}
          >
            <Mail size={14} /> Email
          </button>
          <button
            type="button"
            onClick={() => { setLoginMode('phone'); setIdentifier(''); }}
            style={{
              flex: 1, padding: '10px 16px', border: 'none',
              borderRadius: 'var(--radius-sm)',
              background: loginMode === 'phone' ? 'var(--accent-glow)' : 'transparent',
              color: loginMode === 'phone' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontWeight: loginMode === 'phone' ? 600 : 400,
              cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              transition: 'all 0.2s',
            }}
          >
            <Phone size={14} /> Phone
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              {loginMode === 'email' ? 'Email address' : '📱 Phone Number'}
            </label>
            {loginMode === 'email' ? (
              <input
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                id="login-email"
              />
            ) : (
              <input
                type="tel"
                className="form-input"
                placeholder="e.g., 9876543210"
                value={identifier}
                onChange={(e) => handlePhoneInput(e.target.value)}
                required
                maxLength={10}
                id="login-phone"
                style={{
                  borderColor: identifier.length > 0 && identifier.length !== 10 ? 'var(--status-error)' : undefined,
                }}
              />
            )}
          </div>

          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Password</label>
            <input
              type={showPassword ? "text" : "password"}
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              id="login-password"
              style={{ paddingRight: 40 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ 
                position: 'absolute', right: 12, top: 34, 
                background: 'none', border: 'none', color: 'var(--text-tertiary)', 
                cursor: 'pointer', outline: 'none'
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading} id="login-submit">
            <LogIn size={18} />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-divider">or</div>

        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 8 }}>Demo accounts:</p>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setDemoAccount('user@exportmitra.com')}>
              👤 Business
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setDemoAccount('consultant@exportmitra.com')}>
              🏛️ Consultant
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setDemoAccount('admin@exportmitra.com')}>
              ⚙️ Admin
            </button>
          </div>
        </div>

        <div className="auth-footer">
          Don&apos;t have an account? <Link href="/signup">Sign up</Link>
        </div>
      </div>
    </div>
  );
}
