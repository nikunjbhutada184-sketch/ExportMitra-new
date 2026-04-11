'use client';

import React, { useEffect, useState } from 'react';
import { Users, Building2, FileText, CheckCircle2, Clock, AlertTriangle, Upload } from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ totalUsers: 0, totalCAs: 0, activeRequests: 0, pendingDocs: 0, completedCases: 0, recentUploads: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin?section=dashboard')
      .then(r => r.json())
      .then(data => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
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
    </>
  );
}
