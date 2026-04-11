'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronDown, ChevronUp, Save, X, ArrowLeft, CheckCircle2,
  Building2, Store, Rocket, Package, Monitor, Globe, FileText,
  Loader2, Lock, Plus, Trash2,
} from 'lucide-react';

// ======= Option Data =======

const LEGAL_SETUPS = ['Proprietorship', 'Partnership Firm', 'LLP', 'Private Limited Company', 'One Person Company', 'Other', 'Not yet registered'];
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh',
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu',
  'Lakshadweep', 'Puducherry',
];
const TEAM_SIZES = ['Solo', '2–10', '11–50', '51–200', '200+'];
const BUSINESS_STAGES = ['Idea stage', 'Registered but not active', 'Active in India', 'Active and scaling', 'Already exporting occasionally', 'Already exporting regularly'];
const REVENUE_BANDS = ['Under 5 lakh', '5–25 lakh', '25 lakh–1 crore', 'Above 1 crore', 'Prefer not to say'];

const BUSINESS_CATEGORIES = [
  'Food / Agriculture', 'Textiles / Garments', 'Handicrafts / Lifestyle', 'Chemicals',
  'Pharma / Healthcare', 'Cosmetics / Personal Care', 'Electronics / Electrical',
  'Machinery / Industrial Goods', 'Automotive / Auto Parts', 'Metals / Engineering',
  'Software / IT', 'Professional Services', 'Logistics / Support Services', 'Other',
];
const CURRENT_CUSTOMERS = ['Consumers', 'Retailers', 'Distributors', 'Businesses / Factories', 'Government / Institutions', 'Foreign clients remotely', 'Mixed'];
const OPERATING_SCOPES = ['Single city', 'Single state', 'Multiple states', 'Pan-India'];

const EXPORT_MODES = ['Goods', 'Services', 'Both'];
const EXPORT_STATUSES = ['No, not yet', 'Yes, occasionally', 'Yes, regularly'];
const EXPORT_SAME = ['Yes, exactly the same', 'Similar, with changes', 'Completely different', 'Not sure yet'];
const EXPORT_ROLES = ['We manufacture / create it ourselves', 'We source it from another Indian supplier', 'We are an authorized reseller', 'We are only an intermediary / broker', 'Mixed'];
const LIKELY_BUYERS = ['Importer', 'Distributor', 'Retail business', 'Manufacturer / Industrial buyer', 'End customer', 'Foreign company client', 'Government / Institution', 'Not sure yet'];
const BUYER_LEADS = ['Yes, confirmed buyer', 'Some leads / discussions', 'No, still exploring'];

const GOODS_TYPES = ['Food product', 'Agricultural produce', 'Textile / Garment', 'Handicraft / Home decor', 'Chemical', 'Cosmetic / Personal care', 'Pharma / Medical related', 'Electronics / Electrical', 'Machinery / Industrial product', 'Auto component', 'Metal / Engineering item', 'Other'];
const GOODS_FORMS = ['Retail-ready packaged product', 'Bulk packed goods', 'Raw / unprocessed', 'Semi-processed', 'Finished goods', 'Sample shipments first', 'Mixed'];
const GOODS_TRAITS = ['Perishable', 'Non-perishable', 'Fragile', 'Temperature-sensitive', 'Hazardous', 'Chemical-based', 'Battery-powered', 'Liquid / Gel / Aerosol', 'Food-grade / Edible', 'Medical / Body-contact use', 'None of these', 'Not sure'];
const GOODS_REQS = ['Shelf-life control', 'Cold chain', 'Dangerous goods handling', 'Special export packaging', 'Batch / lot traceability', 'Labelling compliance', 'Test reports', 'MSDS / Safety sheet', 'Inspection / Quality certificate', 'Not sure'];
const YES_NO_NOTSURE = ['Yes', 'No', 'Not sure'];

