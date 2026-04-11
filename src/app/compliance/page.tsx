'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2, Clock, Send, Info, Sparkles, Loader2, Download,
  RotateCcw, Globe, Award, RefreshCw, Flag, ChevronDown, Shield
} from 'lucide-react';
import ProfileGate from '@/components/layout/ProfileGate';
import { COUNTRY_IMPORT_DOCUMENTS } from '@/data/export-documents/countryDocuments';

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

// ========= BENEFIT SCHEME DOCUMENTS =========
const BENEFIT_SCHEME_DOCS = [
  { name: 'RoDTEP Registration', fullForm: 'Remission of Duties and Taxes on Exported Products' },
  { name: 'RoSCTL Claim', fullForm: 'Rebate of State and Central Taxes and Levies (for Textiles)' },
  { name: 'Advance Authorization', fullForm: 'Duty-free import of inputs for export production' },
  { name: 'EPCG License', fullForm: 'Export Promotion Capital Goods License' },
  { name: 'Duty Drawback Claim', fullForm: 'Refund of customs duties paid on imported inputs used in exports' },
  { name: 'IGST Refund Application', fullForm: 'Integrated GST refund for exports on payment of tax' },
  { name: 'GST RFD-01', fullForm: 'GST Refund Application for accumulated ITC on zero-rated exports' },
  { name: 'MEIS / SEIS Application', fullForm: 'Merchandise / Services Exports from India Scheme (legacy benefit claims)' },
  { name: 'EPC Membership (RCMC)', fullForm: 'Export Promotion Council Registration Cum Membership Certificate' },
  { name: 'MAI Scheme Application', fullForm: 'Market Access Initiative Scheme for export promotion activities' },
  { name: 'ASIDE Claim', fullForm: 'Assistance to States for Infrastructure Development of Exports' },
  { name: 'Interest Equalization Certificate', fullForm: 'Interest subsidy scheme for pre/post shipment credit for MSME exporters' },
];

// ========= RECURRING COMPLIANCES =========
const RECURRING_COMPLIANCES = {
  'Tax & GST Compliances': [
    { abbr: 'GSTR-1', fullForm: 'Details of Outward Supplies' },
    { abbr: 'GSTR-3B', fullForm: 'Monthly Self-Assessed Return' },
    { abbr: 'ISD Return (GSTR-6)', fullForm: 'Input Service Distributor Return' },
    { abbr: 'LUT', fullForm: 'Letter of Undertaking' },
  ],
  'STPI & SEZ Compliances (For Service/Tech Exports)': [
    { abbr: 'MPR', fullForm: 'Monthly Progress Report' },
    { abbr: 'QPR', fullForm: 'Quarterly Progress Report' },
    { abbr: 'APR', fullForm: 'Annual Performance Report' },
    { abbr: 'SOFTEX', fullForm: 'Software Export Declaration' },
  ],
  'Foreign Trade & RBI Compliances': [
    { abbr: 'NTSP Returns', fullForm: 'Non-STPI Unit Returns' },
    { abbr: 'e-BRC', fullForm: 'Electronic Bank Realization Certificate' },
    { abbr: 'RCMC', fullForm: 'Registration Cum Membership Certificate' },
  ],
};

const STATUS_CONFIG: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
  available:          { label: 'Completed',    cls: 'badge-success',  icon: <CheckCircle2 size={12} /> },
  completed:          { label: 'Completed',    cls: 'badge-success',  icon: <CheckCircle2 size={12} /> },
  missing:            { label: 'Pending',      cls: 'badge-warning',  icon: <Clock size={12} /> },
  requested:          { label: 'Requested',    cls: 'badge-pending',  icon: <Send size={12} /> },
  'raw-docs-pending': { label: 'In Progress',  cls: 'badge-info',     icon: <Clock size={12} /> },
  'raw-docs-uploaded':{ label: 'In Progress',  cls: 'badge-info',     icon: <Clock size={12} /> },
  'in-processing':    { label: 'In Progress',  cls: 'badge-pending',  icon: <Clock size={12} /> },
  'final-uploaded':   { label: 'Completed',    cls: 'badge-success',  icon: <Download size={12} /> },
};

