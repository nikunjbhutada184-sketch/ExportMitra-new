'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowLeft, CheckCircle2, Sparkles, Building2, Package, Globe, X } from 'lucide-react';

const BUSINESS_TYPES = [
  'Manufacturer',
  'Trader / Distributor',
  'Service Provider',
  'Manufacturer + Trader',
  'Service Provider + Trader',
];

// Dynamic categories based on business type
const MANUFACTURING_CATEGORIES = [
  'Food / Agriculture',
  'Textiles / Garments',
  'Handicrafts / Lifestyle',
  'Chemicals',
  'Pharma / Healthcare',
  'Cosmetics / Personal Care',
  'Electronics / Electrical',
  'Machinery / Industrial Goods',
  'Automotive / Auto Parts',
  'Metals / Engineering',
  'Other',
];

const SERVICE_CATEGORIES = [
  'Software / IT',
  'Professional Services',
  'Logistics / Support Services',
  'Other',
];

const TRADING_CATEGORIES = [
  'Food / Agriculture',
  'Textiles / Garments',
  'Handicrafts / Lifestyle',
  'Chemicals',
  'Pharma / Healthcare',
  'Cosmetics / Personal Care',
  'Electronics / Electrical',
  'Machinery / Industrial Goods',
  'Automotive / Auto Parts',
  'Metals / Engineering',
  'Other',
];

function getCategoriesForType(type: string): string[] {
  switch (type) {
    case 'Manufacturer':
      return MANUFACTURING_CATEGORIES;
    case 'Trader / Distributor':
      return TRADING_CATEGORIES;
    case 'Service Provider':
      return SERVICE_CATEGORIES;
    case 'Manufacturer + Trader':
      // Union of manufacturing + trading (they're the same in practice)
      return MANUFACTURING_CATEGORIES;
    case 'Service Provider + Trader': {
      // Merge service + trading categories, deduplicate
      const merged = [...SERVICE_CATEGORIES.filter(c => c !== 'Other'), ...TRADING_CATEGORIES];
      return [...new Set(merged)];
    }
    default:
      return [...MANUFACTURING_CATEGORIES, ...SERVICE_CATEGORIES.filter(c => !MANUFACTURING_CATEGORIES.includes(c))];
  }
}

const EXPORT_MODES = [
  'Goods',
  'Services',
  'Both',
];

const EXPORT_STATUSES = [
  'No, not yet',
  'Yes, occasionally',
  'Yes, regularly',
];

const REGIONS = [
  'GCC / Middle East',
  'USA / Canada',
  'Europe',
  'Africa',
  'South Asia',
  'Southeast Asia',
  'Australia / New Zealand',
  'Latin America',
];