const SERVICE_TYPES = ['Software development', 'SaaS / Digital product', 'IT support / maintenance', 'Consulting', 'Design / Creative service', 'Marketing / Agency service', 'Engineering / Technical service', 'Training / Education', 'Recruitment / Staffing', 'Financial / Back-office support', 'Legal / Advisory', 'Other'];
const SERVICE_DELIVERY = ['Fully remote from India', 'Remote with occasional onsite travel', 'Through freelancers / contractors', 'Through overseas partner', 'Through foreign office/entity', 'Mixed'];
const SERVICE_BILLING = ['Fixed project', 'Retainer', 'Subscription', 'Hourly / Time-based', 'Milestone-based', 'Mixed'];
const SERVICE_SENSITIVE = ['Financial data', 'Personal data', 'Healthcare', 'Legal', 'Cybersecurity', 'Telecom / Infrastructure', 'Education / Certification', 'None', 'Not sure'];
const FOREX_PAYMENTS = ['Yes', 'No', 'Planning to'];

const MARKET_REASONS = ['Existing lead / buyer', 'Better demand', 'Better pricing', 'Lower competition', 'Logistics convenience', 'Personal network', 'Consultant advice', 'Not sure'];
const REGIONS = ['GCC / Middle East', 'North America', 'Europe', 'Africa', 'South Asia', 'Southeast Asia', 'Australia / New Zealand', 'Latin America'];

const BUSINESS_TYPE_OPTIONS = ['Manufacturer', 'Trader / Distributor', 'Service Provider', 'Manufacturer + Trader', 'Service Provider + Trader'];

// ======= Types =======

interface ProfileData {
  [key: string]: string | undefined | null;
}

// ======= Helper Components =======

