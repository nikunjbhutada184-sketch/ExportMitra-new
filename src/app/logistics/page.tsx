'use client';

import React, { useState, useEffect } from 'react';
import {
  Ship, Plane, Navigation, Loader2, AlertTriangle,
  Calendar, ChevronDown, ChevronUp, CheckCircle2,
  Star, Phone, Mail, MapPin, Package, Weight
} from 'lucide-react';
import ProfileGate from '@/components/layout/ProfileGate';

const MOCK_CHAS = [
  {
    id: 1,
    name: 'OceanGate Logistics India',
    rating: 4.8,
    reviews: 124,
    fees: '₹4,500 - ₹8,000 per shipment',
    expertise: ['Sea Freight', 'Customs Clearance', 'Bulk Cargo'],
    contactName: 'Rahul Sharma',
    phone: '+91 98765 43210',
    email: 'rahul@oceangate.in',
    avatar: 'OG',
  },
  {
    id: 2,
    name: 'Global Freight Forwarders',
    rating: 4.6,
    reviews: 89,
    fees: '₹3,500 - ₹6,000 per shipment',
    expertise: ['Air Freight', 'Multimodal', 'Perishables'],
    contactName: 'Sneha Patel',
    phone: '+91 99887 76655',
    email: 'sneha@globalfreight.com',
    avatar: 'GF',
  },
  {
    id: 3,
    name: 'Express Trade Consultants',
    rating: 4.9,
    reviews: 210,
    fees: '₹5,000 - ₹10,000 per shipment',
    expertise: ['Special Economic Zones', 'Heavy Machinery', 'Compliance'],
    contactName: 'Amit Verma',
    phone: '+91 91234 56789',
    email: 'amit@expresstrade.co.in',
    avatar: 'ET',
  }
];

