'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, AlertTriangle, Send, Info, Sparkles, Loader2, Download, Plus, Calendar, Bell, X, RotateCcw, Ship } from 'lucide-react';
import ProfileGate from '@/components/layout/ProfileGate';
import ShippingRecommendationModal from '@/components/shipping/ShippingRecommendationModal';

interface ChecklistItem {
  id: string;
  category: string;
  checklistType: string;
  title: string;
  description: string;
  completed: boolean;
  docStatus: string;
  priority: string;
  linkedDocType: string | null;
}

interface Reminder {
  id: string;
  documentName: string;
  expiryDate: string;
  note: string | null;
  source: string;
  status: string;
}

const STATUS_CONFIG: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
  available:          { label: 'Completed',           cls: 'badge-success',  icon: <CheckCircle2 size={12} /> },
  completed:          { label: 'Completed',           cls: 'badge-success',  icon: <CheckCircle2 size={12} /> },
  missing:            { label: 'Pending',             cls: 'badge-warning',  icon: <Clock size={12} /> },
  requested:          { label: 'Requested',           cls: 'badge-pending',  icon: <Send size={12} /> },
  'raw-docs-pending': { label: 'In Progress',         cls: 'badge-info',     icon: <Clock size={12} /> },
  'raw-docs-uploaded':{ label: 'In Progress',         cls: 'badge-info',     icon: <Clock size={12} /> },
  'in-processing':    { label: 'In Progress',         cls: 'badge-pending',  icon: <Clock size={12} /> },
  'final-uploaded':   { label: 'Completed',           cls: 'badge-success',  icon: <Download size={12} /> },
};