type TabKey = 'indian' | 'country' | 'benefit' | 'recurring';

export default function CompliancePage() {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  const [requesting, setRequesting] = useState<string | null>(null);
  const [markingHave, setMarkingHave] = useState<string | null>(null);
  const [resetting, setResetting] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('indian');
  const [digiLockerLoading, setDigiLockerLoading] = useState(false);

  // Country tab state
  const [profileData, setProfileData] = useState<any>(null);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [customCountry, setCustomCountry] = useState('');
  const [profileCountries, setProfileCountries] = useState<string[]>([]);

  // Local doc status tracking for static lists (benefit + recurring + country)
  const [localStatuses, setLocalStatuses] = useState<Record<string, string>>({});
  const [localRequesting, setLocalRequesting] = useState<string | null>(null);
  const [localMarkingHave, setLocalMarkingHave] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/checklist').then((r) => r.json()),
      fetch('/api/profile').then((r) => r.json()),
    ])
      .then(([checklistData, profileRes]) => {
        setItems(checklistData.items || []);
        const profile = profileRes.profile;
        setProfileData(profile);
        if (profile?.targetCountries) {
          const countries = profile.targetCountries.split(',').map((c: string) => c.trim()).filter(Boolean);
          setProfileCountries(countries);
          if (countries.length > 0) setSelectedCountry(countries[0]);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const totalItems = items.length;
  const completedItems = items.filter((i) => ['available', 'completed', 'final-uploaded'].includes(i.docStatus)).length;
  const percent = totalItems ? Math.round((completedItems / totalItems) * 100) : 0;
  const allComplete = totalItems > 0 && completedItems === totalItems;

  // ---- Handlers for DB-backed checklist items ----
  const handleMarkHave = async (item: ChecklistItem) => {
    setMarkingHave(item.id);
    const res = await fetch('/api/checklist', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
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
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentType: item.linkedDocType || item.title, documentName: item.title, checklistItemId: item.id }),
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
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, docStatus: 'missing', completed: false }),
    });
    if (res.ok) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, docStatus: 'missing', completed: false } : i));
      setMessage({ type: 'success', text: `Reset: ${item.title}` });
      setTimeout(() => setMessage(null), 3000);
    }
    setResetting(null);
  };

  // ---- DigiLocker Fetch ----
  const isDigiLockerDoc = (title: string) => {
    const lower = title.toLowerCase();
    return lower.includes('pan') || lower.includes('aadhaar') || lower.includes('aadhar');
  };

  const handleDigiLockerFetch = async () => {
    setDigiLockerLoading(true);
    try {
      const res = await fetch('/api/digilocker/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doc_types: ['aadhaar', 'pan'] }),
      });
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to create DigiLocker session');
      }

      // Store session_id for the callback page
      localStorage.setItem('dl_session_id', data.session_id);

      setMessage({ type: 'success', text: 'Redirecting to DigiLocker…' });

      // Small delay so user sees the status before redirect
      await new Promise(r => setTimeout(r, 800));

      // Redirect to DigiLocker consent page
      window.location.href = data.authorization_url;
    } catch (err: any) {
      console.error('[DigiLocker] Error:', err);
      setMessage({ type: 'error', text: `DigiLocker error: ${err.message}` });
      setTimeout(() => setMessage(null), 5000);
      setDigiLockerLoading(false);
    }
  };

  // ---- Handlers for local/static doc lists (benefit, recurring, country) ----
  const handleLocalMarkHave = (docKey: string) => {
    setLocalMarkingHave(docKey);
    setTimeout(() => {
      setLocalStatuses(prev => ({ ...prev, [docKey]: 'available' }));
      setMessage({ type: 'success', text: `Marked as available: ${docKey}` });
      setTimeout(() => setMessage(null), 3000);
      setLocalMarkingHave(null);
    }, 400);
  };

  const handleLocalRequest = (docKey: string) => {
    setLocalRequesting(docKey);
    setTimeout(() => {
      setLocalStatuses(prev => ({ ...prev, [docKey]: 'requested' }));
      setMessage({ type: 'success', text: `Request sent for: ${docKey}` });
      setTimeout(() => setMessage(null), 4000);
      setLocalRequesting(null);
    }, 400);
  };

  const handleLocalReset = (docKey: string) => {
    setLocalStatuses(prev => {
      const copy = { ...prev };
      delete copy[docKey];
      return copy;
    });
    setMessage({ type: 'success', text: `Reset: ${docKey}` });
    setTimeout(() => setMessage(null), 3000);
  };

  // ---- Status helpers ----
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

  // ---- Render a DB-backed document item ----
  const renderDocumentItem = (item: ChecklistItem) => {
    const sb = statusBadge(item.docStatus);
    const si = statusIcon(item.docStatus);
    const isMissing = item.docStatus === 'missing';
    const isRequested = item.docStatus === 'requested';
    const isInProgress = ['raw-docs-pending', 'raw-docs-uploaded', 'in-processing'].includes(item.docStatus);
    const hasAction = !isMissing;

    return (
      <div key={item.id} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)', transition: 'background 0.15s' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0, marginTop: 2, background: si.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: si.color }}>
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
            {isMissing && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleMarkHave(item)} disabled={markingHave === item.id} style={{ fontSize: 13 }}>
                  {markingHave === item.id ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <CheckCircle2 size={13} />}
                  {markingHave === item.id ? 'Saving...' : '✅ I already have'}
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => handleRequestCA(item)} disabled={requesting === item.id} style={{ fontSize: 13 }}>
                  {requesting === item.id ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={13} />}
                  {requesting === item.id ? 'Sending...' : '📩 Request Consultant'}
                </button>
                {isDigiLockerDoc(item.title) && (
                  <button
                    className="btn btn-sm"
                    onClick={handleDigiLockerFetch}
                    disabled={digiLockerLoading}
                    style={{
                      fontSize: 13, background: 'linear-gradient(135deg, #1a237e, #283593)',
                      color: '#fff', border: 'none', display: 'flex', alignItems: 'center', gap: 6,
                    }}
                  >
                    {digiLockerLoading
                      ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} />
                      : <Shield size={13} />}
                    {digiLockerLoading ? 'Connecting…' : '🔑 Fetch via DigiLocker'}
                  </button>
                )}
              </div>
            )}
            {isRequested && <div style={{ fontSize: 12, color: 'var(--status-pending)', fontStyle: 'italic' }}>⏳ Requested from Consultant — awaiting response</div>}
            {isInProgress && <div style={{ fontSize: 12, color: 'var(--status-info)' }}>⚙️ Consultant is processing your document</div>}
            {hasAction && (
              <div style={{ marginTop: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => handleUncheck(item)} disabled={resetting === item.id}
                  style={{ fontSize: 12, color: 'var(--status-error)', border: '1px solid rgba(239, 68, 68, 0.2)', gap: 4 }}>
                  {resetting === item.id ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <RotateCcw size={12} />}
                  {resetting === item.id ? 'Resetting...' : '❌ Uncheck / Reset'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ---- Render a static/local document item ----
  const renderStaticDocItem = (docName: string, subtitle?: string) => {
    const status = localStatuses[docName] || 'missing';
    const sb = statusBadge(status);
    const si = statusIcon(status);
    const isMissing = status === 'missing';
    const isRequested = status === 'requested';
    const hasAction = !isMissing;

    return (
      <div key={docName} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-primary)', transition: 'background 0.15s' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0, marginTop: 2, background: si.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: si.color }}>
            {si.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
              <h4 style={{ fontSize: 15, fontWeight: 600 }}>{docName}</h4>
              <span className={`badge ${sb.cls}`} style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                {sb.icon} {sb.label}
              </span>
            </div>
            {subtitle && <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 10 }}>{subtitle}</p>}
            {isMissing && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleLocalMarkHave(docName)} disabled={localMarkingHave === docName} style={{ fontSize: 13 }}>
                  {localMarkingHave === docName ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <CheckCircle2 size={13} />}
                  {localMarkingHave === docName ? 'Saving...' : '✅ I already have'}
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => handleLocalRequest(docName)} disabled={localRequesting === docName} style={{ fontSize: 13 }}>
                  {localRequesting === docName ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={13} />}
                  {localRequesting === docName ? 'Sending...' : '📩 Request Consultant'}
                </button>
              </div>
            )}
            {isRequested && <div style={{ fontSize: 12, color: 'var(--status-pending)', fontStyle: 'italic' }}>⏳ Requested from Consultant — awaiting response</div>}
            {hasAction && (
              <div style={{ marginTop: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => handleLocalReset(docName)}
                  style={{ fontSize: 12, color: 'var(--status-error)', border: '1px solid rgba(239, 68, 68, 0.2)', gap: 4 }}>
                  <RotateCcw size={12} /> ❌ Uncheck / Reset
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ---- Country docs for selected country ----
  const activeCountry = selectedCountry === '__other__' ? customCountry : selectedCountry;
  const countryDocs = activeCountry
    ? COUNTRY_IMPORT_DOCUMENTS.filter(
        (rule) => rule.country.toLowerCase() === activeCountry.toLowerCase() ||
          activeCountry.toLowerCase().includes(rule.country.toLowerCase()) ||
          rule.country.toLowerCase().includes(activeCountry.toLowerCase())
      )
    : [];
  const countryDocNames = Array.from(new Set(countryDocs.flatMap((rule) => rule.documents)));

  // ---- Available countries from dataset ----
  const availableCountries = Array.from(new Set(COUNTRY_IMPORT_DOCUMENTS.map(r => r.country)));

  // ---- Tabs config ----
  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'indian', label: 'Indian Documents', icon: <Flag size={14} /> },
    { key: 'country', label: 'Country Documents', icon: <Globe size={14} /> },
    { key: 'benefit', label: 'Benefit Schemes', icon: <Award size={14} /> },
    { key: 'recurring', label: 'Recurring Compliances', icon: <RefreshCw size={14} /> },
  ];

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

      {/* ====== 4 TABS ====== */}
      <div className="tabs" style={{ marginBottom: 0 }}>
        {tabs.map((tab) => (
          <button key={tab.key} className={`tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ====== TAB 1: Indian Documents ====== */}
      {activeTab === 'indian' && (
        loading ? (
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
          <div className="glass-card no-hover animate-in">
            <div style={{ padding: '20px 20px 8px', borderBottom: '1px solid var(--border-primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 'var(--radius-sm)',
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Flag size={14} style={{ color: 'var(--bg-primary)' }} />
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>Indian Export Documents</h3>
                <span className="badge badge-info" style={{ fontSize: 11 }}>{items.length} items</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 38, marginBottom: 12 }}>
                Documents required before exporting from India
              </p>
            </div>
            {items.map(renderDocumentItem)}
          </div>
        )
      )}

      {/* ====== TAB 2: Country-Specific Documents ====== */}
      {activeTab === 'country' && (
        <div className="glass-card no-hover animate-in">
          <div style={{ padding: '20px 20px 12px', borderBottom: '1px solid var(--border-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, #00b4d8, #0077b6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Globe size={14} style={{ color: '#fff' }} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Destination Country Documents</h3>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 38, marginBottom: 12 }}>
              Select a country to see required import documents for that destination
            </p>

            {/* Country Selector */}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginLeft: 38, marginBottom: 8, alignItems: 'flex-end' }}>
              <div style={{ minWidth: 220 }}>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6, color: 'var(--text-secondary)' }}>
                  Select Country
                </label>
                <select className="form-input" value={selectedCountry}
                  onChange={(e) => { setSelectedCountry(e.target.value); setCustomCountry(''); }}
                  style={{ fontSize: 13 }}>
                  <option value="">— Choose —</option>
                  {profileCountries.map((c) => (
                    <option key={c} value={c}>{c} (from profile)</option>
                  ))}
                  {availableCountries.filter(c => !profileCountries.includes(c)).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  <option value="__other__">Other (type below)</option>
                </select>
              </div>
              {selectedCountry === '__other__' && (
                <div style={{ minWidth: 200 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6, color: 'var(--text-secondary)' }}>
                    Country Name
                  </label>
                  <input className="form-input" placeholder="Enter country name"
                    value={customCountry}
                    onChange={(e) => setCustomCountry(e.target.value)}
                    style={{ fontSize: 13 }} />
                </div>
              )}
            </div>
          </div>

          {activeCountry ? (
            countryDocNames.length > 0 ? (
              <>
                <div style={{ padding: '12px 20px', background: 'rgba(0,180,216,0.05)', borderBottom: '1px solid var(--border-primary)', fontSize: 13, color: 'var(--text-secondary)' }}>
                  Showing {countryDocNames.length} documents for <strong style={{ color: 'var(--text-primary)' }}>{activeCountry}</strong>
                </div>
                {countryDocNames.map((docName) => renderStaticDocItem(docName, `Required for importing into ${activeCountry}`))}
              </>
            ) : (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
                <Globe size={28} style={{ marginBottom: 8, opacity: 0.5 }} />
                <p>No specific import documents found for <strong>{activeCountry}</strong>.</p>
                <p style={{ fontSize: 12, marginTop: 4 }}>This country may not require specific additional documentation beyond standard export docs.</p>
              </div>
            )
          ) : (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
              <Globe size={28} style={{ marginBottom: 8, opacity: 0.5 }} />
              <p>Select a destination country above to view required documents.</p>
            </div>
          )}
        </div>
      )}

      {/* ====== TAB 3: Benefit Scheme Documents ====== */}
      {activeTab === 'benefit' && (
        <div className="glass-card no-hover animate-in">
          <div style={{ padding: '20px 20px 8px', borderBottom: '1px solid var(--border-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Award size={14} style={{ color: '#fff' }} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Benefit Scheme Documents</h3>
              <span className="badge badge-warning" style={{ fontSize: 11 }}>{BENEFIT_SCHEME_DOCS.length} items</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 38, marginBottom: 12 }}>
              Documents for claiming government export benefits, tax refunds, and subsidies
            </p>
          </div>
          {BENEFIT_SCHEME_DOCS.map((doc) =>
            renderStaticDocItem(doc.name, doc.fullForm)
          )}
        </div>
      )}

      {/* ====== TAB 4: Recurring Compliances ====== */}
      {activeTab === 'recurring' && (
        <div className="glass-card no-hover animate-in">
          <div style={{ padding: '20px 20px 8px', borderBottom: '1px solid var(--border-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, #a78bfa, #6366f1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <RefreshCw size={14} style={{ color: '#fff' }} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Recurring Compliances</h3>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 38, marginBottom: 12 }}>
              Periodic filings and certifications you need to maintain as an exporter
            </p>
          </div>

          {Object.entries(RECURRING_COMPLIANCES).map(([groupName, docs]) => (
            <React.Fragment key={groupName}>
              <div style={{
                padding: '12px 20px',
                background: 'rgba(167,139,250,0.05)',
                borderBottom: '1px solid var(--border-primary)',
                fontSize: 13, fontWeight: 700, color: 'var(--text-primary)',
                letterSpacing: '0.3px',
              }}>
                {groupName}
              </div>
              {docs.map((doc) =>
                renderStaticDocItem(
                  `${doc.abbr}: (${doc.fullForm})`,
                )
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </ProfileGate>
  );
}
