'use client';

import React, { useState, useEffect } from 'react';
import { X, Ship, Plane, Navigation, Loader2, IndianRupee, AlertTriangle, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ShippingRecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: any;
}

export default function ShippingRecommendationModal({ isOpen, onClose, profile }: ShippingRecommendationModalProps) {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    dest_country: '',
    weight: 100,
    priority: 'Balanced',
    product_type: '',
    origin_city: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      // load cached results if any
      const cached = sessionStorage.getItem('shipping_results');
      if (cached) {
        try {
          setResults(JSON.parse(cached));
        } catch (e) {}
      }
      
      // Default from profile
      let targetCountries = profile?.targetCountries || '';
      let defaultCountry = targetCountries ? targetCountries.split(',')[0].trim() : '';

      let productType = profile?.goodsType || profile?.exportOffering || profile?.businessCategory || '';
      if (productType === 'Other') {
        productType = profile?.goodsTypeOther || profile?.businessCategoryOther || '';
      }

      setFormData(prev => ({
        ...prev,
        dest_country: defaultCountry,
        origin_city: profile?.city || '',
        product_type: productType
      }));
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch recommendations');
      }

      setResults(data);
      sessionStorage.setItem('shipping_results', JSON.stringify(data));
    } catch (err: any) {
      setError('Unable to fetch rates, try again. ' + err.message);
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

  const handleMatchCHA = () => {
    if (results?.recommended_port) {
      router.push('/match-cha?port=' + encodeURIComponent(results.recommended_port));
      onClose();
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px', backdropFilter: 'blur(4px)'
    }}>
      <div className="glass-card animate-in no-hover" style={{
        width: '100%', maxWidth: '800px', maxHeight: '90vh',
        overflowY: 'auto', backgroundColor: 'var(--bg-primary)',
        padding: 0
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', borderBottom: '1px solid var(--border-primary)' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Ship size={24} style={{ color: 'var(--accent-primary)' }}/> Shipping Recommendations
          </h2>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ padding: '20px' }}>
          {!results ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                
                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600 }}>Destination Country *</label>
                  <input required type="text" className="form-input" 
                    value={formData.dest_country} 
                    onChange={e => setFormData({...formData, dest_country: e.target.value})} 
                    placeholder="e.g. UAE, USA" />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600 }}>Origin City *</label>
                  <input required type="text" className="form-input" 
                    value={formData.origin_city} 
                    onChange={e => setFormData({...formData, origin_city: e.target.value})} 
                    placeholder="e.g. Mumbai" />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600 }}>Product Category *</label>
                  <select required className="form-input" 
                    value={formData.product_type} 
                    onChange={e => setFormData({...formData, product_type: e.target.value})}>
                    <option value="">Select Category</option>
                    <option value={formData.product_type}>{formData.product_type} (Profile Default)</option>
                    <option value="Food / Agriculture">Food / Agriculture</option>
                    <option value="Textiles / Garments">Textiles / Garments</option>
                    <option value="Chemicals">Chemicals</option>
                    <option value="Pharma / Healthcare">Pharma / Healthcare</option>
                    <option value="Other Goods">Other Goods</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600 }}>Cargo Weight (kg) *</label>
                  <input required type="number" min="1" className="form-input" 
                    value={formData.weight} 
                    onChange={e => setFormData({...formData, weight: Number(e.target.value)})} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: 12, fontSize: 14, fontWeight: 600 }}>Priority Route Selection</label>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                  {['Fastest', 'Balanced', 'Cheapest'].map(opt => (
                    <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                      <input type="radio" name="priority" checked={formData.priority === opt} 
                        onChange={() => setFormData({...formData, priority: opt})} />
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

              <div style={{ marginTop: '10px', textAlign: 'right' }}>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '12px 24px', fontSize: 16 }}>
                  {loading ? <><Loader2 style={{ animation: 'spin 1s linear infinite' }} /> Analyzing Routes...</> : 'Generate Shipping Routes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="animate-in">
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Shipping Options Comparison</h3>
              
              <div style={{ overflowX: 'auto', marginBottom: 20 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-primary)' }}>
                      <th style={{ padding: '12px 8px' }}>Rank</th>
                      <th style={{ padding: '12px 8px' }}>Mode</th>
                      <th style={{ padding: '12px 8px' }}>Route</th>
                      <th style={{ padding: '12px 8px' }}>Est. Time</th>
                      <th style={{ padding: '12px 8px' }}>Cost Route</th>
                      <th style={{ padding: '12px 8px' }}>Tag</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.options?.map((opt: any, idx: number) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--border-primary)' }}>
                        <td style={{ padding: '16px 8px', fontWeight: 600 }}>#{opt.rank}</td>
                        <td style={{ padding: '16px 8px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(0,180,216,0.15)', color: 'var(--status-info)', padding: '4px 10px', borderRadius: 999, fontSize: 13, fontWeight: 600 }}>
                            {getModeIcon(opt.mode)} {opt.mode}
                          </span>
                        </td>
                        <td style={{ padding: '16px 8px' }}>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{opt.origin} →</div>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{opt.destination}</div>
                        </td>
                        <td style={{ padding: '16px 8px' }}>{opt.days} days</td>
                        <td style={{ padding: '16px 8px' }}>
                          <div style={{ fontSize: 14, fontWeight: 600 }}>₹{opt.cost_per_kg}/kg</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total: ₹{opt.total_cost}</div>
                        </td>
                        <td style={{ padding: '16px 8px', fontSize: 13 }}>
                          {opt.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {results.alert && (
                <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', padding: '12px 16px', borderRadius: '8px', color: '#d97706', display: 'flex', gap: 10, alignItems: 'center', marginBottom: 20 }}>
                  <AlertTriangle size={18} />
                  <div>
                    <strong style={{ display: 'block', fontSize: 13 }}>Port Update</strong>
                    <span style={{ fontSize: 14 }}>{results.alert}</span>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24, borderTop: '1px solid var(--border-primary)', paddingTop: 20 }}>
                <button className="btn btn-secondary" onClick={() => setResults(null)}>
                  Change Preferences
                </button>
                <button className="btn btn-primary" onClick={handleMatchCHA}>
                  Match CHA for {results.recommended_port || 'Recommended Port'} <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
