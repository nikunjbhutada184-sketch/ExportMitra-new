'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Plus, Upload, CheckCircle2, Clock, FileText, X, AlertTriangle, Download, Send, Loader2, Eye } from 'lucide-react';

interface RawDocItem {
  id: string; name: string; description: string | null; status: string; fileUrl: string | null; uploadedAt: string | null;
}
interface DocRequest {
  id: string; documentType: string; documentName: string; status: string;
  checklistItemId: string | null;
  finalDocUrl: string | null; finalDocName: string | null;
  issueDate: string | null; expiryDate: string | null; remarks: string | null;
  rawDocItems: RawDocItem[];
  user: { id: string; name: string; email: string; company: string; businessType: string; productCategory: string; targetCountry: string; stage: number };
  createdAt: string;
}

const DEFAULT_RAW_DOCS: Record<string, string[]> = {
  'IEC': ['Aadhaar Card', 'PAN Card', 'Address Proof', 'Bank Account Details', 'Passport Size Photo'],
  'GST': ['PAN Card', 'Aadhaar Card', 'Address Proof', 'Bank Statement', 'Business Registration'],
  'FSSAI': ['PAN Card', 'Identity Proof', 'Business Registration', 'Food Safety Plan', 'NOC from Local Authority'],
  'APEDA': ['IEC Certificate', 'RCMC Application', 'Company Registration', 'Processing Unit Details'],
  'BIS': ['Product Specifications', 'Test Reports', 'Factory Address Proof', 'Manufacturing License'],
  'Drug License': ['PAN Card', 'Pharmacy Degree', 'Site Plan', 'Equipment List', 'NOC'],
  'Phytosanitary': ['Product Details', 'Export Invoice', 'Packing List', 'Fumigation Request'],
};

