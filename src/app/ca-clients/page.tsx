'use client';

import React, { useEffect, useState } from 'react';
import { Users, Building2, FileText, CheckCircle2, Clock, AlertTriangle, ArrowRight, Send, Upload, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

interface ClientRequest {
  id: string;
  documentType: string;
  documentName: string;
  status: string;
  finalDocUrl: string | null;
  finalDocName: string | null;
  rawDocItems: Array<{ id: string; name: string; status: string }>;
  createdAt: string;
}

interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  businessType: string;
  productCategory: string;
  targetCountry: string;
  stage: number;
}

interface ChecklistItem {
  id: string;
  title: string;
  docStatus: string;
  completed: boolean;
  category: string;
  priority: string;
}

interface GroupedClient {
  user: Client;
  requests: ClientRequest[];
  checklist: ChecklistItem[];
  checklistLoaded: boolean;
}

export default function CAClientsPage() {
  const [clients, setClients] = useState<GroupedClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedClient, setExpandedClient] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/document-requests')
      .then(r => r.json())
      .then(data => {
        const requests: ClientRequest[] = data.requests || [];
        // Group by user
        const grouped: Record<string, GroupedClient> = {};
        for (const req of requests) {
          const u = (req as any).user;
          if (!u) continue;
          if (!grouped[u.id]) {
            grouped[u.id] = { user: u, requests: [], checklist: [], checklistLoaded: false };
          }
          grouped[u.id].requests.push(req);
        }
        setClients(Object.values(grouped));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const loadChecklist = async (userId: string) => {
    try {
      const res = await fetch(`/api/ca-client-checklist?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setClients(prev => prev.map(c => 
          c.user.id === userId 
            ? { ...c, checklist: data.items || [], checklistLoaded: true }
            : c
        ));
      }
    } catch { /* ignore */ }
  };

  const toggleClient = (userId: string) => {
    if (expandedClient === userId) {
      setExpandedClient(null);
    } else {
      setExpandedClient(userId);
      // Load checklist if not loaded
      const client = clients.find(c => c.user.id === userId);
      if (client && !client.checklistLoaded) {
        loadChecklist(userId);
      }
    }
  };

  const stageLabel = (s: number) => ['', 'Assessment', 'Checklist', 'Consultant Review', 'Docs Ready', 'Export Active', 'Ongoing'][s] || '';

  const getClientStats = (requests: ClientRequest[]) => {
    const requested = requests.filter(r => r.status === 'requested').length;
    const rawUploaded = requests.filter(r => r.status === 'raw-docs-uploaded').length;
    const rawPending = requests.filter(r => r.status === 'raw-docs-pending').length;
    const finalUploaded = requests.filter(r => ['completed', 'final-uploaded'].includes(r.status)).length;
    const inProcessing = requests.filter(r => r.status === 'in-processing').length;
    const pendingActions = requested + rawUploaded; // Needs Consultant action
    const totalRawItems = requests.reduce((acc, r) => acc + r.rawDocItems.length, 0);
    const uploadedRawItems = requests.reduce((acc, r) => acc + r.rawDocItems.filter(i => i.status === 'uploaded').length, 0);

    return { requested, rawUploaded, rawPending, finalUploaded, inProcessing, pendingActions, totalRawItems, uploadedRawItems };
  };

  const getClientStatus = (requests: ClientRequest[]) => {
    if (requests.some(r => r.status === 'requested')) return { label: 'Needs Action', cls: 'badge-warning' };
    if (requests.some(r => r.status === 'raw-docs-uploaded')) return { label: 'Raw Docs Ready', cls: 'badge-info' };
    if (requests.some(r => r.status === 'raw-docs-pending')) return { label: 'Awaiting Client', cls: 'badge-pending' };
    if (requests.some(r => r.status === 'in-processing')) return { label: 'In Processing', cls: 'badge-pending' };
    if (requests.every(r => ['completed', 'final-uploaded'].includes(r.status))) return { label: 'All Complete', cls: 'badge-success' };
    return { label: 'Active', cls: 'badge-info' };
  };

  const docStatusBadge = (status: string) => {
    switch (status) {
      case 'available': case 'completed': return { cls: 'badge-success', label: 'Completed' };
      case 'missing': return { cls: 'badge-warning', label: 'Missing' };
      case 'requested': return { cls: 'badge-pending', label: 'Requested' };
      case 'raw-docs-pending': return { cls: 'badge-warning', label: 'Raw Docs Pending' };
      case 'raw-docs-uploaded': return { cls: 'badge-info', label: 'Raw Docs Uploaded' };
      case 'in-processing': return { cls: 'badge-pending', label: 'Processing' };
      case 'final-uploaded': return { cls: 'badge-success', label: 'Final Uploaded' };
      default: return { cls: 'badge-warning', label: status };
    }
  };

  // Calculate totals
  const totalClients = clients.length;
  const needAction = clients.filter(c => c.requests.some(r => ['requested', 'raw-docs-uploaded'].includes(r.status))).length;
  const allComplete = clients.filter(c => c.requests.every(r => ['completed', 'final-uploaded'].includes(r.status))).length;

  return (
    <>
      <div className="page-header">
        <h1>Clients</h1>
        <p>Complete compliance activity dashboard per client</p>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="glass-card stat-card animate-in">
          <div className="stat-icon teal"><Users size={22} /></div>
          <div className="stat-content"><h3>{totalClients}</h3><p>Total Clients</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-1">
          <div className="stat-icon amber"><AlertTriangle size={22} /></div>
          <div className="stat-content"><h3>{needAction}</h3><p>Need Action</p></div>
        </div>
        <div className="glass-card stat-card animate-in animate-in-delay-2">
          <div className="stat-icon teal"><CheckCircle2 size={22} /></div>
          <div className="stat-content"><h3>{allComplete}</h3><p>Completed</p></div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading clients...</div>
      ) : clients.length === 0 ? (
        <div className="glass-card no-hover">
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No clients assigned yet</h3>
            <p>When users request documents, they&apos;ll appear as your clients</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {clients.map(({ user, requests, checklist, checklistLoaded }) => {
            const cs = getClientStatus(requests);
            const stats = getClientStats(requests);
            const isExpanded = expandedClient === user.id;

            return (
              <div key={user.id} className="glass-card no-hover animate-in" style={{ overflow: 'hidden', padding: 0 }}>
                {/* Client Header — Clickable */}
                <button
                  onClick={() => toggleClient(user.id)}
                  style={{
                    width: '100%', padding: '20px 24px',
                    display: 'flex', alignItems: 'center', gap: 14,
                    background: 'transparent', border: 'none',
                    color: 'var(--text-primary)', cursor: 'pointer',
                    fontFamily: 'inherit', textAlign: 'left',
                  }}
                >
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--bg-primary)', fontWeight: 700, fontSize: 16,
                  }}>
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{user.name}</h3>
                      <span className={`badge ${cs.cls}`}>{cs.label}</span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {user.company} &bull; {user.email}
                    </p>
                    <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                      {user.businessType && <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{user.businessType}</span>}
                      {user.productCategory && <span className="badge badge-pending" style={{ textTransform: 'capitalize' }}>{user.productCategory}</span>}
                      {user.targetCountry && <span className="badge badge-warning">{user.targetCountry}</span>}
                      <span className="badge badge-info">Stage: {stageLabel(user.stage)}</span>
                    </div>
                  </div>

                  {/* Quick stats */}
                  <div style={{ display: 'flex', gap: 16, flexShrink: 0 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-primary)' }}>{stats.finalUploaded}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Final Docs</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: stats.pendingActions > 0 ? 'var(--status-warning)' : 'var(--text-tertiary)' }}>{stats.pendingActions}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Pending</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 700 }}>{requests.length}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Total</div>
                    </div>
                  </div>

                  {isExpanded ? <ChevronUp size={18} style={{ flexShrink: 0, color: 'var(--text-tertiary)' }} /> : <ChevronDown size={18} style={{ flexShrink: 0, color: 'var(--text-tertiary)' }} />}
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div style={{ borderTop: '1px solid var(--border-primary)' }}>
                    {/* Activity Summary */}
                    <div style={{ padding: '16px 24px', display: 'flex', gap: 12, flexWrap: 'wrap', background: 'rgba(6, 214, 160, 0.03)' }}>
                      <div style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)', flex: 1, minWidth: 120, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>📩 Requested</div>
                        <div style={{ fontSize: 18, fontWeight: 700 }}>{stats.requested}</div>
                      </div>
                      <div style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)', flex: 1, minWidth: 120, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>📤 Raw Docs</div>
                        <div style={{ fontSize: 18, fontWeight: 700 }}>{stats.uploadedRawItems}/{stats.totalRawItems}</div>
                      </div>
                      <div style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)', flex: 1, minWidth: 120, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>✅ Final Docs</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-primary)' }}>{stats.finalUploaded}</div>
                      </div>
                      <div style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: stats.pendingActions > 0 ? 'rgba(245, 158, 11, 0.08)' : 'var(--bg-tertiary)', border: `1px solid ${stats.pendingActions > 0 ? 'rgba(245, 158, 11, 0.3)' : 'var(--border-primary)'}`, flex: 1, minWidth: 120, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>⚡ Pending</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: stats.pendingActions > 0 ? 'var(--status-warning)' : 'var(--text-primary)' }}>{stats.pendingActions}</div>
                      </div>
                    </div>

                    {/* Document Requests Table */}
                    <div style={{ padding: '16px 24px' }}>
                      <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--text-secondary)' }}>
                        📄 Document Requests ({requests.length})
                      </h4>
                      <table className="data-table">
                        <thead><tr><th>Document</th><th>Status</th><th>Raw Docs</th><th>Final Doc</th><th>Action</th></tr></thead>
                        <tbody>
                          {requests.map(req => {
                            const rawUploaded = req.rawDocItems.filter(i => i.status === 'uploaded').length;
                            const rawTotal = req.rawDocItems.length;
                            return (
                              <tr key={req.id}>
                                <td style={{ fontWeight: 500 }}>{req.documentName}</td>
                                <td>
                                  <span className={`badge ${
                                    req.status === 'completed' || req.status === 'final-uploaded' ? 'badge-success' :
                                    req.status === 'raw-docs-uploaded' ? 'badge-info' :
                                    req.status === 'raw-docs-pending' ? 'badge-warning' :
                                    'badge-pending'
                                  }`}>
                                    {req.status.replace(/-/g, ' ')}
                                  </span>
                                </td>
                                <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                  {rawTotal > 0 ? `${rawUploaded}/${rawTotal} uploaded` : 'Not set'}
                                </td>
                                <td style={{ fontSize: 12 }}>
                                  {req.finalDocName ? (
                                    <span style={{ color: 'var(--status-success)', fontWeight: 500 }}>✅ {req.finalDocName}</span>
                                  ) : (
                                    <span style={{ color: 'var(--text-tertiary)' }}>—</span>
                                  )}
                                </td>
                                <td>
                                  <Link href="/ca-portal" className="btn btn-secondary btn-sm">
                                    Manage <ArrowRight size={12} />
                                  </Link>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Full Compliance Checklist */}
                    <div style={{ padding: '0 24px 20px' }}>
                      <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ShieldCheck size={14} /> Full Compliance Checklist
                      </h4>
                      {!checklistLoaded ? (
                        <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
                          Loading checklist...
                        </div>
                      ) : checklist.length === 0 ? (
                        <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
                          No checklist items found for this client
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {checklist.map(item => {
                            const sb = docStatusBadge(item.docStatus);
                            return (
                              <div key={item.id} style={{
                                display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
                                background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)',
                                fontSize: 13,
                              }}>
                                <div style={{
                                  width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                                  background: ['available', 'completed', 'final-uploaded'].includes(item.docStatus) ? 'rgba(6,214,160,0.15)' : 'rgba(245,158,11,0.15)',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                  {['available', 'completed', 'final-uploaded'].includes(item.docStatus)
                                    ? <CheckCircle2 size={12} style={{ color: 'var(--status-success)' }} />
                                    : <Clock size={12} style={{ color: 'var(--status-warning)' }} />
                                  }
                                </div>
                                <span style={{ flex: 1, fontWeight: 500 }}>{item.title}</span>
                                <span className={`badge ${sb.cls}`} style={{ fontSize: 10 }}>{sb.label}</span>
                              </div>
                            );
                          })}
                          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 16 }}>
                            <span>✅ Completed: {checklist.filter(i => ['available', 'completed', 'final-uploaded'].includes(i.docStatus)).length}</span>
                            <span>⏳ Pending: {checklist.filter(i => !['available', 'completed', 'final-uploaded'].includes(i.docStatus)).length}</span>
                            <span>📊 Progress: {checklist.length > 0 ? Math.round((checklist.filter(i => ['available', 'completed', 'final-uploaded'].includes(i.docStatus)).length / checklist.length) * 100) : 0}%</span>
                          </div>
                        </div>
                      )}
                    </div>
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
