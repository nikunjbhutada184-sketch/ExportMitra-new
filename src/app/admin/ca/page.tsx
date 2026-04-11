'use client';

import React, { useEffect, useState } from 'react';
import { Building2, Mail, Phone, Users, FileText, CheckCircle2, Clock } from 'lucide-react';

interface CAInfo {
  id: string; name: string; email: string; phone: string | null; company: string | null;
  docRequestsHandled: Array<{ id: string; status: string; userId: string; user: { name: string } }>;
}

export default function AdminCAPage() {
  const [cas, setCAs] = useState<CAInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin?section=cas').then(r => r.json()).then(d => { setCAs(d.cas || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-header">
        <h1>Consultants</h1>
        <p>All registered Consultants and their assigned clients</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in"><div className="stat-icon purple"><Building2 size={22} /></div><div className="stat-content"><h3>{cas.length}</h3><p>registered Consultants</p></div></div>
        <div className="glass-card stat-card animate-in animate-in-delay-1"><div className="stat-icon teal"><Users size={22} /></div><div className="stat-content"><h3>{cas.reduce((sum, ca) => sum + new Set(ca.docRequestsHandled.map(r => r.userId)).size, 0)}</h3><p>Assigned Clients</p></div></div>
        <div className="glass-card stat-card animate-in animate-in-delay-2"><div className="stat-icon amber"><Clock size={22} /></div><div className="stat-content"><h3>{cas.reduce((sum, ca) => sum + ca.docRequestsHandled.filter(r => r.status !== 'completed').length, 0)}</h3><p>Active Cases</p></div></div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div> : cas.length === 0 ? (
        <div className="glass-card no-hover"><div className="empty-state"><div className="empty-icon">🏛️</div><h3>No Consultants registered</h3></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {cas.map(ca => {
            const clients = [...new Map(ca.docRequestsHandled.map(r => [r.userId, r.user.name])).entries()];
            const activeCases = ca.docRequestsHandled.filter(r => r.status !== 'completed').length;
            return (
              <div key={ca.id} className="glass-card no-hover animate-in">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
                  <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--bg-primary)', fontWeight: 700, fontSize: 18, flexShrink: 0 }}>
                    {ca.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: 17, fontWeight: 600 }}>{ca.name}</h3>
                    <div style={{ display: 'flex', gap: 16, marginTop: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Mail size={13} /> {ca.email}</span>
                      {ca.phone && <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Phone size={13} /> {ca.phone}</span>}
                      {ca.company && <span>{ca.company}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span className="badge badge-info">{clients.length} client{clients.length !== 1 ? 's' : ''}</span>
                    <span className={`badge ${activeCases > 0 ? 'badge-warning' : 'badge-success'}`}>{activeCases} active case{activeCases !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                {clients.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Assigned Clients</h4>
                    <table className="data-table">
                      <thead><tr><th>Client</th><th>Documents</th><th>Active</th><th>Completed</th></tr></thead>
                      <tbody>
                        {clients.map(([userId, name]) => {
                          const reqs = ca.docRequestsHandled.filter(r => r.userId === userId);
                          return (
                            <tr key={userId}>
                              <td style={{ fontWeight: 500 }}>{name}</td>
                              <td>{reqs.length}</td>
                              <td><span className="badge badge-warning">{reqs.filter(r => r.status !== 'completed').length}</span></td>
                              <td><span className="badge badge-success">{reqs.filter(r => r.status === 'completed').length}</span></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
