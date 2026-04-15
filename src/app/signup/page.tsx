'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus, Eye, EyeOff } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'business',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateForm = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhoneChange = (value: string) => {
    // Allow only digits, max 10
    const digits = value.replace(/[^0-9]/g, '').slice(0, 10);
    updateForm('phone', digits);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Strict frontend validation
    if (!form.name || !form.email || !form.phone || !form.password || !form.role) {
      setError('All fields are mandatory. Please complete the form.');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(form.email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Validate phone
    if (form.phone.length !== 10) {
      setError('Phone number must be exactly 10 digits');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Signup failed');
        setLoading(false);
        return;
      }
      // Redirect based on role instead of showing modal here
      if (form.role === 'business') {
        router.push('/onboarding');
      } else {
        router.push('/dashboard');
      }
      
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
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
          <p>Create your account</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select your role</label>
            <div className="role-selector">
              {[
                { value: 'business', label: 'Business', icon: '👤' },
                { value: 'ca', label: 'Consultant', icon: '🏛️' },
                { value: 'admin', label: 'Admin', icon: '⚙️' },
              ].map((role) => (
                <div
                  key={role.value}
                  className={`role-option ${form.role === role.value ? 'selected' : ''}`}
                  onClick={() => updateForm('role', role.value)}
                  id={`role-${role.value}`}
                >
                  <div className="role-icon">{role.icon}</div>
                  <div>{role.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full name</label>
            <input
              type="text"
              className="form-input"
              placeholder="John Doe"
              value={form.name}
              onChange={(e) => updateForm('name', e.target.value)}
              required
              id="signup-name"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email address</label>
            <input
              type="email"
              className="form-input"
              placeholder="you@company.com"
              value={form.email}
              onChange={(e) => updateForm('email', e.target.value)}
              required
              id="signup-email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">📱 Phone Number <span style={{ color: 'var(--status-error)' }}>*</span></label>
            <input
              type="tel"
              className="form-input"
              placeholder="e.g., 9876543210"
              value={form.phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              required
              maxLength={10}
              id="signup-phone"
              style={{
                borderColor: form.phone.length > 0 && form.phone.length !== 10 ? 'var(--status-error)' : undefined,
              }}
            />
            {form.phone.length > 0 && form.phone.length !== 10 && (
              <span style={{ fontSize: 12, color: 'var(--status-error)', marginTop: 4, display: 'block' }}>
                Phone number must be exactly 10 digits
              </span>
            )}
          </div>

          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Password</label>
            <input
              type={showPassword ? "text" : "password"}
              className="form-input"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={(e) => updateForm('password', e.target.value)}
              required
              minLength={6}
              id="signup-password"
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

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading} id="signup-submit">
            <UserPlus size={18} />
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link href="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
