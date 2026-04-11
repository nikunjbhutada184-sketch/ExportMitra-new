'use client';

import React, { useState, useEffect } from 'react';
import {
  Bell, AlertTriangle, Info, CheckCircle2, Calendar, ExternalLink,
  Filter, Globe, Factory, Zap,
} from 'lucide-react';

interface UpdateItem {
  id: string; title: string; description: string; impact: string | null;
  suggestedAction: string | null; category: string; priority: string;
  industry: string | null; country: string | null; product: string | null; createdAt: string;
  createdBy: { name: string; role: string } | null;
}

const categoryIcon = (cat: string) => {
  switch (cat) {
    case 'law': return <AlertTriangle size={18} />;
    case 'compliance': return <CheckCircle2 size={18} />;
    case 'market': return <ExternalLink size={18} />;
    default: return <Info size={18} />;
  }
};
const priorityBadge = (p: string) => {
  switch (p) { case 'high': return 'badge-error'; case 'medium': return 'badge-warning'; default: return 'badge-info'; }
};
const categoryBadge = (c: string) => {
  switch (c) { case 'law': return 'badge-error'; case 'compliance': return 'badge-warning'; case 'market': return 'badge-info'; default: return 'badge-success'; }
};
const priorityBorder = (p: string) => {
  switch (p) {
    case 'high': return { borderLeft: '4px solid var(--status-error)' };
    case 'medium': return { borderLeft: '4px solid var(--status-warning)' };
    default: return { borderLeft: '4px solid var(--status-info)' };
  }
};

export default function UpdatesPage() {
  const [updates, setUpdates] = useState<UpdateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [userProfile, setUserProfile] = useState({ countries: [] as string[], products: [] as string[] });
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    // Get user info and profile for auto-filtering
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.user) setUserRole(d.user.role || '');
    });
    fetch('/api/profile').then(r => r.json()).then(d => {
      if (d.profile) {
        const p: any = { countries: [], products: [] };
        if (d.profile.targetCountries) {
          p.countries = d.profile.targetCountries.split(',').map((c: string) => c.trim()).filter(Boolean);
        }
        if (d.profile.exportProducts) {
          try {
            const parsed = JSON.parse(d.profile.exportProducts);
            p.products = parsed.map((item: any) => item.name).filter(Boolean);
          } catch {}
        }
        setUserProfile(p);
      }
    });
    loadUpdates();
  }, []);

  const loadUpdates = () => {
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('category', filter);
    fetch(`/api/updates?${params.toString()}`)
      .then(r => r.json())
      .then(d => { setUpdates(d.updates || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadUpdates(); }, [filter]);

  // Client-side filters
  let filtered = updates;
  if (countryFilter !== 'all') {
    filtered = filtered.filter(u => !u.country || u.country.toLowerCase().includes(countryFilter.toLowerCase()));
  }
  if (productFilter !== 'all') {
    filtered = filtered.filter(u => !u.product || u.product.toLowerCase().includes(productFilter.toLowerCase()));
  }

  const highPriority = filtered.find(u => u.priority === 'high');

  return (
    <>
      <div className="page-header">
        <h1>Regulatory Updates</h1>
        <p>Stay informed about the latest export regulations and policy changes</p>
      </div>

      {/* Critical Alert Banner */}
      {highPriority && (
        <div className="alert alert-warning animate-in" style={{ marginBottom: 24 }}>
          <AlertTriangle size={18} />
          <div>
            <strong>⚠️ {highPriority.title}</strong>
            <p style={{ fontSize: 12, marginTop: 4, opacity: 0.9 }}>{highPriority.description.substring(0, 150)}...</p>
          </div>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="tabs" style={{ marginBottom: 16 }}>
        {[
          { key: 'all', label: 'All Updates' },
          { key: 'law', label: '⚖️ Law' },
          { key: 'compliance', label: '✅ Compliance' },
          { key: 'market', label: '📊 Market' },
          { key: 'general', label: '📌 General' },
        ].map(tab => (
          <button key={tab.key} className={`tab ${filter === tab.key ? 'active' : ''}`}
            onClick={() => setFilter(tab.key)}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Country + Product Filters */}
      {userRole !== 'ca' && userRole !== 'admin' && (
        <div className="glass-card no-hover animate-in" style={{ padding: '12px 16px', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <Filter size={16} style={{ color: 'var(--text-secondary)' }} />
            <select className="form-input" style={{ maxWidth: 200, padding: '6px 10px', fontSize: 13 }}
              value={countryFilter} onChange={e => setCountryFilter(e.target.value)}>
              <option value="all">All Countries</option>
              {userProfile.countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="form-input" style={{ maxWidth: 200, padding: '6px 10px', fontSize: 13 }}
              value={productFilter} onChange={e => setProductFilter(e.target.value)}>
              <option value="all">All Products</option>
              {userProfile.products.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <span style={{ fontSize: 12, color: 'var(--text-tertiary)', marginLeft: 'auto' }}>{filtered.length} update{filtered.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      )}

      {/* Updates List */}
      {loading ? <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div> : filtered.length === 0 ? (
        <div className="glass-card no-hover"><div className="empty-state"><div className="empty-icon">📰</div><h3>No updates found</h3><p>Try adjusting your filters</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map((update, i) => (
            <div key={update.id} className={`glass-card no-hover animate-in animate-in-delay-${Math.min(i, 4)}`}
              style={{ ...priorityBorder(update.priority) }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <div className={`stat-icon ${update.priority === 'high' ? 'amber' : 'teal'}`}
                  style={{ width: 42, height: 42, flexShrink: 0 }}>
                  {categoryIcon(update.category)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, flex: 1 }}>{update.title}</h3>
                    <span className={`badge ${priorityBadge(update.priority)}`}>{update.priority}</span>
                    <span className={`badge ${categoryBadge(update.category)}`}>{update.category}</span>
                    {update.industry && <span className="badge badge-info" style={{ fontSize: 10 }}>🏭 {update.industry}</span>}
                    {update.country && <span className="badge badge-info" style={{ fontSize: 10 }}>🌍 {update.country}</span>}
                    {update.product && <span className="badge badge-info" style={{ fontSize: 10 }}>📦 {update.product}</span>}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
                    {update.description}
                  </p>
                  {update.impact && (
                    <div style={{
                      padding: '10px 14px', background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-md)',
                      border: '1px solid rgba(245,158,11,0.2)', marginBottom: 8,
                    }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--status-warning)', marginBottom: 2 }}>⚡ Impact</div>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{update.impact}</p>
                    </div>
                  )}
                  {update.suggestedAction && (
                    <div style={{
                      padding: '10px 14px', background: 'rgba(0,180,216,0.08)', borderRadius: 'var(--radius-md)',
                      border: '1px solid rgba(0,180,216,0.2)', marginBottom: 8,
                    }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-primary)', marginBottom: 2 }}>✅ Suggested Action</div>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{update.suggestedAction}</p>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-tertiary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={12} /> {new Date(update.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    {update.createdBy && <span>Published by {update.createdBy.name}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
