'use client';

import React, { useState, useEffect } from 'react';
import { User, Bell as BellIcon, Shield, LogOut, Save, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState({ name: '', email: '', company: '', phone: '', role: '' });
  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    email: true, compliance: true, documents: true, caUpdates: true, regulatory: true, marketing: false, clientUpdates: true
  });
  
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [passError, setPassError] = useState('');
  const [passStatus, setPassStatus] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => { if (data.user) setUser(data.user); });
  }, []);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePasswordUpdate = async () => {
    setPassError('');
    setPassStatus('');
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      return setPassError('All password fields are required.');
    }
    if (passwords.new !== passwords.confirm) {
      return setPassError('New passwords do not match.');
    }
    if (passwords.new.length < 6) {
      return setPassError('New password must be at least 6 characters.');
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.new }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPassError(data.error || 'Failed to update password');
      } else {
        setPassStatus('Password updated successfully!');
        setPasswords({ current: '', new: '', confirm: '' });
      }
    } catch {
      setPassError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you absolutely sure you want to delete your account? This action cannot be undone.')) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/delete-account', { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        router.push('/');
      } else {
        alert(data.error || 'Failed to delete account. Please try again.');
        setLoading(false);
      }
    } catch {
      alert('Network error. Please try again.');
      setLoading(false);
    }
  };

  const baseNotifs = [
    { key: 'email', label: 'Email Notifications', desc: 'Receive updates via email' },
    { key: 'regulatory', label: 'Regulatory Changes', desc: 'New regulations and policy updates' },
    { key: 'marketing', label: 'Marketing Emails', desc: 'Product news and feature updates' },
  ];
  
  let roleNotifs: any[] = [];
  if (user.role === 'business') {
    roleNotifs = [
      { key: 'compliance', label: 'Compliance Alerts', desc: 'Get alerted about compliance deadlines' },
      { key: 'caUpdates', label: 'Consultant Updates', desc: 'Updates on your Consultant requests' },
    ];
  } else if (user.role === 'ca') {
    roleNotifs = [
      { key: 'clientUpdates', label: 'Client Updates', desc: 'Alerts when clients upload raw documents' },
    ];
  }

  const allNotifs = [...baseNotifs, ...roleNotifs];

  return (
    <>
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account preferences and notifications</p>
      </div>

      {saved && (
        <div className="alert alert-success animate-in" style={{ marginBottom: 20 }}>
          <Save size={16} /> Settings saved successfully!
        </div>
      )}

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        {/* Settings Nav */}
        <div className="glass-card no-hover" style={{ width: 220, flexShrink: 0, padding: 12 }}>
          {[
            { key: 'profile', label: 'Profile', icon: User },
            { key: 'notifications', label: 'Notifications', icon: BellIcon },
            { key: 'security', label: 'Security', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button key={tab.key}
                className={`sidebar-link ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
                style={{ width: '100%', background: activeTab === tab.key ? '' : 'transparent', border: 'none' }}>
                <span className="link-icon"><Icon size={18} /></span>
                <span className="link-label">{tab.label}</span>
              </button>
            );
          })}
          <div style={{ borderTop: '1px solid var(--border-primary)', marginTop: 8, paddingTop: 8 }}>
            <button className="sidebar-link" style={{ width: '100%', color: 'var(--status-error)', background: 'transparent', border: 'none' }}
              onClick={handleLogout}>
              <span className="link-icon"><LogOut size={18} /></span>
              <span className="link-label">Logout</span>
            </button>
          </div>
        </div>

        {/* Settings Content */}
        <div style={{ flex: 1 }}>
          {activeTab === 'profile' && (
            <div className="glass-card no-hover animate-in">
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 24 }}>Profile Settings</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full name <span style={{ color: 'var(--status-error)' }}>*</span></label>
                  <input className="form-input" value={user.name} required
                    onChange={(e) => setUser((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email address <span style={{ color: 'var(--status-error)' }}>*</span></label>
                  <input className="form-input" type="email" value={user.email} required
                    onChange={(e) => setUser((p) => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input className="form-input" value={user.company || ''}
                    onChange={(e) => setUser((p) => ({ ...p, company: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone <span style={{ color: 'var(--status-error)' }}>*</span></label>
                  <input className="form-input" value={user.phone || ''} required
                    onChange={(e) => setUser((p) => ({ ...p, phone: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <div style={{ padding: '10px 14px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)' }}>
                  <span className={`badge badge-${user.role === 'admin' ? 'error' : user.role === 'ca' ? 'info' : 'success'}`} style={{ textTransform: 'capitalize' }}>
                    {user.role === 'ca' ? 'Consultant' : user.role || 'Business'}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                <button className="btn btn-primary" onClick={handleSave}>
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="glass-card no-hover animate-in">
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 24 }}>Notification Preferences</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {allNotifs.map((item) => (
                  <div key={item.key} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 16px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)',
                  }}>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{item.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{item.desc}</div>
                    </div>
                    <button
                      onClick={() => setNotifications((p) => ({ ...p, [item.key]: !p[item.key] }))}
                      style={{
                        width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
                        background: notifications[item.key] ? 'var(--accent-primary)' : 'var(--bg-card)',
                        position: 'relative', transition: 'background var(--transition-fast)',
                      }}>
                      <div style={{
                        width: 18, height: 18, borderRadius: 9, background: 'white', position: 'absolute', top: 3,
                        left: notifications[item.key] ? 23 : 3,
                        transition: 'left var(--transition-fast)',
                      }} />
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
                <button className="btn btn-primary" onClick={handleSave}>
                  <Save size={16} /> Save Preferences
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="glass-card no-hover animate-in">
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 24 }}>Security Settings</h3>
              
              {passError && <div style={{ color: 'var(--status-error)', fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}><AlertTriangle size={14}/> {passError}</div>}
              {passStatus && <div style={{ color: 'var(--status-success)', fontSize: 14, marginBottom: 16 }}>{passStatus}</div>}

              <div className="form-group" style={{ position: 'relative' }}>
                <label className="form-label">Current password <span style={{ color: 'var(--status-error)' }}>*</span></label>
                <input className="form-input" type={showCurrentPassword ? "text" : "password"} placeholder="Enter current password" 
                  value={passwords.current} onChange={e => setPasswords(p => ({...p, current: e.target.value}))} 
                  style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  style={{ position: 'absolute', right: 12, top: 34, background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                  {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="form-group" style={{ position: 'relative' }}>
                <label className="form-label">New password <span style={{ color: 'var(--status-error)' }}>*</span></label>
                <input className="form-input" type={showNewPassword ? "text" : "password"} placeholder="Min. 6 characters" 
                  value={passwords.new} onChange={e => setPasswords(p => ({...p, new: e.target.value}))} 
                  style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowNewPassword(!showNewPassword)}
                  style={{ position: 'absolute', right: 12, top: 34, background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="form-group" style={{ position: 'relative' }}>
                <label className="form-label">Confirm new password <span style={{ color: 'var(--status-error)' }}>*</span></label>
                <input className="form-input" type={showConfirmPassword ? "text" : "password"} placeholder="Confirm new password" 
                  value={passwords.confirm} onChange={e => setPasswords(p => ({...p, confirm: e.target.value}))} 
                  style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ position: 'absolute', right: 12, top: 34, background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                <button className="btn btn-primary" onClick={handlePasswordUpdate} disabled={loading}>
                  <Shield size={16} /> {loading ? 'Updating...' : 'Update Password'}
                </button>
              </div>

              <div style={{ borderTop: '1px solid var(--border-primary)', marginTop: 32, paddingTop: 24 }}>
                <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: 'var(--status-error)' }}>Danger Zone</h4>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <button className="btn btn-danger" onClick={handleDeleteAccount} disabled={loading}>
                  {loading ? 'Processing...' : 'Delete Account'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
