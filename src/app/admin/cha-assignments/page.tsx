'use client';

import React, { useEffect, useState } from 'react';
import { Anchor, Ship, Plane, Navigation, User, Building2, Calendar, Package, MapPin, Loader2 } from 'lucide-react';

interface CHAAssignment {
  id: string;
  chaName: string;
  chaEmail: string | null;
  chaPhone: string | null;
  chaFees: string | null;
  shippingMode: string;
  routeOrigin: string;
  routeDestination: string;
  estDays: number | null;
  costPerKg: number | null;
  totalCost: number | null;
  destCountry: string | null;
  productType: string | null;
  weight: number | null;
  shipDateFrom: string | null;
  shipDateTo: string | null;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    company: string | null;
    phone: string | null;
  };
}

export default function AdminCHAAssignmentsPage() {
  const [assignments, setAssignments] = useState<CHAAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/cha-assignments')
      .then((r) => r.json())
      .then((data) => {
        setAssignments(data.assignments || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const getModeIcon = (mode: string) => {
    const m = mode.toLowerCase();
    if (m.includes('sea')) return <Ship size={14} />;
    if (m.includes('air')) return <Plane size={14} />;
    return <Navigation size={14} />;
  };

  const getModeBadge = (mode: string) => {
    const m = mode.toLowerCase();
    if (m.includes('sea')) return { bg: 'rgba(0,180,216,0.15)', color: '#00b4d8' };
    if (m.includes('air')) return { bg: 'rgba(239,68,68,0.15)', color: '#ef4444' };
    return { bg: 'rgba(167,139,250,0.15)', color: '#a78bfa' };
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'assigned': return { cls: 'badge-info', label: 'Assigned' };
      case 'in-progress': return { cls: 'badge-warning', label: 'In Progress' };
      case 'completed': return { cls: 'badge-success', label: 'Completed' };
      default: return { cls: 'badge-info', label: status };
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', marginBottom: 12 }} />
        <p>Loading CHA assignments...</p>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Anchor size={28} style={{ color: 'var(--accent-primary)' }} /> CHA Assignments
        </h1>
        <p>View all Custom House Agent assignments made by users</p>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in">
          <div className="stat-icon teal"><Anchor size={20} /></div>
          <div className="stat-content"><h3>{assignments.length}</h3><p>Total Assignments</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-1">
          <div className="stat-icon blue"><Ship size={20} /></div>
          <div className="stat-content"><h3>{assignments.filter(a => a.status === 'assigned').length}</h3><p>Active</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-2">
          <div className="stat-icon purple"><User size={20} /></div>
          <div className="stat-content"><h3>{new Set(assignments.map(a => a.user.id)).size}</h3><p>Users</p></div>
        </div>
      </div>

      {assignments.length === 0 ? (
        <div className="glass-card no-hover animate-in">
          <div className="empty-state">
            <div className="empty-icon">⚓</div>
            <h3>No CHA assignments yet</h3>
            <p>When users assign Custom House Agents from the Logistics page, they will appear here.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {assignments.map((a) => {
            const modeColor = getModeBadge(a.shippingMode);
            const statusBadge = getStatusBadge(a.status);
            return (
              <div key={a.id} className="glass-card no-hover animate-in" style={{ padding: 0 }}>
                {/* Header */}
                <div style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--border-primary)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                    }}>
                      <User size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{a.user.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {a.user.email} {a.user.company && <>• {a.user.company}</>}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`badge ${statusBadge.cls}`}>{statusBadge.label}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                      {new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                  {/* CHA Info */}
                  <div>
                    <div style={{ fontSize: 11, textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 6 }}>
                      Assigned CHA
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{a.chaName}</div>
                    {a.chaPhone && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>📞 {a.chaPhone}</div>}
                    {a.chaEmail && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>📧 {a.chaEmail}</div>}
                    {a.chaFees && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>💰 {a.chaFees}</div>}
                  </div>

                  {/* Route Info */}
                  <div>
                    <div style={{ fontSize: 11, textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 6 }}>
                      Shipping Route
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        background: modeColor.bg, color: modeColor.color,
                        padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                      }}>
                        {getModeIcon(a.shippingMode)} {a.shippingMode}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{a.routeOrigin} → {a.routeDestination}</div>
                    {a.estDays && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>⏱ {a.estDays} days</div>}
                    {a.costPerKg && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>₹{a.costPerKg}/kg (Total: ₹{a.totalCost?.toLocaleString()})</div>}
                  </div>

                  {/* Shipment Details */}
                  <div>
                    <div style={{ fontSize: 11, textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 6 }}>
                      Shipment Details
                    </div>
                    {a.destCountry && (
                      <div style={{ fontSize: 13, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={12} style={{ color: 'var(--accent-primary)' }} /> {a.destCountry}
                      </div>
                    )}
                    {a.productType && (
                      <div style={{ fontSize: 13, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Package size={12} style={{ color: 'var(--accent-primary)' }} /> {a.productType}
                      </div>
                    )}
                    {a.weight && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>📦 {a.weight} kg</div>}
                    {a.shipDateFrom && a.shipDateTo && (
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={11} />
                        {new Date(a.shipDateFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {new Date(a.shipDateTo).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    )}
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