export default function CompliancePage() {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  const [requesting, setRequesting] = useState<string | null>(null);
  const [markingHave, setMarkingHave] = useState<string | null>(null);
  const [resetting, setResetting] = useState<string | null>(null);
  
  // Shipping feature
  const [showShippingModal, setShowShippingModal] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);

  // Reminders state
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [reminderForm, setReminderForm] = useState({ documentName: '', expiryDate: '', note: '' });
  const [savingReminder, setSavingReminder] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/checklist').then((r) => r.json()),
      fetch('/api/reminders').then((r) => r.json()),
      fetch('/api/profile').then((r) => r.json()),
    ])
      .then(([checklistData, reminderData, profileRes]) => {
        setItems(checklistData.items || []);
        setReminders(reminderData.reminders || []);
        setProfileData(profileRes.profile || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const totalItems = items.length;
  const completedItems = items.filter((i) => ['available', 'completed', 'final-uploaded'].includes(i.docStatus)).length;
  const percent = totalItems ? Math.round((completedItems / totalItems) * 100) : 0;
  const allComplete = totalItems > 0 && completedItems === totalItems;

  const handleMarkHave = async (item: ChecklistItem) => {
    setMarkingHave(item.id);
    const res = await fetch('/api/checklist', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, docStatus: 'available', completed: true }),
    });
    if (res.ok) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, docStatus: 'available', completed: true } : i));
      setMessage({ type: 'success', text: `Marked as available: ${item.title}` });
      setTimeout(() => setMessage(null), 3000);
    }
    setMarkingHave(null);
  };

  const handleRequestCA = async (item: ChecklistItem) => {
    setRequesting(item.id);
    const res = await fetch('/api/document-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        documentType: item.linkedDocType || item.title,
        documentName: item.title,
        checklistItemId: item.id,
      }),
    });
    if (res.ok) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, docStatus: 'requested' } : i));
      setMessage({ type: 'success', text: `Request sent to CA for: ${item.title}` });
      setTimeout(() => setMessage(null), 4000);
    }
    setRequesting(null);
  };

  const handleUncheck = async (item: ChecklistItem) => {
    setResetting(item.id);
    const res = await fetch('/api/checklist', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, docStatus: 'missing', completed: false }),
    });
    if (res.ok) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, docStatus: 'missing', completed: false } : i));
      setMessage({ type: 'success', text: `Reset: ${item.title}` });
      setTimeout(() => setMessage(null), 3000);
    }
    setResetting(null);
  };

  const handleSaveReminder = async () => {
    if (!reminderForm.documentName || !reminderForm.expiryDate) return;
    setSavingReminder(true);
    const res = await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reminderForm),
    });
    if (res.ok) {
      const data = await res.json();
      setReminders(prev => [...prev, data.reminder]);
      setReminderForm({ documentName: '', expiryDate: '', note: '' });
      setShowReminderForm(false);
      setMessage({ type: 'success', text: 'Reminder added successfully' });
      setTimeout(() => setMessage(null), 3000);
    }
    setSavingReminder(false);
  };

  const handleDeleteReminder = async (id: string) => {
    await fetch(`/api/reminders?id=${id}`, { method: 'DELETE' });
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const statusBadge = (status: string) => STATUS_CONFIG[status] || STATUS_CONFIG.missing;

  const statusIcon = (status: string) => {
    if (['available', 'completed', 'final-uploaded'].includes(status))
      return { bg: 'rgba(6,214,160,0.15)', color: 'var(--status-success)', icon: <CheckCircle2 size={18} /> };
    if (['raw-docs-pending', 'raw-docs-uploaded', 'in-processing'].includes(status))
      return { bg: 'rgba(0,180,216,0.15)', color: 'var(--status-info)', icon: <Loader2 size={18} /> };
    if (status === 'requested')
      return { bg: 'rgba(167,139,250,0.15)', color: 'var(--status-pending)', icon: <Clock size={18} /> };
    return { bg: 'rgba(245,158,11,0.15)', color: 'var(--status-warning)', icon: <Clock size={18} /> };
  };

  const reminderStatusColor = (status: string) => {
    switch (status) {
      case 'expired': return { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', color: '#ef4444', label: '🔴 Expired' };
      case 'expiring-soon': return { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', color: '#f59e0b', label: '🟡 Expiring Soon' };
      default: return { bg: 'rgba(6,214,160,0.12)', border: 'rgba(6,214,160,0.3)', color: '#06d6a0', label: '🟢 Active' };
    }
  };

  const renderDocumentItem = (item: ChecklistItem) => {
    const sb = statusBadge(item.docStatus);
    const si = statusIcon(item.docStatus);
    const isMissing = item.docStatus === 'missing';
    const isRequested = item.docStatus === 'requested';
    const isInProgress = ['raw-docs-pending', 'raw-docs-uploaded', 'in-processing'].includes(item.docStatus);
    const hasAction = !isMissing; // User has selected some action

    return (
      <div key={item.id} style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border-primary)',
        transition: 'background 0.15s',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%', flexShrink: 0, marginTop: 2,
            background: si.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: si.color,
          }}>
            {si.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
              <h4 style={{ fontSize: 15, fontWeight: 600 }}>{item.title}</h4>
              <span className={`badge ${sb.cls}`} style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                {sb.icon} {sb.label}
              </span>
            </div>
            {item.description && (
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 10 }}>{item.description}</p>
            )}

            {/* Two actions: "I already have" and "Request Consultant" — shown when missing */}
            {isMissing && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleMarkHave(item)}
                  disabled={markingHave === item.id}
                  style={{ fontSize: 13 }}
                >
                  {markingHave === item.id ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <CheckCircle2 size={13} />}
                  {markingHave === item.id ? 'Saving...' : '✅ I already have'}
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => handleRequestCA(item)}
                  disabled={requesting === item.id}
                  style={{ fontSize: 13 }}
                >
                  {requesting === item.id ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={13} />}
                  {requesting === item.id ? 'Sending...' : '📩 Request Consultant'}
                </button>
              </div>
            )}

            {/* Status messages for non-missing states */}
            {isRequested && (
              <div style={{ fontSize: 12, color: 'var(--status-pending)', fontStyle: 'italic' }}>
                ⏳ Requested from Consultant — awaiting response
              </div>
            )}
            {isInProgress && (
              <div style={{ fontSize: 12, color: 'var(--status-info)' }}>
                ⚙️ Consultant is processing your document
              </div>
            )}

            {/* Uncheck/Reset button — shown when user has selected any action */}
            {hasAction && (
              <div style={{ marginTop: 8 }}>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleUncheck(item)}
                  disabled={resetting === item.id}
                  style={{
                    fontSize: 12, color: 'var(--status-error)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    gap: 4,
                  }}
                >
                  {resetting === item.id ? (
                    <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
                  ) : (
                    <RotateCcw size={12} />
                  )}
                  {resetting === item.id ? 'Resetting...' : '❌ Uncheck / Reset'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <ProfileGate>
      <div className="page-header">
        <h1>Compliance Checklist</h1>
        <p>Your personalized export compliance requirements</p>
      </div>

      {/* Export Ready Banner */}
      {allComplete && (
        <div className="animate-in" style={{
          background: 'linear-gradient(135deg, rgba(6,214,160,0.15), rgba(0,180,216,0.15))',
          border: '1px solid var(--accent-primary)', borderRadius: 'var(--radius-lg)',
          padding: '24px 28px', marginBottom: 24, textAlign: 'center',
        }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🎉</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6, color: 'var(--accent-primary)' }}>
            Now you are Ready to Export!
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            All your compliance documents are complete. You can now begin your export operations.
          </p>
        </div>
      )}

      {/* Shipping Feature Call-to-Action (Always visible for testing) */}
      <div className="glass-card animate-in" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', background: 'linear-gradient(135deg, rgba(167,139,250,0.1), rgba(0,180,216,0.1))' }}>
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Ship size={20} style={{ color: 'var(--accent-primary)' }} /> Shipping Logistics
          </h3>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>Get AI-powered shipping recommendations based on your profile.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowShippingModal(true)} style={{ padding: '10px 20px', whiteSpace: 'nowrap' }}>
          Get Recommendations
        </button>
      </div>

      {message && (
        <div className={`alert alert-${message.type} animate-in`} style={{ marginBottom: 20 }}>
          {message.type === 'success' ? <CheckCircle2 size={16} /> : <Info size={16} />} {message.text}
        </div>
      )}

      {/* Progress Overview */}
      <div className="glass-card no-hover animate-in" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 600 }}>Overall Compliance Progress</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              {completedItems} of {totalItems} documents ready &bull; {items.filter(i => i.docStatus === 'missing').length} pending
            </p>
          </div>
          <span style={{ fontSize: 32, fontWeight: 700, color: 'var(--accent-primary)' }}>{percent}%</span>
        </div>
        <div className="progress-bar" style={{ height: 12 }}>
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in">
          <div className="stat-icon teal"><CheckCircle2 size={20} /></div>
          <div className="stat-content"><h3>{completedItems}</h3><p>Completed</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-1">
          <div className="stat-icon amber"><Clock size={20} /></div>
          <div className="stat-content"><h3>{items.filter(i => i.docStatus === 'missing').length}</h3><p>Pending</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-2">
          <div className="stat-icon purple"><Send size={20} /></div>
          <div className="stat-content"><h3>{items.filter(i => ['requested','raw-docs-pending','raw-docs-uploaded','in-processing'].includes(i.docStatus)).length}</h3><p>Requested</p></div>
        </div>
      </div>

      {/* Section 1: Common Documents */}
      {loading ? (
        <div className="glass-card no-hover animate-in" style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>
          Loading checklist...
        </div>
      ) : items.length === 0 ? (
        <div className="glass-card no-hover animate-in">
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No compliance items yet</h3>
            <p>Complete your profile to generate your personalized checklist</p>
          </div>
        </div>
      ) : (
        <div className="glass-card no-hover animate-in" style={{ marginBottom: 24 }}>
          <div style={{ padding: '20px 20px 8px', borderBottom: '1px solid var(--border-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Sparkles size={14} style={{ color: 'var(--bg-primary)' }} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Export Documents</h3>
              <span className="badge badge-info" style={{ fontSize: 11 }}>{items.length} items</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 38, marginBottom: 12 }}>
              Your required compliance requirements
            </p>
          </div>
          {items.map(renderDocumentItem)}
        </div>
      )}

      {/* ====== DOCUMENT REMINDERS SECTION ====== */}
      <div className="glass-card no-hover animate-in" style={{ marginBottom: 24 }}>
        <div style={{ padding: '20px 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 'var(--radius-sm)',
              background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Bell size={14} style={{ color: '#fff' }} />
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Document Reminders</h3>
            {reminders.length > 0 && (
              <span className="badge badge-warning" style={{ fontSize: 11 }}>{reminders.filter(r => r.status !== 'active').length} alerts</span>
            )}
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowReminderForm(!showReminderForm)}
            style={{ fontSize: 12, gap: 4 }}>
            {showReminderForm ? <X size={13} /> : <Plus size={13} />}
            {showReminderForm ? 'Cancel' : 'Add Reminder'}
          </button>
        </div>

        {/* Add Reminder Form */}
        {showReminderForm && (
          <div className="animate-in" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)', background: 'rgba(245, 158, 11, 0.04)' }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: 2, minWidth: 180 }}>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6, color: 'var(--text-secondary)' }}>Document Name *</label>
                <input className="form-input" placeholder="e.g., GST Registration"
                  value={reminderForm.documentName}
                  onChange={e => setReminderForm(p => ({ ...p, documentName: e.target.value }))}
                  style={{ fontSize: 13 }}
                />
              </div>
              <div style={{ flex: 1, minWidth: 150 }}>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6, color: 'var(--text-secondary)' }}>Expiry Date *</label>
                <input className="form-input" type="date"
                  value={reminderForm.expiryDate}
                  onChange={e => setReminderForm(p => ({ ...p, expiryDate: e.target.value }))}
                  style={{ fontSize: 13 }}
                />
              </div>
              <div style={{ flex: 2, minWidth: 180 }}>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6, color: 'var(--text-secondary)' }}>Note (optional)</label>
                <input className="form-input" placeholder="Optional note..."
                  value={reminderForm.note}
                  onChange={e => setReminderForm(p => ({ ...p, note: e.target.value }))}
                  style={{ fontSize: 13 }}
                />
              </div>
              <button className="btn btn-primary btn-sm" onClick={handleSaveReminder}
                disabled={savingReminder || !reminderForm.documentName || !reminderForm.expiryDate}
                style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                {savingReminder ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={13} />}
                Save
              </button>
            </div>
          </div>
        )}

        {/* Reminder List */}
        {reminders.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
            <Calendar size={28} style={{ marginBottom: 8, opacity: 0.5 }} />
            <p>No document reminders yet.</p>
            <p style={{ fontSize: 12, marginTop: 4 }}>Add reminders to track document expiry dates.</p>
          </div>
        ) : (
          <div>
            {reminders.map((r) => {
              const sc = reminderStatusColor(r.status);
              return (
                <div key={r.id} style={{
                  padding: '14px 20px', borderBottom: '1px solid var(--border-primary)',
                  display: 'flex', alignItems: 'center', gap: 14,
                  background: sc.bg,
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                    background: sc.bg, border: `1px solid ${sc.border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Calendar size={14} style={{ color: sc.color }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{r.documentName}</span>
                      <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 999, background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color, fontWeight: 600 }}>
                        {sc.label}
                      </span>
                      {r.source === 'auto' && (
                        <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 999, background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}>
                          Auto
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Expires: {new Date(r.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {r.note && <span> &bull; {r.note}</span>}
                    </div>
                  </div>
                  {r.source === 'manual' && (
                    <button onClick={() => handleDeleteReminder(r.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: 4 }}>
                      <X size={16} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ShippingRecommendationModal 
        isOpen={showShippingModal} 
        onClose={() => setShowShippingModal(false)} 
        profile={profileData} 
      />
    </ProfileGate>
  );
}
