'use client';

import React, { useEffect, useState } from 'react';
import { Users, Building2, ShieldCheck, Globe, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface UserInfo {
  id: string; name: string; email: string; company: string | null; phone: string | null;
  businessType: string | null; productCategory: string | null; industry: string | null; targetCountry: string | null;
  stage: number; onboardingComplete: boolean;
  docRequestsSent: Array<{ caId: string | null; status: string; ca: { name: string } | null }>;
  checklistItems: Array<{ docStatus: string }>;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin?section=users').then(r => r.json()).then(d => { setUsers(d.users || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const stageLabel = (s: number) => ['', 'Assessment', 'Checklist', 'Consultant Review', 'Docs Ready', 'Export Active', 'Ongoing'][s] || '';
  const stageClass = (s: number) => s >= 5 ? 'badge-success' : s >= 3 ? 'badge-info' : 'badge-warning';

  return (
    <>
      <div className="page-header">
        <h1>Users</h1>
        <p>All registered business users and their compliance progress</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in"><div className="stat-icon teal"><Users size={22} /></div><div className="stat-content"><h3>{users.length}</h3><p>Total Users</p></div></div>
        <div className="glass-card stat-card animate-in animate-in-delay-1"><div className="stat-icon teal"><CheckCircle2 size={22} /></div><div className="stat-content"><h3>{users.filter(u => u.stage >= 5).length}</h3><p>Export Ready</p></div></div>
        <div className="glass-card stat-card animate-in animate-in-delay-2"><div className="stat-icon amber"><Clock size={22} /></div><div className="stat-content"><h3>{users.filter(u => u.stage < 5).length}</h3><p>In Progress</p></div></div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div> : (
        <div className="glass-card no-hover animate-in">
          <table className="data-table">
            <thead><tr><th>User</th><th>Business Type</th><th>Product</th><th>Industry</th><th>Target</th><th>Assigned Consultant</th><th>Stage</th><th>Progress</th></tr></thead>
            <tbody>
              {users.map(user => {
                const total = user.checklistItems.length;
                const completed = user.checklistItems.filter(c => ['available', 'completed'].includes(c.docStatus)).length;
                const pct = total ? Math.round((completed / total) * 100) : 0;
                const assignedCA = user.docRequestsSent.find(r => r.ca)?.ca?.name || '—';
                return (
                  <tr key={user.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{user.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{user.company || user.email}</div>
                    </td>
                    <td><span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{user.businessType || '—'}</span></td>
                    <td style={{ textTransform: 'capitalize', fontSize: 13 }}>{user.productCategory || '—'}</td>
                    <td style={{ textTransform: 'capitalize', fontSize: 13 }}>{user.industry || '—'}</td>
                    <td style={{ fontSize: 13 }}>{user.targetCountry || '—'}</td>
                    <td style={{ fontSize: 13 }}>{assignedCA}</td>
                    <td><span className={`badge ${stageClass(user.stage)}`}>{stageLabel(user.stage)}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ height: 6, flex: 1, minWidth: 60 }}>
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
