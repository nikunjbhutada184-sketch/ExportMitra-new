'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Upload, FileText, Download, CheckCircle2, Clock, AlertTriangle, File, X, Loader2 } from 'lucide-react';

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

export default function DocumentsPage() {
  const [requests, setRequests] = useState<DocRequest[]>([]);
  const [finalDocs, setFinalDocs] = useState<FinalDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState('raw');
  const [uploading, setUploading] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    Promise.all([
      fetch('/api/document-requests').then(r => r.json()),
      fetch('/api/ca-documents').then(r => r.json()),
    ]).then(([reqData, docData]) => {
      setRequests(reqData.requests || []);
      setFinalDocs(docData.documents || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const pendingRequests = requests.filter(r => ['raw-docs-pending'].includes(r.status));

  const handleFileUpload = async (itemId: string, requestId: string, file: File) => {
    setUploading(itemId);
    try {
      // Upload file first
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) throw new Error('Upload failed');

      // Then update raw doc item with the file URL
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
        <button className={`tab ${activeTab === 'raw' ? 'active' : ''}`} onClick={() => setActiveTab('raw')}>
          📤 Raw Document Requests ({pendingRequests.length})
        </button>
        <button className={`tab ${activeTab === 'final' ? 'active' : ''}`} onClick={() => setActiveTab('final')}>
          📥 Final Documents ({finalDocs.length})
        </button>
      </div>

      {activeTab === 'raw' ? (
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
        /* ====== FINAL DOCUMENTS WITH DOWNLOAD ====== */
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
                      {doc.fileUrl ? (
                        <a href={doc.fileUrl} download className="btn btn-primary btn-sm">
                          <Download size={12} /> Download
                        </a>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>No file</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
}
