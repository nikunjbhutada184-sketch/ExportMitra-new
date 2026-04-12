'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Upload, FileText, Download, CheckCircle2, Clock, AlertTriangle, File, X, Loader2, Plus, Calendar, Bell, FilePlus, Eye } from 'lucide-react';
import CreateDocuments from './CreateDocuments';

interface RawDocItem {
  id: string; name: string; description: string | null; status: string; fileUrl: string | null;
}

interface DocRequest {
  id: string; documentType: string; documentName: string; status: string;
  finalDocUrl: string | null; finalDocName: string | null;
  issueDate: string | null; expiryDate: string | null; remarks: string | null;
  rawDocItems: RawDocItem[];
  ca: { name: string; email: string } | null;
}

interface FinalDoc {
  id: string; name: string; type: string; status: string; fileUrl: string | null;
  issueDate: string | null; expiryDate: string | null; remarks: string | null;
  uploadedBy: { name: string; role: string } | null;
  createdAt: string;
}

interface Reminder {
  id: string;
  documentName: string;
  expiryDate: string;
  note: string | null;
  source: string;
  status: string;
}

export default function DocumentsPage() {
  const [requests, setRequests] = useState<DocRequest[]>([]);
  const [finalDocs, setFinalDocs] = useState<FinalDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState('create');
  const [uploading, setUploading] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Reminders state
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [reminderForm, setReminderForm] = useState({ documentName: '', expiryDate: '', note: '' });
  const [savingReminder, setSavingReminder] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    Promise.all([
      fetch('/api/document-requests').then(r => r.json()),
      fetch('/api/ca-documents').then(r => r.json()),
      fetch('/api/reminders').then(r => r.json()),
    ]).then(([reqData, docData, reminderData]) => {
      setRequests(reqData.requests || []);
      setFinalDocs(docData.documents || []);
      setReminders(reminderData.reminders || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const pendingRequests = requests.filter(r => ['raw-docs-pending'].includes(r.status));

  const handleFileUpload = async (itemId: string, requestId: string, file: File) => {
    setUploading(itemId);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) throw new Error('Upload failed');

      const res = await fetch('/api/raw-docs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemId, fileUrl: uploadData.fileUrl, fileName: uploadData.fileName }),
      });
      if (res.ok) {
        const data = await res.json();
        setRequests(prev => prev.map(req => {
          if (req.id !== requestId) return req;
          return {
            ...req,
            rawDocItems: req.rawDocItems.map(item =>
              item.id === itemId ? { ...item, status: 'uploaded', fileUrl: uploadData.fileUrl } : item
            ),
            status: data.allUploaded ? 'raw-docs-uploaded' : req.status,
          };
        }));
        setMessage({ type: 'success', text: data.allUploaded ? 'All raw documents uploaded! Consultant has been notified.' : `${file.name} uploaded successfully!` });
        setTimeout(() => setMessage(null), 4000);
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Upload failed. Please try again.' });
      setTimeout(() => setMessage(null), 4000);
    }
    setUploading(null);
  };

  const triggerFileInput = (itemId: string) => {
    fileInputRefs.current[itemId]?.click();
  };

  // ===== Reminder Handlers =====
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

  const reminderStatusColor = (status: string) => {
    switch (status) {
      case 'expired': return { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', color: '#ef4444', label: '🔴 Expired' };
      case 'expiring-soon': return { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', color: '#f59e0b', label: '🟡 Expiring Soon' };
      default: return { bg: 'rgba(6,214,160,0.12)', border: 'rgba(6,214,160,0.3)', color: '#06d6a0', label: '🟢 Active' };
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div>;

  return (
    <>
      <div className="page-header">
        <h1>Documents</h1>
        <p>Upload raw documents requested by your Consultant and download completed certificates</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type} animate-in`} style={{ marginBottom: 20 }}>
          <CheckCircle2 size={16} /> {message.text}
        </div>
      )}

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in">
          <div className="stat-icon amber"><Upload size={22} /></div>
          <div className="stat-content"><h3>{pendingRequests.length}</h3><p>Pending Uploads</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-1">
          <div className="stat-icon teal"><CheckCircle2 size={22} /></div>
          <div className="stat-content"><h3>{finalDocs.filter(d => d.status === 'verified').length}</h3><p>Final Docs Ready</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-2">
          <div className="stat-icon blue"><FileText size={22} /></div>
          <div className="stat-content"><h3>{requests.length}</h3><p>Total Requests</p></div>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'create' ? 'active' : ''}`} onClick={() => setActiveTab('create')}>
          📝 Create Documents
        </button>
        <button className={`tab ${activeTab === 'raw' ? 'active' : ''}`} onClick={() => setActiveTab('raw')}>
          📤 Raw Document Requests ({pendingRequests.length})
        </button>
        <button className={`tab ${activeTab === 'final' ? 'active' : ''}`} onClick={() => setActiveTab('final')}>
          📥 Final Documents ({finalDocs.length})
        </button>
      </div>

      {activeTab === 'create' ? (
        <CreateDocuments />
      ) : activeTab === 'raw' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {pendingRequests.length === 0 ? (
            <div className="glass-card no-hover">
              <div className="empty-state">
                <div className="empty-icon">📄</div>
                <h3>No pending raw document requests</h3>
                <p>When your Consultant requests raw documents, they&apos;ll appear here</p>
              </div>
            </div>
          ) : (
            pendingRequests.map((req) => {
              const uploaded = req.rawDocItems.filter(i => i.status === 'uploaded').length;
              const total = req.rawDocItems.length;
              return (
                <div key={req.id} className="glass-card no-hover animate-in">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>
                        Raw documents for: <span style={{ color: 'var(--accent-primary)' }}>{req.documentName}</span>
                      </h3>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                        Requested by {req.ca?.name || 'Consultant'} &bull; {uploaded}/{total} uploaded
                      </p>
                    </div>
                    <span className={`badge ${uploaded === total ? 'badge-success' : 'badge-warning'}`}>
                      {uploaded === total ? 'All Uploaded' : `${total - uploaded} Remaining`}
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 6, marginBottom: 16 }}>
                    <div className="progress-fill" style={{ width: `${total ? (uploaded / total) * 100 : 0}%` }} />
                  </div>
                  {req.rawDocItems.map((item) => (
                    <div key={item.id} style={{
                      display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px',
                      background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: 8,
                    }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                        background: item.status === 'uploaded' ? 'rgba(6,214,160,0.15)' : 'rgba(245,158,11,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: item.status === 'uploaded' ? 'var(--status-success)' : 'var(--status-warning)',
                      }}>
                        {item.status === 'uploaded' ? <CheckCircle2 size={16} /> : <Upload size={16} />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{item.name}</div>
                        {item.description && <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{item.description}</div>}
                        {item.fileUrl && <div style={{ fontSize: 11, color: 'var(--status-success)', marginTop: 2 }}>✓ Uploaded</div>}
                      </div>
                      {item.status === 'pending' ? (
                        <>
                          <input
                            type="file"
                            ref={(el) => { fileInputRefs.current[item.id] = el; }}
                            style={{ display: 'none' }}
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleFileUpload(item.id, req.id, f);
                            }}
                          />
                          <button className="btn btn-primary btn-sm" onClick={() => triggerFileInput(item.id)}
                            disabled={uploading === item.id}>
                            {uploading === item.id ? <Loader2 size={12} className="spin" /> : <Upload size={12} />}
                            {uploading === item.id ? 'Uploading...' : 'Upload'}
                          </button>
                        </>
                      ) : (
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <span className="badge badge-success"><CheckCircle2 size={10} /> Uploaded</span>
                          <button className="btn btn-ghost btn-sm" onClick={() => triggerFileInput(item.id + '_replace')}>
                            Re-upload
                          </button>
                          <input
                            type="file"
                            ref={(el) => { fileInputRefs.current[item.id + '_replace'] = el; }}
                            style={{ display: 'none' }}
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleFileUpload(item.id, req.id, f);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })
          )}

          {requests.filter(r => !['raw-docs-pending'].includes(r.status)).length > 0 && (
            <div className="glass-card no-hover animate-in" style={{ marginTop: 8 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>All Document Requests</h3>
              <table className="data-table">
                <thead><tr><th>Document</th><th>Status</th><th>Consultant</th></tr></thead>
                <tbody>
                  {requests.filter(r => !['raw-docs-pending'].includes(r.status)).map(req => (
                    <tr key={req.id}>
                      <td style={{ fontWeight: 500 }}>{req.documentName}</td>
                      <td>
                        <span className={`badge ${req.status === 'completed' ? 'badge-success' : req.status === 'requested' ? 'badge-pending' : 'badge-info'}`}>
                          {req.status.replace(/-/g, ' ')}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{req.ca?.name || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* ====== FINAL DOCUMENTS + REMINDERS SIDE BY SIDE ====== */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>
          {/* Left: Final Documents */}
          <div className="glass-card no-hover animate-in">
            {finalDocs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📁</div>
                <h3>No final documents yet</h3>
                <p>Documents uploaded by your Consultant will appear here for download</p>
              </div>
            ) : (
              <table className="data-table">
                <thead><tr><th>Document</th><th>Type</th><th>Status</th><th>Uploaded By</th><th>Issue Date</th><th>Expiry</th><th>Action</th></tr></thead>
                <tbody>
                  {finalDocs.map(doc => (
                    <tr key={doc.id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <File size={18} style={{ color: 'var(--accent-primary)' }} />
                        <div>
                          <span style={{ fontWeight: 500 }}>{doc.name}</span>
                          {doc.remarks && <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{doc.remarks}</div>}
                        </div>
                      </td>
                      <td><span className="badge badge-info">{doc.type}</span></td>
                      <td><span className={`badge badge-${doc.status === 'verified' ? 'success' : 'warning'}`}>{doc.status}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {doc.uploadedBy?.name || 'Consultant'}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {doc.issueDate ? new Date(doc.issueDate).toLocaleDateString() : '—'}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {doc.expiryDate ? new Date(doc.expiryDate).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {doc.fileUrl ? (
                            <>
                              <button className="btn btn-secondary btn-sm" onClick={() => setPreviewUrl(doc.fileUrl)}
                                title="Preview in browser">
                                <Eye size={12} /> View
                              </button>
                              <a href={doc.fileUrl} download className="btn btn-primary btn-sm">
                                <Download size={12} /> Download
                              </a>
                            </>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>No file</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Right: Document Reminders */}
          <div className="glass-card no-hover animate-in" style={{ position: 'sticky', top: 80 }}>
            <div style={{ padding: '16px 16px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 'var(--radius-sm)',
                  background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Bell size={12} style={{ color: '#fff' }} />
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>Reminders</h3>
                {reminders.length > 0 && (
                  <span className="badge badge-warning" style={{ fontSize: 10 }}>{reminders.filter(r => r.status !== 'active').length} alerts</span>
                )}
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowReminderForm(!showReminderForm)}
                style={{ fontSize: 11, gap: 3, padding: '4px 10px' }}>
                {showReminderForm ? <X size={12} /> : <Plus size={12} />}
                {showReminderForm ? 'Cancel' : 'Add'}
              </button>
            </div>

            {/* Add Reminder Form */}
            {showReminderForm && (
              <div className="animate-in" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-primary)', background: 'rgba(245, 158, 11, 0.04)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, display: 'block', marginBottom: 4, color: 'var(--text-secondary)' }}>Document Name *</label>
                    <input className="form-input" placeholder="e.g., GST Registration"
                      value={reminderForm.documentName}
                      onChange={e => setReminderForm(p => ({ ...p, documentName: e.target.value }))}
                      style={{ fontSize: 12 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, display: 'block', marginBottom: 4, color: 'var(--text-secondary)' }}>Expiry Date *</label>
                    <input className="form-input" type="date"
                      value={reminderForm.expiryDate}
                      onChange={e => setReminderForm(p => ({ ...p, expiryDate: e.target.value }))}
                      style={{ fontSize: 12 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, display: 'block', marginBottom: 4, color: 'var(--text-secondary)' }}>Note (optional)</label>
                    <input className="form-input" placeholder="Optional note..."
                      value={reminderForm.note}
                      onChange={e => setReminderForm(p => ({ ...p, note: e.target.value }))}
                      style={{ fontSize: 12 }}
                    />
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={handleSaveReminder}
                    disabled={savingReminder || !reminderForm.documentName || !reminderForm.expiryDate}
                    style={{ fontSize: 12, width: '100%', justifyContent: 'center' }}>
                    {savingReminder ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={12} />}
                    Save Reminder
                  </button>
                </div>
              </div>
            )}

            {/* Reminder List */}
            {reminders.length === 0 ? (
              <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
                <Calendar size={24} style={{ marginBottom: 6, opacity: 0.5 }} />
                <p>No reminders yet.</p>
                <p style={{ fontSize: 11, marginTop: 4 }}>Track document expiry dates here.</p>
              </div>
            ) : (
              <div>
                {reminders.map((r) => {
                  const sc = reminderStatusColor(r.status);
                  return (
                    <div key={r.id} style={{
                      padding: '12px 16px', borderBottom: '1px solid var(--border-primary)',
                      display: 'flex', alignItems: 'center', gap: 10,
                      background: sc.bg,
                    }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                        background: sc.bg, border: `1px solid ${sc.border}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Calendar size={12} style={{ color: sc.color }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.documentName}</span>
                          <span style={{
                            fontSize: 10, padding: '1px 6px', borderRadius: 999,
                            background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color, fontWeight: 600,
                            flexShrink: 0,
                          }}>
                            {sc.label}
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          {new Date(r.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {r.note && <span> &bull; {r.note}</span>}
                        </div>
                      </div>
                      {r.source === 'manual' && (
                        <button onClick={() => handleDeleteReminder(r.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: 2, flexShrink: 0 }}>
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PDF Preview Modal */}
      {previewUrl && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
          overflowY: 'auto', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          padding: '40px 16px',
        }} onClick={() => setPreviewUrl(null)}>
          <div style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}
            onClick={e => e.stopPropagation()} className="animate-in">
            {/* Toolbar */}
            <div style={{
              background: 'var(--bg-secondary)', borderRadius: '12px 12px 0 0',
              border: '1px solid var(--border-primary)', borderBottom: 'none',
              padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              position: 'sticky', top: 0, zIndex: 10,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileText size={16} style={{ color: 'var(--accent-primary)' }} />
                <span style={{ fontWeight: 700, fontSize: 14 }}>Document Preview</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <a href={previewUrl} download className="btn btn-primary btn-sm" style={{ gap: 6 }}>
                  <Download size={13} /> Download
                </a>
                <button onClick={() => setPreviewUrl(null)} style={{
                  width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border-primary)',
                  background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <X size={16} />
                </button>
              </div>
            </div>
            {/* PDF Iframe */}
            <div style={{
              background: 'var(--bg-secondary)', borderRadius: '0 0 12px 12px',
              border: '1px solid var(--border-primary)', borderTop: 'none',
              overflow: 'hidden',
            }}>
              <iframe
                src={previewUrl}
                style={{ width: '100%', height: '80vh', border: 'none' }}
                title="Document Preview"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