export default function LogisticsPage() {
  const [profileData, setProfileData] = useState<any>(null);
  const WEIGHT_UNITS = [
    { value: 'kg', label: 'Kilograms (kg)' },
    { value: 'tons', label: 'Metric Tons (t)' },
    { value: 'MT', label: 'MT (Metric Tonnes)' },
    { value: 'lbs', label: 'Pounds (lbs)' },
  ];

  const [formData, setFormData] = useState({
    dest_country: '',
    weight: 100,
    weight_unit: 'kg',
    priority: 'Balanced',
    product_type: '',
    origin_city: '',
    ship_date_from: '',
    ship_date_to: '',
  });
  const [exportProducts, setExportProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<any>(null);
  const [assigningCHA, setAssigningCHA] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => r.json())
      .then((data) => {
        const profile = data.profile;
        setProfileData(profile);
        if (profile) {
          let exportProductsList: any[] = [];
          if (profile.exportProducts) {
             try { exportProductsList = JSON.parse(profile.exportProducts); } catch(e) {}
          }
          setExportProducts(exportProductsList);

          let targetCountries = profile.targetCountries || '';
          let defaultCountry = targetCountries ? targetCountries.split(',')[0].trim() : '';
          
          let productType = '';
          if (exportProductsList.length > 0) {
            productType = exportProductsList[0].name;
          } else {
            productType = profile.goodsType || profile.exportOffering || profile.businessCategory || '';
            if (productType === 'Other') {
              productType = profile.goodsTypeOther || profile.businessCategoryOther || '';
            }
          }

          setFormData((prev) => ({
            ...prev,
            dest_country: defaultCountry,
            origin_city: profile.city || '',
            product_type: productType,
          }));
        }
      })
      .catch(() => {});

    // Restore cached results
    const cached = sessionStorage.getItem('shipping_results');
    if (cached) {
      try { setResults(JSON.parse(cached)); } catch (e) {}
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch recommendations');
      setResults(data);
      sessionStorage.setItem('shipping_results', JSON.stringify(data));
    } catch (err: any) {
      setError('Unable to fetch rates. ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getModeIcon = (mode: string) => {
    const m = mode.toLowerCase();
    if (m.includes('sea')) return <Ship size={16} />;
    if (m.includes('air')) return <Plane size={16} />;
    return <Navigation size={16} />;
  };

  const getModeBadgeColor = (mode: string) => {
    const m = mode.toLowerCase();
    if (m.includes('sea')) return { bg: 'rgba(0,180,216,0.15)', color: '#00b4d8' };
    if (m.includes('air')) return { bg: 'rgba(239,68,68,0.15)', color: '#ef4444' };
    return { bg: 'rgba(167,139,250,0.15)', color: '#a78bfa' };
  };

  const handleAssignCHA = async (cha: typeof MOCK_CHAS[0], option: any) => {
    setAssigningCHA(option.rank.toString());
    try {
      const res = await fetch('/api/cha-assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chaName: cha.name,
          chaEmail: cha.email,
          chaPhone: cha.phone,
          chaFees: cha.fees,
          shippingMode: option.mode,
          routeOrigin: option.origin,
          routeDestination: option.destination,
          estDays: option.days,
          costPerKg: option.cost_per_kg,
          totalCost: option.total_cost,
          destCountry: formData.dest_country,
          productType: formData.product_type,
          weight: formData.weight,
          shipDateFrom: formData.ship_date_from,
          shipDateTo: formData.ship_date_to,
        }),
      });
      if (res.ok) {
        setMessage({ type: 'success', text: `✅ ${cha.name} assigned for ${option.mode} route (${option.origin} → ${option.destination})` });
        setTimeout(() => setMessage(null), 5000);
      } else {
        setMessage({ type: 'error', text: 'Failed to assign CHA. Please try again.' });
        setTimeout(() => setMessage(null), 4000);
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
      setTimeout(() => setMessage(null), 4000);
    }
    setAssigningCHA(null);
  };

  return (
    <ProfileGate>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Ship size={28} style={{ color: 'var(--accent-primary)' }} /> Shipping Logistics
        </h1>
        <p>Get AI-powered shipping route recommendations and assign Custom House Agents</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type} animate-in`} style={{ marginBottom: 20 }}>
          {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />} {message.text}
        </div>
      )}

      {/* ====== FORM SECTION ====== */}
      {!results ? (
        <div className="glass-card no-hover animate-in" style={{ marginBottom: 24 }}>
          <div style={{ padding: '20px 20px 12px', borderBottom: '1px solid var(--border-primary)' }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Shipment Details</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              Enter your cargo details to get optimized shipping routes
            </p>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 14, fontWeight: 600 }}>
                  <MapPin size={14} style={{ color: 'var(--accent-primary)' }} /> Destination Country *
                </label>
                <input required type="text" className="form-input"
                  value={formData.dest_country}
                  onChange={(e) => setFormData({ ...formData, dest_country: e.target.value })}
                  placeholder="e.g. UAE, USA" />
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 14, fontWeight: 600 }}>
                  <MapPin size={14} style={{ color: 'var(--accent-primary)' }} /> Origin City *
                </label>
                <input required type="text" className="form-input"
                  value={formData.origin_city}
                  onChange={(e) => setFormData({ ...formData, origin_city: e.target.value })}
                  placeholder="e.g. Mumbai" />
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 14, fontWeight: 600 }}>
                  <Package size={14} style={{ color: 'var(--accent-primary)' }} /> Product Category *
                </label>
                <select required className="form-input"
                  value={formData.product_type}
                  onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}>
                  <option value="">Select Product</option>
                  {exportProducts.length > 0 ? (
                    exportProducts.map(p => (
                      <option key={p.id} value={p.name}>{p.name} {p.code ? `(HS: ${p.code})` : ''}</option>
                    ))
                  ) : (
                    <>
                      {formData.product_type && (
                        <option value={formData.product_type}>{formData.product_type} (Profile Default)</option>
                      )}
                      <option value="Food / Agriculture">Food / Agriculture</option>
                      <option value="Textiles / Garments">Textiles / Garments</option>
                      <option value="Chemicals">Chemicals</option>
                      <option value="Pharma / Healthcare">Pharma / Healthcare</option>
                      <option value="Other Goods">Other Goods</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 14, fontWeight: 600 }}>
                  <Weight size={14} style={{ color: 'var(--accent-primary)' }} /> Cargo Weight *
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input required type="number" min="1" className="form-input"
                    style={{ flex: 1 }}
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })} />
                  <select className="form-input" style={{ width: 140, flexShrink: 0 }}
                    value={formData.weight_unit}
                    onChange={(e) => setFormData({ ...formData, weight_unit: e.target.value })}>
                    {WEIGHT_UNITS.map(u => (
                      <option key={u.value} value={u.value}>{u.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Date Range */}
            <div style={{
              background: 'rgba(0,180,216,0.05)',
              border: '1px solid rgba(0,180,216,0.15)',
              borderRadius: 'var(--radius-md)',
              padding: 16,
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12, fontSize: 14, fontWeight: 600 }}>
                <Calendar size={14} style={{ color: 'var(--accent-primary)' }} /> Ship Between (Date Range)
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center' }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>From</label>
                  <input type="date" className="form-input"
                    value={formData.ship_date_from}
                    onChange={(e) => setFormData({ ...formData, ship_date_from: e.target.value })}
                    style={{ fontSize: 13 }} />
                </div>
                <span style={{ color: 'var(--text-tertiary)', fontSize: 18, paddingTop: 18 }}>→</span>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>To</label>
                  <input type="date" className="form-input"
                    value={formData.ship_date_to}
                    onChange={(e) => setFormData({ ...formData, ship_date_to: e.target.value })}
                    style={{ fontSize: 13 }} />
                </div>
              </div>
            </div>

            {/* Priority */}
            <div>
              <label style={{ display: 'block', marginBottom: 12, fontSize: 14, fontWeight: 600 }}>Priority Route Selection</label>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                {['Fastest', 'Balanced', 'Cheapest'].map((opt) => (
                  <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="radio" name="priority" checked={formData.priority === opt}
                      onChange={() => setFormData({ ...formData, priority: opt })} />
                    {opt}
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <div className="alert alert-error">
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            <div style={{ textAlign: 'right' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}
                style={{ padding: '12px 28px', fontSize: 16 }}>
                {loading ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing Routes...</> : 'Generate Shipping Routes'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* ====== RESULTS SECTION ====== */
        <div className="animate-in">
          {/* Results Header */}
          <div className="glass-card no-hover" style={{ marginBottom: 24 }}>
            <div style={{ padding: '20px 20px 12px', borderBottom: '1px solid var(--border-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Shipping Options Comparison</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {formData.origin_city} → {formData.dest_country} • {formData.weight} {formData.weight_unit} {formData.product_type}
                  {formData.ship_date_from && formData.ship_date_to && (
                    <> • {new Date(formData.ship_date_from).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {new Date(formData.ship_date_to).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</>
                  )}
                </p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => { setResults(null); sessionStorage.removeItem('shipping_results'); }}>
                Change Preferences
              </button>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '750px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-primary)' }}>
                    <th style={{ padding: '14px 12px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Rank</th>
                    <th style={{ padding: '14px 12px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Mode</th>
                    <th style={{ padding: '14px 12px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Route</th>
                    <th style={{ padding: '14px 12px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Est. Time</th>
                    <th style={{ padding: '14px 12px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Cost</th>
                    <th style={{ padding: '14px 12px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Tag</th>
                    <th style={{ padding: '14px 12px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {results.options?.map((opt: any, idx: number) => {
                    const modeColor = getModeBadgeColor(opt.mode);
                    return (
                      <React.Fragment key={idx}>
                        <tr style={{ borderBottom: '1px solid var(--border-primary)', background: 'transparent' }}>
                          <td style={{ padding: '16px 12px', fontWeight: 700, fontSize: 16 }}>#{opt.rank}</td>
                          <td style={{ padding: '16px 12px' }}>
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 6,
                              background: modeColor.bg, color: modeColor.color,
                              padding: '5px 12px', borderRadius: 999, fontSize: 13, fontWeight: 600,
                            }}>
                              {getModeIcon(opt.mode)} {opt.mode}
                            </span>
                          </td>
                          <td style={{ padding: '16px 12px' }}>
                            <div style={{ fontSize: 14, fontWeight: 500 }}>{opt.origin} →</div>
                            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{opt.destination}</div>
                          </td>
                          <td style={{ padding: '16px 12px', fontWeight: 500 }}>{opt.days} days</td>
                          <td style={{ padding: '16px 12px' }}>
                            <div style={{ fontSize: 14, fontWeight: 600 }}>₹{opt.cost_per_kg}/kg</div>
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total: ₹{opt.total_cost?.toLocaleString()}</div>
                          </td>
                          <td style={{ padding: '16px 12px', fontSize: 13 }}>{opt.reason}</td>
                          <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                            <button
                              className="btn btn-primary btn-sm"
                              disabled={assigningCHA === opt.rank.toString()}
                              onClick={() => handleAssignCHA(MOCK_CHAS[0], opt)}
                              style={{ whiteSpace: 'nowrap', gap: 4 }}
                            >
                              {assigningCHA === opt.rank.toString() ? (
                                <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Assigning...</>
                              ) : (
                                <><Ship size={13} /> Assign CHA</>
                              )}
                            </button>
                          </td>
                        </tr>

                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Port Alert */}
            {results.alert && (
              <div style={{
                margin: '0 20px 20px',
                background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
                padding: '12px 16px', borderRadius: 8, color: '#d97706',
                display: 'flex', gap: 10, alignItems: 'center',
              }}>
                <AlertTriangle size={18} />
                <div>
                  <strong style={{ display: 'block', fontSize: 13 }}>Port Update</strong>
                  <span style={{ fontSize: 14 }}>{results.alert}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </ProfileGate>
  );
}
