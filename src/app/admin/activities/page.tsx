'use client';

import React, { useEffect, useState } from 'react';
import { Activity, Upload, FileText, Users, UserPlus, CheckCircle2, Clock, Bell, Download } from 'lucide-react';

interface ActivityItem {
  id: string; title: string; message: string; type: string; createdAt: string;
  user: { name: string; role: string };
}

export default function AdminActivitiesPage() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin?section=activities').then(r => r.json()).then(d => { setActivities(d.activities || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={16} />;
      case 'action': return <Bell size={16} />;
      case 'warning': return <Clock size={16} />;
      default: return <Activity size={16} />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'success': return { bg: 'rgba(6,214,160,0.15)', color: 'var(--status-success)' };
      case 'action': return { bg: 'rgba(0,180,216,0.15)', color: 'var(--status-info)' };
      case 'warning': return { bg: 'rgba(245,158,11,0.15)', color: 'var(--status-warning)' };
      default: return { bg: 'rgba(167,139,250,0.15)', color: 'var(--status-pending)' };
    }
  };

  const roleBadge = (role: string) => {
    switch (role) {
      case 'business': return 'badge-info';
      case 'ca': return 'badge-pending';
      case 'admin': return 'badge-warning';
      default: return 'badge-info';
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Recent Activities</h1>
        <p>Activity feed across all users and Consultants</p>
      </div>

      <div className="glass-card stat-card animate-in" style={{ marginBottom: 24 }}>
        <div className="stat-icon blue"><Activity size={22} /></div>
        <div className="stat-content"><h3>{activities.length}</h3><p>Total Activities</p></div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div> : activities.length === 0 ? (
        <div className="glass-card no-hover"><div className="empty-state"><div className="empty-icon">📋</div><h3>No activities yet</h3></div></div>
      ) : (
        <div className="glass-card no-hover animate-in">
          {activities.map((act, i) => {
            const c = getColor(act.type);
            return (
              <div key={act.id} style={{
                display: 'flex', gap: 14, padding: '14px 16px',
                borderBottom: i < activities.length - 1 ? '1px solid var(--border-primary)' : 'none',
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: c.color,
                }}>
                  {getIcon(act.type)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{act.title}</span>
                    <span className={`badge ${roleBadge(act.user.role)}`} style={{ fontSize: 10 }}>{act.user.role}</span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{act.message}</p>
                  <div style={{ display: 'flex', gap: 12, marginTop: 4, fontSize: 11, color: 'var(--text-tertiary)' }}>
                    <span>For: {act.user.name}</span>
                    <span>{new Date(act.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