function SelectField({ label, value, options, onChange, required }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void; required?: boolean;
}) {
  return (
    <div className="form-group">
      <label className="form-label">{label} {required && <span style={{ color: 'var(--status-error)' }}>*</span>}</label>
      <select className="form-select" value={value || ''} onChange={e => onChange(e.target.value)}>
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function TextField({ label, value, onChange, required, placeholder, multiline }: {
  label: string; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string; multiline?: boolean;
}) {
  return (
    <div className="form-group">
      <label className="form-label">{label} {required && <span style={{ color: 'var(--status-error)' }}>*</span>}</label>
      {multiline ? (
        <textarea className="form-textarea" value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} />
      ) : (
        <input className="form-input" value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}

function MultiSelectDropdownField({ label, value, options, onChange, required }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void; required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = value ? value.split(', ').filter(Boolean) : [];
  
  const toggle = (opt: string) => {
    const newSel = selected.includes(opt)
      ? selected.filter(s => s !== opt)
      : [...selected, opt];
    onChange(newSel.join(', '));
  };

  return (
    <div className="form-group" style={{ position: 'relative' }}>
      <label className="form-label" style={{ marginBottom: 8 }}>{label} {required && <span style={{ color: 'var(--status-error)' }}>*</span>}</label>
      <div 
        className="form-select"
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          padding: '12px 14px',
          background: 'var(--bg-tertiary)',
          border: `1px solid ${open ? 'var(--accent-primary)' : 'var(--border-primary)'}`,
          borderRadius: 'var(--radius-md)',
          color: selected.length > 0 ? 'var(--text-primary)' : 'var(--text-secondary)',
          fontSize: '14px',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          userSelect: 'none'
        }}
      >
        <span>{selected.length > 0 ? `${selected.length} selected` : 'Select options...'}</span>
        <ChevronDown size={16} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </div>
      
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 9 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-primary)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-glow-strong)',
            maxHeight: 250,
            overflowY: 'auto',
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            padding: 8
          }}>
            {options.map(opt => {
              const isSel = selected.includes(opt);
              return (
                <label key={opt} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: isSel ? 'rgba(6, 214, 160, 0.1)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}>
                  <input
                    type="checkbox"
                    checked={isSel}
                    onChange={() => toggle(opt)}
                    style={{ accentColor: 'var(--accent-primary)', width: 16, height: 16, cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: 13, color: isSel ? 'var(--accent-primary)' : 'var(--text-primary)' }}>{opt}</span>
                </label>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}


function MultiChipField({ label, value, options, onChange, required }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void; required?: boolean;
}) {
  const selected = value ? value.split(', ').filter(Boolean) : [];
  const toggle = (opt: string) => {
    const newSel = selected.includes(opt)
      ? selected.filter(s => s !== opt)
      : [...selected, opt];
    onChange(newSel.join(', '));
  };
  return (
    <div className="form-group">
      <label className="form-label" style={{ marginBottom: 8 }}>{label} {required && <span style={{ color: 'var(--status-error)' }}>*</span>}</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {options.map(opt => {
          const isSel = selected.includes(opt);
          return (
            <button key={opt} type="button" onClick={() => toggle(opt)}
              style={{
                padding: '6px 14px', borderRadius: 999,
                border: `1px solid ${isSel ? 'var(--accent-primary)' : 'var(--border-primary)'}`,
                background: isSel ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                color: isSel ? 'var(--accent-primary)' : 'var(--text-secondary)',
                fontSize: 13, fontWeight: 500, cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                fontFamily: 'inherit',
              }}>
              {opt} {isSel && <CheckCircle2 size={12} style={{ marginLeft: 4, verticalAlign: '-2px' }} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ======= Section Configs =======

interface SectionConfig {
  key: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  requiredFields: string[];
  applicable: (data: ProfileData) => boolean;
}

const SECTIONS: SectionConfig[] = [
  { 
    key: 'business_basics', 
    title: 'Business Basics', 
    desc: 'Your business identity and registration details', 
    icon: <Building2 size={20} />, 
    requiredFields: ['businessName', 'legalSetup', 'stateInIndia', 'city', 'yearStarted', 'teamSize', 'businessStage', 'revenueBand', 'businessTypeDesc'], 
    applicable: () => true 
  },
  { 
    key: 'current_business', 
    title: 'Current Business in India', 
    desc: 'What you sell or provide domestically', 
    icon: <Store size={20} />, 
    requiredFields: ['currentOffering', 'businessCategory', 'currentCustomers', 'operatingScope', 'productionCapacity'], 
    applicable: () => true 
  },
  { 
    key: 'export_intent', 
    title: 'Export Intent', 
    desc: 'What you want to export and how', 
    icon: <Rocket size={20} />, 
    requiredFields: ['exportMode', 'exportStatus', 'exportSameAsIndia', 'exportRole', 'likelyBuyer', 'hasBuyerLeads'], 
    applicable: () => true 
  },
  { 
    key: 'market_interests', 
    title: 'Market Interests', 
    desc: 'Where you want to export and why', 
    icon: <Globe size={20} />, 
    requiredFields: ['hasTargetMarket'], 
    applicable: () => true 
  },
];

function isSectionComplete(section: SectionConfig, data: ProfileData): boolean {
  if (!section.applicable(data)) return true;

  if (section.key === 'market_interests') {
    if (data.hasTargetMarket === 'No') return true;
    if (data.hasTargetMarket === 'Yes') {
      return !!(data.targetCountries && data.marketReasons);
    }
    return false;
  }

  if (section.requiredFields.length === 0) return true;
  return section.requiredFields.every(f => data[f] && String(data[f]).trim() !== '');
}

function computePercent(data: ProfileData): number {
  const applicable = SECTIONS.filter(s => s.applicable(data));
  if (applicable.length === 0) return 0;
  const done = applicable.filter(s => isSectionComplete(s, data)).length;
  return Math.round((done / applicable.length) * 100);
}

// ======= Dynamic Export Products Component =======

interface ExportProduct {
  id: string;
  name: string;
  code: string;
  type: 'HS' | 'SAC';
  goodsType?: string; goodsTypeOther?: string; goodsMaterial?: string; goodsForm?: string;
  goodsTraits?: string; goodsRequirements?: string; goodsNeedApproval?: string;
  goodsRestricted?: string;
  serviceType?: string; serviceTypeOther?: string; serviceDelivery?: string;
  serviceBilling?: string; serviceSensitive?: string; serviceForexPayments?: string;
}

function ExportProductsManager({ value, onChange }: { value: string | undefined | null; onChange: (v: string) => void }) {
  const products: ExportProduct[] = value ? JSON.parse(value) : [];
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const update = (newList: ExportProduct[]) => onChange(JSON.stringify(newList));
  
  const updateProduct = (id: string, field: keyof ExportProduct, val: string) => {
    const newList = products.map(p => p.id === id ? { ...p, [field]: val } : p);
    update(newList);
  };

  return (
    <div style={{ marginTop: 24, padding: '24px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <h4 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Products/Services Roster</h4>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            List all the products or services you wish to export, along with their detailed characteristics.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => {
            const newId = Date.now().toString();
            update([...products, { id: newId, name: '', code: '', type: 'HS' }]);
            setExpandedId(newId);
          }}>
            <Plus size={14} /> Add Goods (HS)
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => {
            const newId = (Date.now() + 1).toString();
            update([...products, { id: newId, name: '', code: '', type: 'SAC' }]);
            setExpandedId(newId);
          }}>
            <Plus size={14} /> Add Service (SAC)
          </button>
        </div>
      </div>

      {products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-tertiary)', background: 'rgba(0,0,0,0.1)', borderRadius: 'var(--radius-sm)' }}>
          No products or services added yet. Please add at least one intended export.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {products.map((p, i) => {
            const isExpanded = expandedId === p.id;
            return (
              <div key={p.id} style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', border: `1px solid ${isExpanded ? 'var(--accent-primary)' : 'var(--border-secondary)'}` }}>
                {/* Header Row */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 16px', flexWrap: 'wrap' }}>
                  <div style={{ width: 80 }}>
                    <span className={`badge ${p.type === 'HS' ? 'badge-warning' : 'badge-info'}`}>{p.type === 'HS' ? 'Goods' : 'Service'}</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <input className="form-input" style={{ padding: '8px 12px', margin: 0 }} value={p.name} onChange={e => {
                      updateProduct(p.id, 'name', e.target.value);
                    }} placeholder="Product/Service Name" />
                  </div>
                  <div style={{ width: 140 }}>
                    <input className="form-input" style={{ padding: '8px 12px', margin: 0 }} value={p.code} onChange={e => {
                      updateProduct(p.id, 'code', e.target.value.replace(/[^0-9]/g, ''));
                    }} placeholder={`${p.type} Code`} maxLength={8} />
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExpandedId(isExpanded ? null : p.id)} style={{ color: 'var(--text-secondary)' }}>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => {
                    const n = [...products]; n.splice(i, 1); update(n);
                  }} style={{ color: 'var(--status-error)' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
                
                {/* Expanded Form */}
                {isExpanded && (
                  <div style={{ padding: '20px', borderTop: '1px solid var(--border-primary)', background: 'var(--bg-tertiary)' }}>
                    {p.type === 'HS' ? (
                      <div className="grid-2">
                        <SelectField label="Goods Type" value={p.goodsType || ''} options={GOODS_TYPES} onChange={v => updateProduct(p.id, 'goodsType', v)} required />
                        {p.goodsType === 'Other' && (
                          <TextField label="Specify Goods Type" value={p.goodsTypeOther || ''} onChange={v => updateProduct(p.id, 'goodsTypeOther', v)} placeholder="e.g., Solar Panels" required />
                        )}
                        <TextField label="What is the product made of?" value={p.goodsMaterial || ''} onChange={v => updateProduct(p.id, 'goodsMaterial', v)} required />
                        <MultiSelectDropdownField label="Export Form" value={p.goodsForm || ''} options={GOODS_FORMS} onChange={v => updateProduct(p.id, 'goodsForm', v)} required />
                        <MultiSelectDropdownField label="Applicable Traits" value={p.goodsTraits || ''} options={GOODS_TRAITS} onChange={v => updateProduct(p.id, 'goodsTraits', v)} required />
                        <MultiSelectDropdownField label="Specific Requirements" value={p.goodsRequirements || ''} options={GOODS_REQS} onChange={v => updateProduct(p.id, 'goodsRequirements', v)} required />
                        <SelectField label="Need special approval/testing?" value={p.goodsNeedApproval || ''} options={YES_NO_NOTSURE} onChange={v => updateProduct(p.id, 'goodsNeedApproval', v)} required />
                        <SelectField label="Is the product restricted?" value={p.goodsRestricted || ''} options={YES_NO_NOTSURE} onChange={v => updateProduct(p.id, 'goodsRestricted', v)} required />
                      </div>
                    ) : (
                      <div className="grid-2">
                        <SelectField label="Service Type" value={p.serviceType || ''} options={SERVICE_TYPES} onChange={v => updateProduct(p.id, 'serviceType', v)} required />
                        {p.serviceType === 'Other' && (
                          <TextField label="Specify Service Type" value={p.serviceTypeOther || ''} onChange={v => updateProduct(p.id, 'serviceTypeOther', v)} placeholder="e.g., Architecture Design" required />
                        )}
                        <SelectField label="Delivery Method" value={p.serviceDelivery || ''} options={SERVICE_DELIVERY} onChange={v => updateProduct(p.id, 'serviceDelivery', v)} required />
                        <SelectField label="Billing Model" value={p.serviceBilling || ''} options={SERVICE_BILLING} onChange={v => updateProduct(p.id, 'serviceBilling', v)} required />
                        <MultiChipField label="Sensitive areas involved?" value={p.serviceSensitive || ''} options={SERVICE_SENSITIVE} onChange={v => updateProduct(p.id, 'serviceSensitive', v)} required />
                        <SelectField label="Foreign currency payments?" value={p.serviceForexPayments || ''} options={FOREX_PAYMENTS} onChange={v => updateProduct(p.id, 'serviceForexPayments', v)} required />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ======= Main Component =======

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData>({});
  const [original, setOriginal] = useState<ProfileData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>('business_basics');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');

  const fetchProfile = useCallback(async () => {
    try {
      const [profileRes, authRes] = await Promise.all([
        fetch('/api/profile'),
        fetch('/api/auth/me'),
      ]);
      const data = await profileRes.json();
      const authData = await authRes.json();
      if (data.profile) {
        setProfile(data.profile);
        setOriginal(data.profile);
      }
      if (authData.user) {
        setUserEmail(authData.user.email || '');
        setUserPhone(authData.user.phone || '');
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const updateField = (field: string, value: string) => {
    setProfile(p => ({ ...p, [field]: value }));
  };

  const handleSaveSection = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        setOriginal(data.profile);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } catch { /* ignore */ }
    setSaving(false);
  };

  const handleCancel = () => {
    setProfile(original);
  };

  const completionPercent = computePercent(profile);
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (completionPercent / 100) * circumference;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-secondary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: 12 }}>Loading profile...</p>
      </div>
    );
  }

  const renderSectionContent = (sectionKey: string) => {
    switch (sectionKey) {
      case 'business_basics':
        return (
          <div className="grid-2">
            {/* Read-only Email & Phone */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Email <Lock size={12} style={{ color: 'var(--text-tertiary)' }} />
                <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontWeight: 400 }}>Cannot be changed</span>
              </label>
              <input className="form-input" value={userEmail} disabled
                style={{ opacity: 0.6, cursor: 'not-allowed', background: 'var(--bg-tertiary)' }} />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Phone <Lock size={12} style={{ color: 'var(--text-tertiary)' }} />
                <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontWeight: 400 }}>Cannot be changed</span>
              </label>
              <input className="form-input" value={userPhone} disabled
                style={{ opacity: 0.6, cursor: 'not-allowed', background: 'var(--bg-tertiary)' }} />
            </div>
            <TextField label="Business Name" value={profile.businessName || ''} onChange={v => updateField('businessName', v)} required placeholder="Your business name" />
            <SelectField label="Legal Setup" value={profile.legalSetup || ''} options={LEGAL_SETUPS} onChange={v => updateField('legalSetup', v)} required />
            {profile.legalSetup === 'Other' && (
              <TextField label="Specify Legal Setup" value={profile.legalSetupOther || ''} onChange={v => updateField('legalSetupOther', v)} placeholder="e.g., Trust, Society" required />
            )}
            <SelectField label="State in India" value={profile.stateInIndia || ''} options={INDIAN_STATES} onChange={v => updateField('stateInIndia', v)} required />
            <TextField label="City" value={profile.city || ''} onChange={v => updateField('city', v)} required placeholder="e.g., Mumbai" />
            <TextField label="Year Business Started" value={profile.yearStarted || ''} onChange={v => updateField('yearStarted', v)} placeholder="e.g., 2018" required />
            <SelectField label="Team Size" value={profile.teamSize || ''} options={TEAM_SIZES} onChange={v => updateField('teamSize', v)} required />
            <SelectField label="Current Business Stage" value={profile.businessStage || ''} options={BUSINESS_STAGES} onChange={v => updateField('businessStage', v)} required />
            <SelectField label="Approximate Monthly Revenue" value={profile.revenueBand || ''} options={REVENUE_BANDS} onChange={v => updateField('revenueBand', v)} required />
            <SelectField label="Business Type" value={profile.businessTypeDesc || ''} options={BUSINESS_TYPE_OPTIONS} onChange={v => updateField('businessTypeDesc', v)} required />
          </div>
        );
      case 'current_business':
        return (
          <>
            <TextField label="What do you currently sell or provide in India?" value={profile.currentOffering || ''} onChange={v => updateField('currentOffering', v)} required multiline placeholder="Describe your products or services..." />
            <div className="grid-2">
              <SelectField label="Business Category" value={profile.businessCategory || ''} options={BUSINESS_CATEGORIES} onChange={v => updateField('businessCategory', v)} required />
              {profile.businessCategory === 'Other' && (
                <TextField label="Specify Category" value={profile.businessCategoryOther || ''} onChange={v => updateField('businessCategoryOther', v)} placeholder="e.g., Renewable Energy" required />
              )}
              <MultiChipField label="Who do you currently sell to?" value={profile.currentCustomers || ''} options={CURRENT_CUSTOMERS} onChange={v => updateField('currentCustomers', v)} required />
              <SelectField label="Operating Scope" value={profile.operatingScope || ''} options={OPERATING_SCOPES} onChange={v => updateField('operatingScope', v)} required />
            </div>
            <TextField label="Current Production / Service Capacity" value={profile.productionCapacity || ''} onChange={v => updateField('productionCapacity', v)} multiline placeholder="Describe your Consultantpacity..." required />
          </>
        );
      case 'export_intent':
        return (
          <div className="grid-2">
            <SelectField label="What do you want to export?" value={profile.exportMode || ''} options={EXPORT_MODES} onChange={v => updateField('exportMode', v)} required />
            <SelectField label="Are you already exporting?" value={profile.exportStatus || ''} options={EXPORT_STATUSES} onChange={v => updateField('exportStatus', v)} required />
            <SelectField label="Do you wish to Export the same Products/Services that you currently provide Domestically?" value={profile.exportSameAsIndia || ''} options={EXPORT_SAME} onChange={v => updateField('exportSameAsIndia', v)} required />
            <SelectField label="Your role in the export" value={profile.exportRole || ''} options={EXPORT_ROLES} onChange={v => updateField('exportRole', v)} required />
            <MultiSelectDropdownField label="Likely buyer abroad" value={profile.likelyBuyer || ''} options={LIKELY_BUYERS} onChange={v => updateField('likelyBuyer', v)} required />
            <SelectField label="Do you have buyer leads?" value={profile.hasBuyerLeads || ''} options={BUYER_LEADS} onChange={v => updateField('hasBuyerLeads', v)} required />
            
            <div style={{ gridColumn: '1 / -1' }}>
              <ExportProductsManager value={profile.exportProducts} onChange={v => updateField('exportProducts', v)} />
            </div>
          </div>
        );
      case 'market_interests':
        return (
          <>
            <div className="grid-2">
              <SelectField label="Have you selected a target market?" value={profile.hasTargetMarket || ''} options={['Yes', 'No']} onChange={v => updateField('hasTargetMarket', v)} required />
            </div>
            {profile.hasTargetMarket === 'Yes' && (
              <>
                <MultiSelectDropdownField label="Target countries / regions" value={profile.targetCountries || ''} options={REGIONS} onChange={v => updateField('targetCountries', v)} required />
                <MultiSelectDropdownField label="Why these markets?" value={profile.marketReasons || ''} options={MARKET_REASONS} onChange={v => updateField('marketReasons', v)} required />
              </>
            )}
          </>
        );
      default:
        return null;
    }
  };

  const getCompletionLabel = () => {
    if (completionPercent >= 100) return 'Profile Complete';
    if (completionPercent >= 80) return `Profile ${completionPercent}% Complete`;
    if (completionPercent >= 40) return `Profile ${completionPercent}% Complete`;
    return `Profile ${completionPercent}% Complete`;
  };

  return (
    <>
      {/* Save Notification */}
      {saved && (
        <div className="alert alert-success animate-in" style={{ marginBottom: 20, position: 'sticky', top: 80, zIndex: 50 }}>
          <CheckCircle2 size={16} /> Profile saved successfully!
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{
            fontSize: 28, fontWeight: 700, marginBottom: 6,
            background: 'linear-gradient(135deg, var(--text-primary), var(--text-secondary))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            Your Profile
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
            Complete your profile to unlock smarter export guidance.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => router.push('/dashboard')}>
            <ArrowLeft size={16} /> Dashboard
          </button>
          <button className="btn btn-primary" onClick={handleSaveSection} disabled={saving}>
            {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={16} />}
            Save All
          </button>
        </div>
      </div>

      {/* Completion Overview */}
      <div className="glass-card no-hover animate-in" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 24, padding: '20px 28px' }}>
        {/* Circular gauge */}
        <div style={{ position: 'relative', width: 80, height: 80, flexShrink: 0 }}>
          <svg width="80" height="80" viewBox="0 0 80 80" style={{ transform: 'rotate(-90deg)' }}>
            <defs>
              <linearGradient id="profileGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent-primary)" />
                <stop offset="100%" stopColor="var(--accent-secondary)" />
              </linearGradient>
            </defs>
            <circle cx="40" cy="40" r="36" fill="none" stroke="var(--bg-tertiary)" strokeWidth="6" />
            <circle cx="40" cy="40" r="36" fill="none" stroke="url(#profileGaugeGrad)" strokeWidth="6"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 20, fontWeight: 700 }}>{completionPercent}%</span>
          </div>
        </div>

        {/* Status */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 16 }}>{getCompletionLabel()}</span>
            {completionPercent >= 100 && <span className="badge badge-success">✓ Complete</span>}
            {completionPercent > 0 && completionPercent < 100 && <span className="badge badge-warning">In Progress</span>}
            {completionPercent === 0 && <span className="badge badge-info">Not Started</span>}
          </div>
          <div className="progress-bar" style={{ height: 6 }}>
            <div className="progress-fill" style={{ width: `${completionPercent}%` }} />
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 12, color: 'var(--text-secondary)' }}>
            {SECTIONS.filter(s => s.applicable(profile)).map((s, idx) => (
              <span key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {isSectionComplete(s, profile) ? (
                  <CheckCircle2 size={12} style={{ color: 'var(--accent-primary)' }} />
                ) : (
                  <span style={{ width: 12, height: 12, borderRadius: '50%', border: '2px solid var(--border-primary)', display: 'inline-block' }} />
                )}
                <span className="hide-on-mobile">{s.title.split(' ')[0]}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {SECTIONS.map((section, idx) => {
          if (!section.applicable(profile)) return null;
          const isOpen = openSection === section.key;
          const complete = isSectionComplete(section, profile);

          return (
            <div key={section.key} className={`glass-card no-hover animate-in ${idx > 0 ? `animate-in-delay-${Math.min(idx, 3)}` : ''}`}
              style={{ overflow: 'visible', padding: 0 }}>
              {/* Section Header */}
              <button
                onClick={() => setOpenSection(isOpen ? null : section.key)}
                style={{
                  width: '100%', padding: '18px 24px',
                  display: 'flex', alignItems: 'center', gap: 14,
                  background: 'transparent', border: 'none',
                  color: 'var(--text-primary)', cursor: 'pointer',
                  fontFamily: 'inherit', textAlign: 'left',
                  transition: 'background var(--transition-fast)',
                }}
                id={`profile-section-${section.key}`}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 'var(--radius-md)',
                  background: complete ? 'rgba(6, 214, 160, 0.1)' : 'var(--bg-tertiary)',
                  color: complete ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {section.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{section.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{section.desc}</div>
                </div>
                {complete ? (
                  <span className="badge badge-success" style={{ fontSize: 10 }}>Complete</span>
                ) : (
                  <span className="badge badge-warning" style={{ fontSize: 10 }}>Incomplete</span>
                )}
                {isOpen ? <ChevronUp size={18} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} /> : <ChevronDown size={18} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />}
              </button>

              {/* Section Body */}
              {isOpen && (
                <div style={{
                  padding: '0 24px 24px',
                  borderTop: '1px solid var(--border-primary)',
                  paddingTop: 20,
                }}>
                  {renderSectionContent(section.key)}

                  <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
                    <button className="btn btn-ghost btn-sm" onClick={handleCancel}>
                      <X size={14} /> Cancel
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={handleSaveSection} disabled={saving}>
                      {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={14} />}
                      Save Section
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
