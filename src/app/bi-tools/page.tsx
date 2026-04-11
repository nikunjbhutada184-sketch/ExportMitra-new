'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Globe, TrendingUp, TrendingDown, Minus, Star, ArrowUpRight, ArrowDownRight,
  DollarSign, Sparkles, Award, ChevronRight, ChevronDown, ChevronUp,
  Package, Loader2, AlertCircle, RefreshCcw, ShoppingBag, X,
  Target, Zap, Shield, BarChart3, Lightbulb, Layers,
} from 'lucide-react';
import ProfileGate from '@/components/layout/ProfileGate';

/* ============================================================
   TYPES
   ============================================================ */
interface ExportProduct {
  id: string;
  name: string;
  code: string;
  type: 'HS' | 'SAC';
}

interface CountryDetail {
  marketDemand: string;
  importTrends: string;
  competitionLevel: string;
  entryDifficulty: string;
  opportunities: string;
  suggestedVariations: string;
}

interface CountryData {
  name: string;
  flag: string;
  reasoning: string;
  marketStatus: 'Growing' | 'Stable' | 'Emerging' | 'Saturated';
  rating: number;
  demand: number;
  ease: number;
  competition: number;
  pricing: number;
  justification: string;
  currency: string;
  detail: CountryDetail;
  // Added from exchange rate API
  exchangeRate?: number;
  exchangeDirection?: 'up' | 'down' | 'stable';
}

interface ProfileData {
  businessTypeDesc?: string;
  businessCategory?: string;
  exportMode?: string;
  exportOffering?: string;
  goodsType?: string;
  goodsTypeOther?: string;
  goodsProductCode?: string;
  serviceType?: string;
  serviceTypeOther?: string;
  serviceAccountingCode?: string;
  exportProducts?: string;
  targetCountries?: string;
}

/* ============================================================
   COMPONENT: Circular Score
   ============================================================ */
function CircularScore({ score, size = 64, label }: { score: number; size?: number; label?: string }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? 'var(--status-success)' : score >= 60 ? 'var(--accent-primary)' : score >= 40 ? 'var(--status-warning)' : 'var(--status-error)';
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-tertiary)" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: size * 0.28, fontWeight: 700, color }}>{score}</span>
        {label && <span style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>{label}</span>}
      </div>
    </div>
  );
}

/* ============================================================
   COMPONENT: Country Detail Panel
   ============================================================ */
