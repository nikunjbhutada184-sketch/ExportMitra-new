'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus, Send, X, AlertTriangle, Info, CheckCircle2, Bell,
  Loader2, Trash2, Filter, Globe, Factory, Tag,
} from 'lucide-react';

interface UpdateItem {
  id: string; title: string; description: string; impact: string | null;
  suggestedAction: string | null; category: string; priority: string;
  industry: string | null; country: string | null; product: string | null; createdAt: string;
  createdBy: { name: string; role: string } | null;
}

const CATEGORIES = ['law', 'compliance', 'market', 'general'];
const PRIORITIES = ['low', 'medium', 'high'];
const INDUSTRIES = ['msme', 'agriculture', 'food', 'pharma', 'chemicals', 'electronics', 'textiles'];
const COUNTRIES = ['India', 'UAE', 'USA', 'UK', 'Germany', 'Japan', 'Singapore', 'Australia'];

const categoryColor = (c: string) => {
  switch (c) { case 'law': return 'badge-error'; case 'compliance': return 'badge-warning'; case 'market': return 'badge-info'; default: return 'badge-success'; }
};
const priorityColor = (p: string) => {
  switch (p) { case 'high': return 'badge-error'; case 'medium': return 'badge-warning'; default: return 'badge-info'; }
};
const priorityGlow = (p: string) => {
  switch (p) { case 'high': return '1px solid rgba(239,68,68,0.3)'; case 'medium': return '1px solid rgba(245,158,11,0.3)'; default: return '1px solid var(--border-primary)'; }
};

export default function AdminUpdatesPage() {
  const [updates, setUpdates] = useState<UpdateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  const [form, setForm] = useState({
    title: '', description: '', impact: '', suggestedAction: '',
    category: 'general', priority: 'medium', industry: '', country: '', product: '',
  });

  useEffect(() => { loadUpdates(); }, []);

  const loadUpdates = () => {
    fetch('/api/updates').then(r => r.json()).then(d => { setUpdates(d.updates || []); setLoading(false); }).catch(() => setLoading(false));
  };

  const handleSubmit = async () => {
    if (!form.title || !form.description) return;
    setSubmitting(true);
    const res = await fetch('/api/updates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMessage({ type: 'success', text: `Update "${form.title}" published${form.priority === 'high' ? ' — all users notified!' : ''}` });
      setForm({ title: '', description: '', impact: '', suggestedAction: '', category: 'general', priority: 'medium', industry: '', country: '', product: '' });
      setShowForm(false);
      loadUpdates();
      setTimeout(() => setMessage(null), 5000);
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/updates?id=${id}`, { method: 'DELETE' });
    if (res.ok) { setUpdates(prev => prev.filter(u => u.id !== id)); setMessage({ type: 'success', text: 'Update deleted' }); setTimeout(() => setMessage(null), 3000); }
  };

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Manage Updates</h1>
            <p>Create and manage regulatory updates visible to users and Consultants</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Create Update
          </button>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${message.type} animate-in`} style={{ marginBottom: 20 }}>
          <CheckCircle2 size={16} /> {message.text}
        </div>
      )}

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in"><div className="stat-icon teal"><Bell size={22} /></div><div className="stat-content"><h3>{updates.length}</h3><p>Total Updates</p></div></div>
        <div className="glass-card stat-card animate-in animate-in-delay-1"><div className="stat-icon amber"><AlertTriangle size={22} /></div><div className="stat-content"><h3>{updates.filter(u => u.priority === 'high').length}</h3><p>High Priority</p></div></div>
        <div className="glass-card stat-card animate-in animate-in-delay-2"><div className="stat-icon blue"><Info size={22} /></div><div className="stat-content"><h3>{updates.filter(u => u.category === 'law').length}</h3><p>Law Updates</p></div></div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div> : updates.length === 0 ? (
        <div className="glass-card no-hover"><div className="empty-state"><div className="empty-icon">📢</div><h3>No updates yet</h3><p>Create your first update to notify users and Consultants</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {updates.map((u, i) => (
            <div key={u.id} className={`glass-card no-hover animate-in animate-in-delay-${Math.min(i, 3)}`}
              style={{ borderLeft: priorityGlow(u.priority) }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600 }}>{u.title}</h3>
                    <span className={`badge ${categoryColor(u.category)}`}>{u.category}</span>
                    <span className={`badge ${priorityColor(u.priority)}`}>{u.priority}</span>
                    {u.industry && <span className="badge badge-info" style={{ fontSize: 10 }}>🏭 {u.industry}</span>}
                    {u.country && <span className="badge badge-info" style={{ fontSize: 10 }}>🌍 {u.country}</span>}
                    {u.product && <span className="badge badge-info" style={{ fontSize: 10 }}>📦 {u.product}</span>}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{u.description}</p>
                  {u.impact && <p style={{ fontSize: 12, color: 'var(--status-warning)', marginTop: 6 }}>⚡ Impact: {u.impact}</p>}
                  {u.suggestedAction && <p style={{ fontSize: 12, color: 'var(--accent-primary)', marginTop: 4 }}>✅ Action: {u.suggestedAction}</p>}
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 8 }}>
                    {new Date(u.createdAt).toLocaleString()} — by {u.createdBy?.name || 'Admin'}
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(u.id)} title="Delete">
                  <Trash2 size={14} style={{ color: 'var(--status-error)' }} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE UPDATE MODAL */}
      {showForm && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="modal-content" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h2>Create New Update</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={16} /></button>
            </div>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" placeholder="e.g. New GST filing deadline" value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={form.category}
                  onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input" value={form.priority}
                  onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Affected Industry <span style={{ color: 'var(--text-tertiary)' }}>(optional)</span></label>
                <select className="form-input" value={form.industry}
                  onChange={e => setForm(p => ({ ...p, industry: e.target.value }))}>
                  <option value="">All Industries</option>
                  {INDUSTRIES.map(i => <option key={i} value={i}>{i.charAt(0).toUpperCase() + i.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Affected Country <span style={{ color: 'var(--text-tertiary)' }}>(optional)</span></label>
                <select className="form-input" value={form.country}
                  onChange={e => setForm(p => ({ ...p, country: e.target.value }))}>
                  <option value="">All Countries</option>
                  {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Related Product <span style={{ color: 'var(--text-tertiary)' }}>(optional)</span></label>
              <input className="form-input" placeholder="e.g. Rice, Leather bags, Software" value={form.product}
                onChange={e => setForm(p => ({ ...p, product: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea className="form-textarea" rows={3} placeholder="Detailed description of the update..."
                value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Impact <span style={{ color: 'var(--text-tertiary)' }}>(How it affects business)</span></label>
              <textarea className="form-textarea" rows={2} placeholder="e.g. Exporters shipping to EU must..."
                value={form.impact} onChange={e => setForm(p => ({ ...p, impact: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Suggested Action</label>
              <textarea className="form-textarea" rows={2} placeholder="e.g. Update your GST filing..."
                value={form.suggestedAction} onChange={e => setForm(p => ({ ...p, suggestedAction: e.target.value }))} />
            </div>
            {form.priority === 'high' && (
              <div className="alert alert-warning" style={{ marginBottom: 16 }}>
                <AlertTriangle size={14} /> High priority updates will notify all users and Consultants immediately.
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}
                disabled={!form.title || !form.description || submitting}>
                {submitting ? <Loader2 size={14} className="spin" /> : <Send size={14} />}
                Publish Update
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
