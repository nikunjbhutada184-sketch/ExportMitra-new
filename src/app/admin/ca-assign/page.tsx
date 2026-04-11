'use client';

import React, { useEffect, useState } from 'react';
import { UserPlus, CheckCircle2, Loader2 } from 'lucide-react';

interface UserInfo {
  id: string; name: string; email: string; company: string | null;
  businessType: string | null; productCategory: string | null; stage: number;
  docRequestsSent: Array<{ caId: string | null; ca: { name: string } | null }>;
}
interface CAInfo {
  id: string; name: string; email: string; company: string | null;
}

export default function AdminCAAssignPage() {
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [cas, setCAs] = useState<CAInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin?section=users').then(r => r.json()),
      fetch('/api/admin?section=cas').then(r => r.json()),
    ]).then(([uData, cData]) => {
      setUsers(uData.users || []);
      setCAs(cData.cas || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const getAssignedCA = (user: UserInfo): string | null => {
    const req = user.docRequestsSent.find(r => r.caId);
    return req?.caId || null;
  };

  const handleAssign = async (userId: string, caId: string) => {
    setAssigning(userId);
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, caId }),
    });
    if (res.ok) {
      setUsers(prev => prev.map(u => {
        if (u.id !== userId) return u;
        const caInfo = cas.find(c => c.id === caId);
        return { ...u, docRequestsSent: u.docRequestsSent.map(r => ({ ...r, caId, ca: caInfo ? { name: caInfo.name } : null })) };
      }));
      const caName = cas.find(c => c.id === caId)?.name || 'Consultant';
      const userName = users.find(u => u.id === userId)?.name || 'User';
      setMessage({ type: 'success', text: `${caName} assigned to ${userName}` });
      setTimeout(() => setMessage(null), 4000);
    }
    setAssigning(null);
  };

  const stageLabel = (s: number) => ['', 'Assessment', 'Checklist', 'Consultant Review', 'Docs Ready', 'Export Active', 'Ongoing'][s] || '';

  return (
    <>
      <div className="page-header">
        <h1>Assign Consultantment</h1>
        <p>Assign or change the Consultant for each user</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type} animate-in`} style={{ marginBottom: 20 }}>
          <CheckCircle2 size={16} /> {message.text}
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in">
          <div className="stat-icon teal"><UserPlus size={22} /></div>
          <div className="stat-content"><h3>{users.filter(u => getAssignedCA(u)).length} / {users.length}</h3><p>Users with Assign Consultanted</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-1">
          <div className="stat-icon purple"><UserPlus size={22} /></div>
          <div className="stat-content"><h3>{cas.length}</h3><p>Available Consultants</p></div>
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div> : (
        <div className="glass-card no-hover animate-in">
          <table className="data-table">
            <thead><tr><th>User</th><th>Business</th><th>Product</th><th>Stage</th><th>Current Consultant</th><th>Assign Consultant</th></tr></thead>
            <tbody>
              {users.map(user => {
                const currentCA = getAssignedCA(user);
                const currentCAName = user.docRequestsSent.find(r => r.ca)?.ca?.name;
                return (
                  <tr key={user.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{user.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{user.company || user.email}</div>
                    </td>
                    <td><span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{user.businessType || '—'}</span></td>
                    <td style={{ textTransform: 'capitalize', fontSize: 13 }}>{user.productCategory || '—'}</td>
                    <td><span className="badge badge-warning">{stageLabel(user.stage)}</span></td>
                    <td style={{ fontWeight: 500, fontSize: 13 }}>{currentCAName || <span style={{ color: 'var(--status-warning)' }}>Not Assigned</span>}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <select className="form-input" value={currentCA || ''}
                          onChange={e => e.target.value && handleAssign(user.id, e.target.value)}
                          disabled={assigning === user.id}
                          style={{ maxWidth: 200, padding: '6px 10px', fontSize: 12 }}>
                          <option value="">Select Consultant...</option>
                          {cas.map(ca => <option key={ca.id} value={ca.id}>{ca.name}</option>)}
                        </select>
                        {assigning === user.id && <Loader2 size={14} className="spin" style={{ color: 'var(--accent-primary)' }} />}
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