function CountryDetailPanel({ country, onClose }: { country: CountryData; onClose: () => void }) {
  const detailItems = [
    { icon: <Target size={16} />, label: 'Market Demand', value: country.detail.marketDemand, color: 'var(--accent-primary)' },
    { icon: <TrendingUp size={16} />, label: 'Import Trends', value: country.detail.importTrends, color: 'var(--status-success)' },
    { icon: <Shield size={16} />, label: 'Competition Level', value: country.detail.competitionLevel, color: 'var(--status-warning)' },
    { icon: <Zap size={16} />, label: 'Entry Difficulty', value: country.detail.entryDifficulty, color: 'var(--status-error)' },
    { icon: <Lightbulb size={16} />, label: 'Product Opportunities', value: country.detail.opportunities, color: '#a78bfa' },
    { icon: <Layers size={16} />, label: 'Suggested Variations', value: country.detail.suggestedVariations, color: '#f472b6' },
  ];

  return (
    <div className="glass-card no-hover animate-in" style={{
      background: 'linear-gradient(135deg, rgba(0,180,216,0.06), rgba(6,214,160,0.04))',
      border: '1px solid rgba(0,180,216,0.25)',
      marginTop: 8,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 32 }}>{country.flag}</span>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>{country.name} — Detailed Analysis</h3>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>AI-generated insights for your product</p>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--border-primary)',
            background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <X size={14} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
        {detailItems.map((item) => (
          <div key={item.label} style={{
            padding: '16px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)',
            borderLeft: `3px solid ${item.color}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ color: item.color }}>{item.icon}</div>
              <span style={{ fontSize: 13, fontWeight: 600, color: item.color }}>{item.label}</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function BIToolsPage() {
  const [activeTab, setActiveTab] = useState('countries');
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [products, setProducts] = useState<ExportProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ExportProduct | null>(null);
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCountry, setExpandedCountry] = useState<string | null>(null);

  // Cache: productId -> CountryData[]
  const cacheRef = useRef<Map<string, CountryData[]>>(new Map());

  /* ---- Fetch profile & products on mount ---- */
  useEffect(() => {
    const init = async () => {
      try {
        const [profileRes, ratesRes] = await Promise.all([
          fetch('/api/profile'),
          fetch('/api/exchange-rates'),
        ]);

        // Profile
        const profileData = await profileRes.json();
        const bp: ProfileData = profileData.profile || {};
        setProfile(bp);

        // Build product list
        const productList: ExportProduct[] = [];

        // Specific products from exportProducts JSON
        if (bp.exportProducts) {
          try {
            const parsed = JSON.parse(bp.exportProducts) as ExportProduct[];
            parsed.forEach(p => {
              if (p.name && p.name.trim()) {
                productList.push(p);
              }
            });
          } catch { /* ignore parse errors */ }
        }

        // If no specific products, fallback to primary products
        if (productList.length === 0) {
          if (bp.exportMode === 'Goods' || bp.exportMode === 'Both') {
            const goodsName = bp.goodsType === 'Other' ? (bp.goodsTypeOther || bp.exportOffering || 'Primary Product') : (bp.goodsType || bp.exportOffering || 'Primary Product');
            productList.push({
              id: 'primary-goods',
              name: goodsName,
              code: bp.goodsProductCode || '',
              type: 'HS',
            });
          }

          if (bp.exportMode === 'Services' || bp.exportMode === 'Both') {
            const serviceName = bp.serviceType === 'Other' ? (bp.serviceTypeOther || bp.exportOffering || 'Primary Service') : (bp.serviceType || bp.exportOffering || 'Primary Service');
            productList.push({
              id: 'primary-service',
              name: serviceName,
              code: bp.serviceAccountingCode || '',
              type: 'SAC',
            });
          }
        }

        // Fallback: if no products, use businessCategory
        if (productList.length === 0 && bp.businessCategory) {
          productList.push({
            id: 'fallback-category',
            name: bp.businessCategory,
            code: '',
            type: 'HS',
          });
        }

        // Final fallback
        if (productList.length === 0) {
          productList.push({
            id: 'fallback-generic',
            name: bp.exportOffering || 'General Export',
            code: '',
            type: 'HS',
          });
        }

        setProducts(productList);

        // Exchange rates
        if (ratesRes.ok) {
          const rateData = await ratesRes.json();
          if (rateData.conversion_rates) {
            setExchangeRates(rateData.conversion_rates);
          }
        }

        // Auto-select first product
        setSelectedProduct(productList[0]);

      } catch (err) {
        console.error('Init error:', err);
      } finally {
        setPageLoading(false);
      }
    };

    init();
  }, []);

  /* ---- Fetch BI data when product changes ---- */
  const fetchBIData = useCallback(async (product: ExportProduct) => {
    // Check cache
    if (cacheRef.current.has(product.id)) {
      setCountries(cacheRef.current.get(product.id)!);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setExpandedCountry(null);

    try {
      const res = await fetch('/api/bi-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: product.name,
          productCode: product.code,
          productCodeType: product.type,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || `API error ${res.status}`);
      }

      const data = await res.json();
      const enrichedCountries: CountryData[] = (data.countries || []).map((c: CountryData) => {
        const liveRate = exchangeRates[c.currency];
        return {
          ...c,
          exchangeRate: liveRate || undefined,
          exchangeDirection: 'stable' as const,
        };
      });

      setCountries(enrichedCountries);
      // Cache
      cacheRef.current.set(product.id, enrichedCountries);

    } catch (err: any) {
      console.error('BI fetch error:', err);
      setError(err.message || 'Failed to load AI insights');
      setCountries([]);
    } finally {
      setLoading(false);
    }
  }, [exchangeRates]);

  // AI generation is now triggered completely manually or pulled from cache

  /* ---- Helpers ---- */
  const marketStatusColor = (status: string) => {
    switch (status) {
      case 'Growing': return 'badge-success';
      case 'Stable': return 'badge-info';
      case 'Emerging': return 'badge-warning';
      case 'Saturated': return 'badge-error';
      default: return 'badge-info';
    }
  };

  const marketStatusIcon = (status: string) => {
    switch (status) {
      case 'Growing': return '📈';
      case 'Stable': return '➡️';
      case 'Emerging': return '🚀';
      case 'Saturated': return '⚠️';
      default: return '➡️';
    }
  };

  const tabs = [
    { key: 'countries', label: '🌍 Country Suggestions', icon: Globe },
    { key: 'rating', label: '⭐ Country Rating', icon: Star },
    { key: 'currency', label: '💱 Currency Trend', icon: DollarSign },
  ];

  const bestCountry = countries.length > 0 ? countries[0] : null;

  /* ---- Page loading state ---- */
  if (pageLoading) {
    return (
      <ProfileGate>
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <Loader2 size={36} style={{ color: 'var(--accent-primary)', animation: 'spin 1s linear infinite' }} />
          <p style={{ color: 'var(--text-secondary)', marginTop: 16 }}>Loading BI Tools...</p>
        </div>
      </ProfileGate>
    );
  }

  return (
    <ProfileGate>
      {/* ======== PAGE HEADER ======== */}
      <div className="page-header">
        <h1>Business Intelligence</h1>
        <p>AI-driven export insights powered by your profile data</p>
      </div>

      {/* ======== PRODUCT SELECTOR ======== */}
      <div className="glass-card no-hover animate-in" style={{
        marginBottom: 20, padding: '16px 20px',
        background: 'linear-gradient(135deg, rgba(0,180,216,0.08), rgba(6,214,160,0.04))',
        border: '1px solid rgba(0,180,216,0.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <ShoppingBag size={18} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontSize: 14, fontWeight: 600 }}>Select Product for Analysis</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {products.map(p => {
            const isSelected = selectedProduct?.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedProduct(p);
                  if (cacheRef.current.has(p.id)) {
                    setCountries(cacheRef.current.get(p.id)!);
                  } else {
                    setCountries([]);
                    setError(null);
                  }
                }}
                style={{
                  padding: '8px 16px', borderRadius: 999,
                  border: `1px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border-primary)'}`,
                  background: isSelected ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                  color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  fontSize: 13, fontWeight: 500, cursor: 'pointer',
                  transition: 'all 0.2s ease', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                <Package size={13} />
                {p.name}
                {p.code && (
                  <span style={{
                    fontSize: 10, padding: '2px 6px', borderRadius: 4,
                    background: isSelected ? 'rgba(0,180,216,0.2)' : 'rgba(255,255,255,0.05)',
                    color: isSelected ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                  }}>
                    {p.type}: {p.code}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(0,180,216,0.1)', paddingTop: 16 }}>
          <button 
            className="btn btn-primary" 
            onClick={() => selectedProduct && fetchBIData(selectedProduct)} 
            disabled={loading || !selectedProduct}
            style={{ padding: '10px 20px', fontSize: 14 }}
          >
            <Sparkles size={16} /> {countries.length > 0 ? "Regenerate AI Analysis" : "Generate AI Insights"}
          </button>
        </div>
      </div>

      {/* ======== TABS ======== */}
      <div className="tabs" style={{ marginBottom: 24, pointerEvents: loading ? 'none' : 'auto', opacity: loading ? 0.6 : 1 }}>
        {tabs.map(t => (
          <button key={t.key} className={`tab ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ======== LOADING STATE ======== */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-xl)' }}>
          <Sparkles size={40} style={{ color: 'var(--accent-primary)', marginBottom: 20, animation: 'pulse 1.5s infinite' }} />
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Analyzing Global Markets with AI</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Generating insights for <strong style={{ color: 'var(--accent-primary)' }}>{selectedProduct?.name}</strong>...
          </p>
          <p style={{ color: 'var(--text-tertiary)', fontSize: 12, marginTop: 8 }}>This may take 10-20 seconds on first load</p>
        </div>
      )}

      {/* ======== ERROR STATE ======== */}
      {!loading && error && (
        <div className="glass-card no-hover animate-in" style={{
          textAlign: 'center', padding: '60px 20px',
          background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)',
        }}>
          <AlertCircle size={40} style={{ color: 'var(--status-error)', marginBottom: 16 }} />
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Unable to Load Insights</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20, maxWidth: 400, margin: '0 auto 20px' }}>{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (selectedProduct) {
                cacheRef.current.delete(selectedProduct.id);
                fetchBIData(selectedProduct);
              }
            }}
          >
            <RefreshCcw size={14} /> Try Again
          </button>
        </div>
      )}

      {/* ======== 1. COUNTRY SUGGESTIONS ======== */}
      {!loading && !error && bestCountry && activeTab === 'countries' && (
        <>
          {/* Best recommendation banner */}
          <div className="glass-card no-hover animate-in" style={{
            background: 'linear-gradient(135deg, rgba(0,180,216,0.12), rgba(6,214,160,0.08))',
            border: '1px solid rgba(0,180,216,0.3)', marginBottom: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(0,180,216,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={24} style={{ color: 'var(--accent-primary)' }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>Best Recommended: {bestCountry.flag} {bestCountry.name}</h3>
                  <span className="badge badge-success">TOP PICK</span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{bestCountry.reasoning}</p>
                <div style={{ display: 'flex', gap: 12, marginTop: 6, fontSize: 12, flexWrap: 'wrap' }}>
                  <span style={{ color: 'var(--accent-primary)' }}>Rating: {bestCountry.rating}/100</span>
                  <span style={{ color: bestCountry.marketStatus === 'Growing' ? 'var(--status-success)' : 'var(--text-secondary)' }}>
                    {marketStatusIcon(bestCountry.marketStatus)} {bestCountry.marketStatus}
                  </span>
                </div>
              </div>
              <CircularScore score={bestCountry.rating} size={64} label="/100" />
            </div>
          </div>

          {/* Country cards */}
          <div className="grid-2">
            {countries.map((c, i) => (
              <div key={c.name}>
                <div
                  className={`glass-card no-hover animate-in animate-in-delay-${Math.min(i, 3)}`}
                  style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                  onClick={() => setExpandedCountry(expandedCountry === c.name ? null : c.name)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                    <span style={{ fontSize: 32 }}>{c.flag}</span>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{c.name}</h3>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.5 }}>{c.reasoning}</p>
                    </div>
                    <CircularScore score={c.rating} size={52} />
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span className={`badge ${marketStatusColor(c.marketStatus)}`}>
                        {marketStatusIcon(c.marketStatus)} {c.marketStatus}
                      </span>
                      {i === 0 && <span className="badge badge-success">🏆 Best Match</span>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--accent-primary)' }}>
                      <span>View details</span>
                      {expandedCountry === c.name ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </div>
                  </div>
                </div>
                {expandedCountry === c.name && (
                  <CountryDetailPanel country={c} onClose={() => setExpandedCountry(null)} />
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* ======== 2. COUNTRY RATING ======== */}
      {!loading && !error && bestCountry && activeTab === 'rating' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[...countries].sort((a, b) => b.rating - a.rating).map((c, i) => (
            <div key={c.name} className={`glass-card no-hover animate-in animate-in-delay-${Math.min(i, 3)}`}
              style={i === 0 ? {
                background: 'linear-gradient(135deg, rgba(0,180,216,0.08), rgba(6,214,160,0.05))',
                border: '1px solid rgba(0,180,216,0.25)',
              } : undefined}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 30, fontSize: 18, fontWeight: 700, color: i === 0 ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
                  #{i + 1}
                </div>
                <span style={{ fontSize: 28 }}>{c.flag}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600 }}>{c.name}</h3>
                    {i === 0 && <span className="badge badge-success" style={{ fontSize: 10 }}>🏆 Top Rated</span>}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{c.justification}</p>
                </div>
                <CircularScore score={c.rating} size={68} label="/100" />
              </div>
              <div className="grid-4" style={{ gap: 10 }}>
                {[
                  { label: 'Demand', val: c.demand },
                  { label: 'Ease of Export', val: c.ease },
                  { label: 'Competition', val: 100 - c.competition },
                  { label: 'Pricing Potential', val: c.pricing },
                ].map(m => (
                  <div key={m.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      <span>{m.label}</span><span>{m.val}/100</span>
                    </div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <div className="progress-fill" style={{ width: `${m.val}%`, background: m.val >= 80 ? 'var(--status-success)' : m.val >= 60 ? 'var(--accent-primary)' : 'var(--status-warning)' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======== 3. CURRENCY TREND (SIMPLIFIED) ======== */}
      {!loading && !error && bestCountry && activeTab === 'currency' && (
        <div className="grid-2">
          {countries.map((c, i) => {
            const rate = c.exchangeRate || exchangeRates[c.currency];
            const inrPerUnit = rate ? (1 / rate) : null;

            return (
              <div key={c.name} className={`glass-card no-hover animate-in animate-in-delay-${Math.min(i, 3)}`} style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px',
              }}>
                <span style={{ fontSize: 32 }}>{c.flag}</span>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{c.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge badge-info" style={{ fontSize: 11 }}>{c.currency}</span>
                    {inrPerUnit ? (
                      <span style={{ fontSize: 14, fontWeight: 600, fontFamily: 'monospace' }}>
                        1 {c.currency} = ₹{inrPerUnit.toFixed(2)}
                      </span>
                    ) : (
                      <span style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Rate unavailable</span>
                    )}
                  </div>
                </div>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(0,180,216,0.1)',
                  color: 'var(--accent-primary)',
                }}>
                  <DollarSign size={18} />
                </div>
              </div>
            );
          })}

          {/* Summary note */}
          <div className="glass-card no-hover" style={{
            gridColumn: '1 / -1', textAlign: 'center', padding: '16px',
            background: 'rgba(0,180,216,0.04)', border: '1px solid rgba(0,180,216,0.1)',
          }}>
            <p style={{ fontSize: 12, color: 'var(--text-tertiary)', margin: 0 }}>
              💡 Currency rates are live values from ExchangeRate API, refreshed hourly. Showing only currencies for AI-suggested countries.
            </p>
          </div>
        </div>
      )}

      {/* ======== EMPTY STATE ======== */}
      {!loading && !error && countries.length === 0 && !pageLoading && (
        <div className="glass-card no-hover" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Globe size={40} style={{ color: 'var(--text-tertiary)', marginBottom: 16 }} />
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Ready for AI Analysis</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 400, margin: '0 auto 24px' }}>
            Select a product from the list above and click "Generate AI Insights" to launch the analysis using {selectedProduct?.name || 'your profile'}.
          </p>
          <button className="btn btn-primary" onClick={() => selectedProduct && fetchBIData(selectedProduct)} disabled={!selectedProduct || loading}>
            <Sparkles size={16} /> Run Analysis Now
          </button>
        </div>
      )}
    </ProfileGate>
  );
}
