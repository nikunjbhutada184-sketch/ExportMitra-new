'use client';

import React, { useEffect, useState } from 'react';
import {
  ShieldCheck, FileText, CheckCircle2, Clock, AlertTriangle,
  ArrowRight, BarChart3, Building2, Rocket, RefreshCw, ClipboardCheck,
  FileSearch, Upload, Calendar, TrendingUp, Users, Lock
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface DashboardStats {
  user: { name: string; role: string; stage: number; productCategory: string };
  checklist: { total: number; completed: number; missing: number; requested: number };
  documents: { total: number; verified: number; pending: number };
  caRequests: { total: number; completed: number; pending: number };
  notifications: { unread: number };
  recentActivity: Array<{ id: string; title: string; message: string; type: string; createdAt: string }>;
  expiringDocs: Array<{ id: string; name: string; type: string; expiryDate: string }>;
}

// Admin dashboard component
function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalCAs: 0, activeRequests: 0, pendingDocs: 0, completedCases: 0, recentUploads: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin?section=dashboard').then(r => r.json()).then(data => { setStats(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div>;

  const cards = [
    { label: 'Total Users', value: stats.totalUsers, icon: <Users size={22} />, cls: 'teal' },
    { label: 'Total Consultants', value: stats.totalCAs, icon: <Building2 size={22} />, cls: 'purple' },
    { label: 'Active Requests', value: stats.activeRequests, icon: <Clock size={22} />, cls: 'amber' },
    { label: 'Pending Docs', value: stats.pendingDocs, icon: <AlertTriangle size={22} />, cls: 'amber' },
    { label: 'Completed Cases', value: stats.completedCases, icon: <CheckCircle2 size={22} />, cls: 'teal' },
    { label: 'Recent Uploads', value: stats.recentUploads, icon: <Upload size={22} />, cls: 'blue' },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Platform overview and key metrics</p>
      </div>
      <div className="grid-3" style={{ marginBottom: 24 }}>
        {cards.map((c, i) => (
          <div key={i} className={`glass-card stat-card animate-in ${i > 0 ? `animate-in-delay-${Math.min(i, 3)}` : ''}`}>
            <div className={`stat-icon ${c.cls}`}>{c.icon}</div>
            <div className="stat-content"><h3>{c.value}</h3><p>{c.label}</p></div>
          </div>
        ))}
      </div>
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <Link href="/admin/ca" className="glass-card stat-card animate-in" style={{ textDecoration: 'none' }}>
          <div className="stat-icon purple"><Building2 size={22} /></div>
          <div className="stat-content"><h3>Manage Consultants</h3><p>View registered Consultants and assignments</p></div>
          <ArrowRight size={18} style={{ color: 'var(--text-tertiary)' }} />
        </Link>
        <Link href="/admin/ca-assign" className="glass-card stat-card animate-in animate-in-delay-1" style={{ textDecoration: 'none' }}>
          <div className="stat-icon teal"><Users size={22} /></div>
          <div className="stat-content"><h3>Assign Consultants</h3><p>Assign Consultants to users</p></div>
          <ArrowRight size={18} style={{ color: 'var(--text-tertiary)' }} />
        </Link>
      </div>
    </>
  );
}