export default function CAPortalPage() {
  const [requests, setRequests] = useState<DocRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedReq, setSelectedReq] = useState<DocRequest | null>(null);
  const [showRawDocForm, setShowRawDocForm] = useState(false);
  const [showFinalUpload, setShowFinalUpload] = useState(false);
  const [showRawDocsView, setShowRawDocsView] = useState(false);
  const [rawDocNames, setRawDocNames] = useState<string[]>([]);
  const [newRawDoc, setNewRawDoc] = useState('');
  const [finalForm, setFinalForm] = useState({ documentName: '', issueDate: '', expiryDate: '', remarks: '' });
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [finalFile, setFinalFile] = useState<File | null>(null);
  const finalFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadRequests(); }, []);

  const loadRequests = () => {
    fetch('/api/document-requests')
      .then(r => r.json())
      .then(data => { setRequests(data.requests || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  const pendingRequests = requests.filter(r => r.status === 'requested');
  const rawDocRequests = requests.filter(r => ['raw-docs-pending', 'raw-docs-uploaded'].includes(r.status));
  const completedRequests = requests.filter(r => ['in-processing', 'final-uploaded', 'completed'].includes(r.status));

  const openRawDocForm = (req: DocRequest) => {
    setSelectedReq(req);
    const suggestions = DEFAULT_RAW_DOCS[req.documentType] || ['Identity Proof', 'Address Proof', 'Business Registration'];
    setRawDocNames([...suggestions]);
    setShowRawDocForm(true);
  };

  const submitRawDocs = async () => {
    if (!selectedReq || rawDocNames.length === 0) return;
    setSubmitting(true);
    const res = await fetch('/api/raw-docs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId: selectedReq.id, items: rawDocNames.map(name => ({ name })) }),
    });
    if (res.ok) {
      setMessage({ type: 'success', text: `Raw document list sent to ${selectedReq.user.name}` });
      setShowRawDocForm(false); setSelectedReq(null); loadRequests();
      setTimeout(() => setMessage(null), 4000);
    }
    setSubmitting(false);
  };

  const submitFinalDoc = async () => {
    if (!selectedReq) return;
    setSubmitting(true);

    let fileUrl = null;
    // Upload file if provided
    if (finalFile) {
      const formData = new FormData();
      formData.append('file', finalFile);
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
      const uploadData = await uploadRes.json();
      if (uploadRes.ok) fileUrl = uploadData.fileUrl;
    }

    const res = await fetch('/api/final-docs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestId: selectedReq.id,
        documentName: finalForm.documentName || selectedReq.documentName,
        fileUrl,
        issueDate: finalForm.issueDate || null,
        expiryDate: finalForm.expiryDate || null,
        remarks: finalForm.remarks || null,
      }),
    });
    if (res.ok) {
      setMessage({ type: 'success', text: `Final document uploaded for ${selectedReq.user.name}` });
      setShowFinalUpload(false); setSelectedReq(null); setFinalFile(null);
      setFinalForm({ documentName: '', issueDate: '', expiryDate: '', remarks: '' });
      loadRequests();
      setTimeout(() => setMessage(null), 4000);
    }
    setSubmitting(false);
  };

  const addRawDocName = () => {
    if (newRawDoc.trim() && !rawDocNames.includes(newRawDoc.trim())) {
      setRawDocNames(prev => [...prev, newRawDoc.trim()]);
      setNewRawDoc('');
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Documents Workflow</h1>
        <p>Manage document requests, raw document requirements, and final uploads</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type} animate-in`} style={{ marginBottom: 20 }}>
          <CheckCircle2 size={16} /> {message.text}
        </div>
      )}

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in">
          <div className="stat-icon amber"><AlertTriangle size={22} /></div>
          <div className="stat-content"><h3>{pendingRequests.length}</h3><p>New Requests</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-1">
          <div className="stat-icon blue"><Upload size={22} /></div>
          <div className="stat-content"><h3>{rawDocRequests.length}</h3><p>Raw Docs In Progress</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-2">
          <div className="stat-icon teal"><CheckCircle2 size={22} /></div>
          <div className="stat-content"><h3>{completedRequests.length}</h3><p>Completed</p></div>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>
          🔔 New Requests ({pendingRequests.length})
        </button>
        <button className={`tab ${activeTab === 'rawdocs' ? 'active' : ''}`} onClick={() => setActiveTab('rawdocs')}>
          📤 Raw Documents ({rawDocRequests.length})
        </button>
        <button className={`tab ${activeTab === 'completed' ? 'active' : ''}`} onClick={() => setActiveTab('completed')}>
          ✅ Completed ({completedRequests.length})
        </button>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div> : (
        <>
          {activeTab === 'pending' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {pendingRequests.length === 0 ? (
                <div className="glass-card no-hover"><div className="empty-state"><div className="empty-icon">📩</div><h3>No new requests</h3><p>New document requests from clients will appear here</p></div></div>
              ) : pendingRequests.map(req => (
                <div key={req.id} className="glass-card no-hover animate-in">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{req.user.name} requested <span style={{ color: 'var(--accent-primary)' }}>{req.documentName}</span></h3>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                        {req.user.company} &bull; {req.user.productCategory} &bull; {req.user.targetCountry} &bull; {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => openRawDocForm(req)}>
                      <FileText size={14} /> Set Raw Document Requirements
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'rawdocs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {rawDocRequests.length === 0 ? (
                <div className="glass-card no-hover"><div className="empty-state"><div className="empty-icon">📄</div><h3>No raw documents in progress</h3></div></div>
              ) : rawDocRequests.map(req => {
                const uploaded = req.rawDocItems.filter(i => i.status === 'uploaded').length;
                const total = req.rawDocItems.length;
                const allDone = total > 0 && uploaded === total;
                return (
                  <div key={req.id} className="glass-card no-hover animate-in">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div>
                        <h3 style={{ fontSize: 16, fontWeight: 600 }}>
                          {req.documentName} — <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>{req.user.name}</span>
                        </h3>
                        <span className={`badge ${allDone ? 'badge-success' : 'badge-warning'}`}>
                          {allDone ? 'All raw docs uploaded' : `${uploaded}/${total} uploaded`}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedReq(req); setShowRawDocsView(true); }}>
                          <Eye size={14} /> View / Download
                        </button>
                        {allDone && (
                          <button className="btn btn-primary btn-sm" onClick={() => {
                            setSelectedReq(req);
                            setFinalForm({ documentName: req.documentName + ' Certificate', issueDate: '', expiryDate: '', remarks: '' });
                            setShowFinalUpload(true);
                          }}>
                            <Upload size={14} /> Upload Final Document
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="progress-bar" style={{ height: 6, marginBottom: 14 }}>
                      <div className="progress-fill" style={{ width: `${total ? (uploaded / total) * 100 : 0}%` }} />
                    </div>
                    {req.rawDocItems.map(item => (
                      <div key={item.id} style={{
                        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                        background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: 6,
                      }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                          background: item.status === 'uploaded' ? 'rgba(6,214,160,0.15)' : 'rgba(245,158,11,0.15)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: item.status === 'uploaded' ? 'var(--status-success)' : 'var(--status-warning)',
                        }}>
                          {item.status === 'uploaded' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                        </div>
                        <span style={{ flex: 1, fontWeight: 500, fontSize: 13 }}>{item.name}</span>
                        <span className={`badge badge-${item.status === 'uploaded' ? 'success' : 'warning'}`} style={{ fontSize: 10 }}>
                          {item.status === 'uploaded' ? 'Uploaded' : 'Pending'}
                        </span>
                        {item.status === 'uploaded' && item.fileUrl && (
                          <a href={item.fileUrl} download className="btn btn-ghost btn-sm" style={{ marginLeft: 4 }}>
                            <Download size={12} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'completed' && (
            <div className="glass-card no-hover animate-in">
              {completedRequests.length === 0 ? (
                <div className="empty-state"><div className="empty-icon">✅</div><h3>No completed documents yet</h3></div>
              ) : (
                <table className="data-table">
                  <thead><tr><th>Document</th><th>Client</th><th>Status</th><th>Issue Date</th><th>Expiry</th></tr></thead>
                  <tbody>
                    {completedRequests.map(req => (
                      <tr key={req.id}>
                        <td style={{ fontWeight: 500 }}>
                          {req.finalDocName || req.documentName}
                          {(req.finalDocName || '').includes('DigiLocker') && (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 4,
                              marginLeft: 8, padding: '2px 8px', borderRadius: 999,
                              fontSize: 10, fontWeight: 700,
                              background: 'linear-gradient(135deg, rgba(26,35,126,0.15), rgba(40,53,147,0.15))',
                              color: '#283593', border: '1px solid rgba(40,53,147,0.3)',
                            }}>
                              🔑 DigiLocker
                            </span>
                          )}
                        </td>
                        <td>{req.user.name}</td>
                        <td><span className="badge badge-success">Completed</span></td>
                        <td style={{ fontSize: 12 }}>{req.issueDate ? new Date(req.issueDate).toLocaleDateString() : '—'}</td>
                        <td style={{ fontSize: 12 }}>{req.expiryDate ? new Date(req.expiryDate).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}

      {/* RAW DOC REQUIREMENT MODAL */}
      {showRawDocForm && selectedReq && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowRawDocForm(false); }}>
          <div className="modal-content" style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h2>Raw Documents for {selectedReq.documentName}</h2>
              <button className="modal-close" onClick={() => setShowRawDocForm(false)}><X size={16} /></button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              List the raw documents required from <strong>{selectedReq.user.name}</strong>.
            </p>
            <div style={{ marginBottom: 16 }}>
              {rawDocNames.map((name, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: 6 }}>
                  <FileText size={16} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                  <span style={{ flex: 1, fontWeight: 500, fontSize: 13 }}>{name}</span>
                  <button style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 4 }} onClick={() => setRawDocNames(prev => prev.filter((_, idx) => idx !== i))}>
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              <input className="form-input" placeholder="Add another raw document..." value={newRawDoc}
                onChange={e => setNewRawDoc(e.target.value)} onKeyDown={e => e.key === 'Enter' && addRawDocName()} />
              <button className="btn btn-secondary" onClick={addRawDocName}><Plus size={16} /></button>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowRawDocForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitRawDocs} disabled={rawDocNames.length === 0 || submitting}>
                {submitting ? <Loader2 size={14} /> : <Send size={14} />}
                Send to Client ({rawDocNames.length} items)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW RAW DOCS MODAL */}
      {showRawDocsView && selectedReq && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowRawDocsView(false); }}>
          <div className="modal-content" style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h2>Raw Documents — {selectedReq.documentName}</h2>
              <button className="modal-close" onClick={() => setShowRawDocsView(false)}><X size={16} /></button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              Uploaded by <strong>{selectedReq.user.name}</strong>
            </p>
            {selectedReq.rawDocItems.map(item => (
              <div key={item.id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: 8,
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: item.status === 'uploaded' ? 'rgba(6,214,160,0.15)' : 'rgba(245,158,11,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: item.status === 'uploaded' ? 'var(--status-success)' : 'var(--status-warning)',
                }}>
                  {item.status === 'uploaded' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{item.name}</div>
                  {item.uploadedAt && (
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>
                      Uploaded {new Date(item.uploadedAt).toLocaleDateString()} by {selectedReq.user.name}
                    </div>
                  )}
                </div>
                <span className={`badge badge-${item.status === 'uploaded' ? 'success' : 'warning'}`}>{item.status}</span>
                {item.status === 'uploaded' && item.fileUrl && (
                  <a href={item.fileUrl} download className="btn btn-primary btn-sm">
                    <Download size={12} /> Download
                  </a>
                )}
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setShowRawDocsView(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* FINAL DOCUMENT UPLOAD MODAL */}
      {showFinalUpload && selectedReq && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowFinalUpload(false); }}>
          <div className="modal-content" style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <h2>Upload Final Document</h2>
              <button className="modal-close" onClick={() => setShowFinalUpload(false)}><X size={16} /></button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Upload the prepared <strong>{selectedReq.documentName}</strong> for <strong>{selectedReq.user.name}</strong>.
            </p>
            <div className="form-group">
              <label className="form-label">Document Name</label>
              <input className="form-input" value={finalForm.documentName}
                onChange={e => setFinalForm(p => ({ ...p, documentName: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Upload File</label>
              <div onClick={() => finalFileRef.current?.click()} style={{
                padding: '16px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
                border: '1px dashed var(--border-primary)', transition: 'border-color 0.2s',
              }}>
                <Upload size={24} style={{ color: 'var(--accent-primary)' }} />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500 }}>{finalFile ? finalFile.name : 'Click to upload document file'}</p>
                  <p style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                    {finalFile ? `${(finalFile.size / 1024).toFixed(1)} KB` : 'PDF, JPG, PNG supported'}
                  </p>
                </div>
              </div>
              <input ref={finalFileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" style={{ display: 'none' }}
                onChange={e => setFinalFile(e.target.files?.[0] || null)} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Issue Date</label>
                <input className="form-input" type="date" value={finalForm.issueDate}
                  onChange={e => setFinalForm(p => ({ ...p, issueDate: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input className="form-input" type="date" value={finalForm.expiryDate}
                  onChange={e => setFinalForm(p => ({ ...p, expiryDate: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Remarks / Notes</label>
              <textarea className="form-textarea" placeholder="Any notes..." value={finalForm.remarks}
                onChange={e => setFinalForm(p => ({ ...p, remarks: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowFinalUpload(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitFinalDoc} disabled={submitting}>
                {submitting ? <Loader2 size={14} /> : <Upload size={14} />}
                Upload Final Document
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