const STEP_LABELS = ['Business Identity', 'Export Activity', 'Market Readiness'];
const STEP_ICONS = [Building2, Package, Globe];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [data, setData] = useState({
    // Screen 1
    businessName: '',
    businessTypeDesc: '',
    businessCategory: '',
    businessCategoryOther: '',
    // Screen 2
    currentOffering: '',
    exportMode: '',
    exportOffering: '',
    exportStatus: '',
    // Screen 3
    hasTargetMarket: 'Yes',
    targetCountries: [] as string[],
    // Other country support
    showOtherInput: false,
    otherCountryInput: '',
    customCountries: [] as string[],
  });

  const canProceed = () => {
    switch (step) {
      case 0: return !!data.businessName.trim() && !!data.businessTypeDesc && !!data.businessCategory && (data.businessCategory !== 'Other' || !!data.businessCategoryOther.trim());
      case 1: return !!data.currentOffering.trim() && !!data.exportMode && !!data.exportOffering.trim() && !!data.exportStatus;
      case 2: return data.targetCountries.length > 0 || data.customCountries.length > 0;
      default: return false;
    }
  };

  const toggleRegion = (val: string) => {
    if (val === '➕ Other') {
      setData(p => ({ ...p, showOtherInput: !p.showOtherInput }));
      return;
    }
    setData(p => ({
      ...p,
      targetCountries: p.targetCountries.includes(val)
        ? p.targetCountries.filter(c => c !== val)
        : [...p.targetCountries, val],
    }));
  };

  const addCustomCountry = () => {
    const input = data.otherCountryInput.trim();
    if (!input) return;
    // Support comma-separated entries
    const entries = input.split(',').map(s => s.trim()).filter(s => s.length > 0);
    setData(p => ({
      ...p,
      customCountries: [...new Set([...p.customCountries, ...entries])],
      otherCountryInput: '',
    }));
  };

  const removeCustomCountry = (country: string) => {
    setData(p => ({
      ...p,
      customCountries: p.customCountries.filter(c => c !== country),
    }));
  };

  const handleBusinessTypeChange = (v: string) => {
    // Reset business category when type changes
    setData(p => ({ ...p, businessTypeDesc: v, businessCategory: '', businessCategoryOther: '' }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Merge targetCountries + customCountries for submission
      const allCountries = [...data.targetCountries, ...data.customCountries];
      const submitData = {
        ...data,
        targetCountries: allCountries,
      };
      // Remove UI-only fields
      const { showOtherInput, otherCountryInput, customCountries, ...cleanData } = submitData;
      
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanData),
      });
      if (res.ok) {
        setLoading(false);
        setShowSuccessModal(true);
      }
    } catch {
      setLoading(false);
    }
  };

  const renderDropdown = (
    options: string[],
    selected: string,
    onSelect: (val: string) => void,
    placeholder: string = 'Select an option'
  ) => (
    <select 
      className="form-select" 
      value={selected} 
      onChange={e => onSelect(e.target.value)}
      style={{
        width: '100%',
        padding: '12px 14px',
        background: 'var(--bg-tertiary)',
        border: '1px solid var(--border-primary)',
        borderRadius: 'var(--radius-md)',
        color: 'var(--text-primary)',
        fontSize: '14px',
        appearance: 'none',
      }}
    >
      <option value="" disabled>{placeholder}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  );

  const renderVerticalCheckboxes = (
    options: string[],
    selected: string[],
    onToggle: (val: string) => void
  ) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {options.map((opt) => (
        <label 
          key={opt}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: 'var(--bg-tertiary)',
            border: `1px solid ${selected.includes(opt) ? 'var(--accent-primary)' : 'var(--border-primary)'}`,
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)'
          }}
        >
          <input
            type="checkbox"
            checked={selected.includes(opt)}
            onChange={() => onToggle(opt)}
            style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{opt}</span>
        </label>
      ))}
    </div>
  );

  // Get dynamic categories based on selected business type
  const dynamicCategories = data.businessTypeDesc ? getCategoriesForType(data.businessTypeDesc) : [];

  const steps = [
    // Screen 1: Basic Business Identity
    <div key="0">
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Tell us about your business</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 28 }}>This helps us customize your export compliance experience.</p>

      <div className="form-group" style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>1. Enter your business name <span style={{ color: 'var(--status-error)' }}>*</span></label>
        <input className="form-input" placeholder="e.g., Acme Exports"
          value={data.businessName}
          onChange={e => setData(p => ({ ...p, businessName: e.target.value }))}
          id="onboarding-business-name"
        />
      </div>

      <div className="form-group" style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>2. What best describes your business today? <span style={{ color: 'var(--status-error)' }}>*</span></label>
        {renderDropdown(BUSINESS_TYPES, data.businessTypeDesc, v => handleBusinessTypeChange(v))}
      </div>

      <div className="form-group" style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>3. Which category best fits your business? <span style={{ color: 'var(--status-error)' }}>*</span></label>
        {data.businessTypeDesc ? (
          renderDropdown(dynamicCategories, data.businessCategory, v => setData(p => ({ ...p, businessCategory: v, businessCategoryOther: '' })))
        ) : (
          <select className="form-select" disabled style={{
            width: '100%', padding: '12px 14px', background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)',
            color: 'var(--text-tertiary)', fontSize: '14px', appearance: 'none',
          }}>
            <option>Select business type first</option>
          </select>
        )}
      </div>

      {data.businessCategory === 'Other' && (
        <div className="form-group animate-in" style={{ marginTop: -12, marginBottom: 24 }}>
          <label className="form-label">Please specify your business category <span style={{ color: 'var(--status-error)' }}>*</span></label>
          <input className="form-input" placeholder="e.g., Renewable Energy Equipment"
            value={data.businessCategoryOther}
            onChange={e => setData(p => ({ ...p, businessCategoryOther: e.target.value }))}
          />
        </div>
      )}
    </div>,

    // Screen 2: Current & Intended Export Activity
    <div key="1">
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Your export activity</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 28 }}>Tell us what you sell now and what you want to export.</p>

      <div className="form-group" style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>1. What do you currently sell or provide in India? <span style={{ color: 'var(--status-error)' }}>*</span></label>
        <textarea className="form-textarea" placeholder="Describe your current products or services in India..."
          value={data.currentOffering}
          onChange={e => setData(p => ({ ...p, currentOffering: e.target.value }))}
          rows={3}
          id="onboarding-current-offering"
        />
      </div>

      <div className="form-group" style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>2. What do you want to export from India? <span style={{ color: 'var(--status-error)' }}>*</span></label>
        {renderDropdown(EXPORT_MODES, data.exportMode, v => setData(p => ({ ...p, exportMode: v })))}
      </div>

      <div className="form-group" style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>3. What exactly do you want to export? <span style={{ color: 'var(--status-error)' }}>*</span></label>
        <textarea className="form-textarea" placeholder="Describe the specific products or services you plan to export..."
          value={data.exportOffering}
          onChange={e => setData(p => ({ ...p, exportOffering: e.target.value }))}
          rows={3}
          id="onboarding-export-offering"
        />
      </div>

      <div className="form-group" style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>4. Are you already exporting? <span style={{ color: 'var(--status-error)' }}>*</span></label>
        {renderDropdown(EXPORT_STATUSES, data.exportStatus, v => setData(p => ({ ...p, exportStatus: v })))}
      </div>
    </div>,

    // Screen 3: Market Readiness Starter
    <div key="2">
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Target market</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 28 }}>Almost done! Tell us where you are headed.</p>

      <div className="animate-in" style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>1. Which countries or regions are you interested in? <span style={{ color: 'var(--status-error)' }}>*</span></label>
        {renderVerticalCheckboxes(REGIONS, data.targetCountries, toggleRegion)}
        
        {/* Other Country Option */}
        <label 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: 'var(--bg-tertiary)',
            border: `1px solid ${data.showOtherInput ? 'var(--accent-primary)' : 'var(--border-primary)'}`,
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            marginTop: 10,
          }}
          onClick={() => setData(p => ({ ...p, showOtherInput: !p.showOtherInput }))}
        >
          <input
            type="checkbox"
            checked={data.showOtherInput}
            onChange={() => {}}
            style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '14px', color: 'var(--accent-primary)', fontWeight: 500 }}>➕ Other (enter manually)</span>
        </label>

        {/* Custom country input */}
        {data.showOtherInput && (
          <div className="animate-in" style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <input
                className="form-input"
                placeholder="e.g., Japan, Brazil — comma-separated"
                value={data.otherCountryInput}
                onChange={e => setData(p => ({ ...p, otherCountryInput: e.target.value }))}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomCountry(); } }}
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={addCustomCountry}
                disabled={!data.otherCountryInput.trim()}
              >
                Add
              </button>
            </div>
            {/* Custom country tags */}
            {data.customCountries.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {data.customCountries.map(c => (
                  <span key={c} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '6px 12px', borderRadius: 999,
                    background: 'var(--accent-glow)', border: '1px solid var(--accent-primary)',
                    color: 'var(--accent-primary)', fontSize: 13, fontWeight: 500,
                  }}>
                    {c}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => removeCustomCountry(c)} />
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
  ];

  return (
    <div className="auth-page" style={{ minHeight: '100vh', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 660, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48,
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            borderRadius: 'var(--radius-md)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 800, color: 'var(--bg-primary)',
            boxShadow: 'var(--shadow-glow)',
            marginBottom: 12,
          }}>E</div>
          <h1 style={{
            fontSize: 20, fontWeight: 700,
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>ExportMitra</h1>
        </div>

        {/* Progress Stepper */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 36, padding: '0 20px' }}>
          {STEP_LABELS.map((label, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <React.Fragment key={i}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: i <= step ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'var(--bg-tertiary)',
                    color: i <= step ? 'var(--bg-primary)' : 'var(--text-tertiary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: i === step ? 'var(--shadow-glow-strong)' : 'none',
                    transition: 'all var(--transition-base)',
                  }}>
                    {i < step ? <CheckCircle2 size={18} /> : <Icon size={18} />}
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: i <= step ? 600 : 500,
                    color: i <= step ? 'var(--text-primary)' : 'var(--text-tertiary)',
                    textAlign: 'center',
                  }}>{label}</span>
                </div>
                {i < STEP_LABELS.length - 1 && (
                  <div style={{
                    flex: 0.5, height: 2, marginBottom: 22,
                    background: i < step ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                    transition: 'background var(--transition-base)',
                  }} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="glass-card no-hover animate-in" key={step} style={{ padding: '32px 28px', marginBottom: 20 }}>
          {steps[step]}
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
          {step > 0 ? (
            <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)} id="onboarding-back">
              <ArrowLeft size={16} /> Back
            </button>
          ) : <div />}

          {step < steps.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setStep(s => s + 1)} disabled={!canProceed()} id="onboarding-next">
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={loading || !canProceed()} id="onboarding-finish">
              <Sparkles size={18} />
              {loading ? 'Setting up your account...' : 'Finish Onboarding'}
            </button>
          )}
        </div>

        {/* Step counter */}
        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--text-tertiary)' }}>
          Step {step + 1} of {steps.length}
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
        }}>
          <div className="glass-card animate-in" style={{
            maxWidth: 480, width: '90%', padding: 40, textAlign: 'center', margin: '0 auto',
            border: '1px solid var(--accent-primary)',
            boxShadow: 'var(--shadow-glow-strong)'
          }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%', background: 'rgba(6, 214, 160, 0.1)',
              color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px',
            }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Your account has been created successfully.</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 16, lineHeight: 1.5, marginBottom: 32 }}>
              Complete your profile to unlock all benefits like BI Tools, Compliance, Checklist, Recommendations, and more.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <button 
                onClick={() => router.push('/profile')} 
                className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}
              >
                Complete Profile Now
              </button>
              <button 
                onClick={() => router.push('/dashboard')} 
                className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }}
              >
                Maybe Later / Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