const STAGES = [
  { num: 1, label: 'Business Assessment', icon: ClipboardCheck, desc: 'Complete onboarding questionnaire' },
  { num: 2, label: 'Compliance Checklist', icon: ShieldCheck, desc: 'Upload required documents' },
  { num: 3, label: 'Consultant Evaluation', icon: FileSearch, desc: 'Consultant Reviewing your documents' },
  { num: 4, label: 'Documents Ready', icon: CheckCircle2, desc: 'All documents verified' },
  { num: 5, label: 'Export Active', icon: Rocket, desc: 'Ready for export operations' },
  { num: 6, label: 'Ongoing Compliance', icon: RefreshCw, desc: 'Maintain and renew' },
];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [profilePercent, setProfilePercent] = useState(100);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(data => {
      if (data.user) {
        setUserRole(data.user.role);
        setProfilePercent(data.user.profileCompletionPercent ?? 100);
      }
    });
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Admin sees admin dashboard
  if (userRole === 'admin') return <AdminDashboard />;

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading dashboard...</div>;
  }

  const stage = stats?.user?.stage || 1;
  const compliancePercent = stats?.checklist.total
    ? Math.round((stats.checklist.completed / stats.checklist.total) * 100)
    : 0;
  const circumference = 2 * Math.PI * 52;
  const dashOffset = circumference - (compliancePercent / 100) * circumference;

  const typeIcon = (type: string) => {
    switch (type) {
      case 'success': return { icon: '✅', color: 'teal' };
      case 'warning': return { icon: '⚠️', color: 'amber' };
      case 'action': return { icon: '📋', color: 'blue' };
      default: return { icon: '📌', color: 'teal' };
    }
  };

  // CA users skip profile gate entirely — go straight to business dashboard
  if (userRole === 'ca') {
    // Consultant sees the document workflow dashboard, not the business dashboard
    // They are redirected to ca-portal by sidebar, but if they visit /dashboard, show stats
    const compliancePercentCA = 0;
    return (
      <>
        <div className="page-header">
          <h1>Welcome back{stats?.user?.name ? `, ${stats.user.name}` : ''} 👋</h1>
          <p>Your Consultant Dashboard — Manage client documents</p>
        </div>
        <div className="grid-3" style={{ marginBottom: 24 }}>
          <div className="glass-card stat-card animate-in">
            <div className="stat-icon teal"><CheckCircle2 size={22} /></div>
            <div className="stat-content"><h3>{stats?.caRequests.completed || 0}</h3><p>Completed</p></div>
          </div>
          <div className="glass-card stat-card animate-in animate-in-delay-1">
            <div className="stat-icon amber"><Clock size={22} /></div>
            <div className="stat-content"><h3>{stats?.caRequests.pending || 0}</h3><p>Pending Tasks</p></div>
          </div>
          <div className="glass-card stat-card animate-in animate-in-delay-2">
            <div className="stat-icon blue"><FileText size={22} /></div>
            <div className="stat-content"><h3>{stats?.caRequests.total || 0}</h3><p>Total Requests</p></div>
          </div>
        </div>
        <div className="grid-2" style={{ marginBottom: 28 }}>
          <Link href="/ca-clients" className="glass-card stat-card animate-in" style={{ textDecoration: 'none' }}>
            <div className="stat-icon purple"><Users size={22} /></div>
            <div className="stat-content"><h3>View Clients</h3><p>See assigned clients and their compliance status</p></div>
            <ArrowRight size={18} style={{ color: 'var(--text-tertiary)' }} />
          </Link>
          <Link href="/ca-portal" className="glass-card stat-card animate-in animate-in-delay-1" style={{ textDecoration: 'none' }}>
            <div className="stat-icon teal"><FileText size={22} /></div>
            <div className="stat-content"><h3>Documents</h3><p>Manage document requests and uploads</p></div>
            <ArrowRight size={18} style={{ color: 'var(--text-tertiary)' }} />
          </Link>
        </div>
        {/* Recent Activity */}
        <div className="glass-card no-hover animate-in">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Recent Activity</h3>
          {stats?.recentActivity && stats.recentActivity.length > 0 ? (
            <div className="timeline">
              {stats.recentActivity.map((act) => {
                const ti = typeIcon(act.type);
                return (
                  <div key={act.id} className="timeline-item">
                    <div className={`timeline-dot ${ti.color}`}>{ti.icon}</div>
                    <div className="timeline-content">
                      <h4>{act.title}</h4>
                      <p>{act.message.substring(0, 80)}</p>
                      <span className="time">{new Date(act.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-secondary)', fontSize: 14 }}>
              No recent activity
            </div>
          )}
        </div>
      </>
    );
  }

  if (profilePercent < 100) {
    return (
      <>
        <div className="page-header" style={{ marginBottom: 32 }}>
          <h1>Welcome back{stats?.user?.name ? `, ${stats.user.name}` : ''} 👋</h1>
          <p>Let's get your profile set up so we can personalize your experience.</p>
        </div>

        <div className="glass-card no-hover animate-in" style={{
          marginBottom: 32, padding: '32px 40px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
          borderColor: 'var(--border-accent)',
          background: 'linear-gradient(135deg, rgba(6, 214, 160, 0.08), rgba(0, 180, 216, 0.05))',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, marginBottom: 20, boxShadow: 'var(--shadow-glow-strong)'
          }}>📋</div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Complete your profile to unlock all features</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, maxWidth: 600, marginBottom: 24, lineHeight: 1.5 }}>
            To provide you with accurate BI insights, custom compliance checklists, and tailored recommendations, we need to know a bit more about your business.
          </p>
          
          <div style={{ width: '100%', maxWidth: 400, marginBottom: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
              <span>Profile Completion</span>
              <span style={{ color: 'var(--accent-primary)' }}>{profilePercent}%</span>
            </div>
            <div className="progress-bar" style={{ height: 8 }}>
              <div className="progress-fill" style={{ width: `${profilePercent}%` }} />
            </div>
          </div>

          <Link href="/profile" className="btn btn-primary btn-lg" style={{ padding: '0 40px' }}>
            Complete Profile
          </Link>
        </div>

        <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>Features waiting for you</h3>
        <div className="grid-3" style={{ opacity: 0.7, pointerEvents: 'none', filter: 'grayscale(0.5)' }}>
          <div className="glass-card stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: 16 }}>
              <div className="stat-icon teal"><ShieldCheck size={24} /></div>
              <Lock size={20} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>Smart Compliance</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Available after profile completion</p>
          </div>
          <div className="glass-card stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: 16 }}>
              <div className="stat-icon blue"><BarChart3 size={24} /></div>
              <Lock size={20} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>BI Insights Tool</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Available after profile completion</p>
          </div>
          <div className="glass-card stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: 16 }}>
              <div className="stat-icon purple"><FileText size={24} /></div>
              <Lock size={20} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>Personalized Checklist</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Available after profile completion</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1>Welcome back{stats?.user?.name ? `, ${stats.user.name}` : ''} 👋</h1>
        <p>Your export compliance journey — Stage {stage} of 6</p>
      </div>

      {/* ===== 6-STAGE PIPELINE ===== */}
      <div className="glass-card no-hover animate-in" style={{ marginBottom: 28, padding: '28px 24px' }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Export Journey Progress</h3>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0, position: 'relative' }}>
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const isActive = s.num === stage;
            const isComplete = s.num < stage;
            const isFuture = s.num > stage;

            return (
              <React.Fragment key={s.num}>
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative', zIndex: 2,
                }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: isComplete
                      ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))'
                      : isActive
                        ? 'var(--accent-glow-strong)'
                        : 'var(--bg-tertiary)',
                    border: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: isActive ? 'var(--shadow-glow-strong)' : isComplete ? 'var(--shadow-glow)' : 'none',
                    transition: 'all var(--transition-base)',
                  }}>
                    {isComplete ? (
                      <CheckCircle2 size={20} style={{ color: 'var(--bg-primary)' }} />
                    ) : (
                      <Icon size={20} style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-tertiary)' }} />
                    )}
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: isActive ? 700 : 500, marginTop: 8, textAlign: 'center',
                    color: isComplete ? 'var(--accent-primary)' : isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
                    maxWidth: 100,
                  }}>
                    {s.label}
                  </span>
                  {isActive && (
                    <span style={{ fontSize: 10, color: 'var(--accent-primary)', marginTop: 2, textAlign: 'center', maxWidth: 110 }}>
                      {s.desc}
                    </span>
                  )}
                </div>
                {i < STAGES.length - 1 && (
                  <div style={{
                    flex: 0.5, height: 2, marginTop: 22, zIndex: 1,
                    background: s.num < stage ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                    transition: 'background var(--transition-base)',
                  }} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* ===== STATS GRID ===== */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="glass-card animate-in stat-card">
          <div className="stat-icon teal"><ShieldCheck size={24} /></div>
          <div className="stat-content">
            <h3>{compliancePercent}%</h3>
            <p>Compliance Score</p>
          </div>
        </div>
        <div className="glass-card animate-in animate-in-delay-1 stat-card">
          <div className="stat-icon blue"><FileText size={24} /></div>
          <div className="stat-content">
            <h3>{stats?.documents.verified || 0}/{stats?.documents.total || 0}</h3>
            <p>Docs Verified</p>
          </div>
        </div>
        <div className="glass-card animate-in animate-in-delay-2 stat-card">
          <div className="stat-icon amber"><AlertTriangle size={22} /></div>
          <div className="stat-content">
            <h3>{stats?.checklist.missing || 0}</h3>
            <p>Missing Docs</p>
          </div>
        </div>
        <div className="glass-card animate-in animate-in-delay-3 stat-card">
          <div className="stat-icon purple"><Clock size={24} /></div>
          <div className="stat-content">
            <h3>{stats?.caRequests.pending || 0}</h3>
            <p>Pending Consultant Tasks</p>
          </div>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: 28 }}>
        {/* Compliance Gauge */}
        <div className="glass-card no-hover animate-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, alignSelf: 'flex-start' }}>Export Readiness</h3>
          <div className="gauge-container">
            <div className="gauge">
              <svg width="120" height="120" viewBox="0 0 120 120">
                <defs>
                  <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--accent-primary)" />
                    <stop offset="100%" stopColor="var(--accent-secondary)" />
                  </linearGradient>
                </defs>
                <circle className="gauge-bg" cx="60" cy="60" r="52" />
                <circle className="gauge-fill" cx="60" cy="60" r="52" strokeDasharray={circumference} strokeDashoffset={dashOffset} />
              </svg>
              <div className="gauge-text">
                <span className="value">{compliancePercent}%</span>
                <span className="label">Ready</span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>
              <span>Progress</span>
              <span>{stats?.checklist.completed || 0} of {stats?.checklist.total || 0} documents</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${compliancePercent}%` }} />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-card no-hover animate-in animate-in-delay-1">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Link href="/compliance" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><ShieldCheck size={16} /> View Checklist</span>
              <ArrowRight size={16} />
            </Link>
            <Link href="/documents" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Upload size={16} /> Upload Document</span>
              <ArrowRight size={16} />
            </Link>
            <Link href="/ca-portal" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Building2 size={16} /> Consultants Portal</span>
              <ArrowRight size={16} />
            </Link>
            <Link href="/bi-tools" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><BarChart3 size={16} /> BI Insights</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Recent Activity from notifications */}
        <div className="glass-card no-hover animate-in animate-in-delay-2">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Recent Activity</h3>
          {stats?.recentActivity && stats.recentActivity.length > 0 ? (
            <div className="timeline">
              {stats.recentActivity.map((act) => {
                const ti = typeIcon(act.type);
                return (
                  <div key={act.id} className="timeline-item">
                    <div className={`timeline-dot ${ti.color}`}>{ti.icon}</div>
                    <div className="timeline-content">
                      <h4>{act.title}</h4>
                      <p>{act.message.substring(0, 80)}</p>
                      <span className="time">{new Date(act.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-secondary)', fontSize: 14 }}>
              No recent activity
            </div>
          )}
        </div>
      </div>

      {/* Expiry Alerts */}
      {stats?.expiringDocs && stats.expiringDocs.length > 0 && (
        <div className="alert alert-warning animate-in" style={{ marginBottom: 20 }}>
          <Calendar size={18} />
          <div>
            <strong>Expiry Alert:</strong> {stats.expiringDocs.length} document(s) expiring within 30 days:
            {stats.expiringDocs.map(d => ` ${d.name} (${new Date(d.expiryDate).toLocaleDateString()})`).join(', ')}
          </div>
        </div>
      )}

      {(stats?.notifications.unread ?? 0) > 0 && (
        <div className="alert alert-info animate-in" style={{ marginBottom: 20 }}>
          <AlertTriangle size={18} />
          You have {stats?.notifications.unread} unread notification{(stats?.notifications.unread ?? 0) > 1 ? 's' : ''}.
        </div>
      )}
    </>
  );
}
