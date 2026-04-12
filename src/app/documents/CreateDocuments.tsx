'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Script from 'next/script';
import {
  FileText, Download, CheckCircle2, AlertTriangle, ChevronRight, Loader2,
  X, Eye, Package, Hash, Weight, DollarSign, Shield, Info, ArrowRight,
  MapPin, Building2, User, Truck, Calendar, CreditCard, Ship, Save
} from 'lucide-react';
import {
  CreateDocFormData, getDefaultFormData,
  DESTINATION_COUNTRIES, PORT_OF_DISCHARGE_MAP, UNITS, CURRENCIES,
  PORTS_OF_LOADING, INCOTERMS, PAYMENT_TERMS, CONTAINER_TYPES,
  FTA_DATA, DOCUMENTS,
  calculateTotalValue, calculateTotalGrossWeight, calculateTotalNetWeight,
  calculateCBM, numberToWords, formatDate, generateInvoiceNumber,
  getPortCity, generateMarksAndNumbers, runHealthChecks, formatNumber,
  INR_RATE, PORT_CODES, COUNTRY_CODES, PDF_GENERATORS, HealthCheck,
  shareAllOnWhatsApp, shareOnWhatsApp, downloadDocument,
} from './createDocUtils';

// ============================================================
// STYLES
// ============================================================
const formInputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', background: 'var(--bg-tertiary)',
  border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)',
  color: 'var(--text-primary)', fontSize: 14, fontFamily: 'inherit',
  outline: 'none', transition: 'border-color 0.2s',
};

const formLabelStyle: React.CSSProperties = {
  display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)',
  marginBottom: 6,
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20,
};

const sectionBadgeStyle: React.CSSProperties = {
  width: 32, height: 32, borderRadius: 8, background: 'var(--accent-primary)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: '#fff', fontSize: 14, fontWeight: 700, flexShrink: 0,
};

// ============================================================
// SECTION HEADER
// ============================================================
function SectionHeader({ letter, title, subtitle, icon }: { letter: string; title: string; subtitle?: string; icon: React.ReactNode }) {
  return (
    <div style={sectionHeaderStyle}>
      <div style={sectionBadgeStyle}>{letter}</div>
      <div>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          {icon} {title}
        </h3>
        {subtitle && <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{subtitle}</p>}
      </div>
    </div>
  );
}

// ============================================================
// FORM FIELD
// ============================================================
function FormField({ label, required, children, span2 }: { label: string; required?: boolean; children: React.ReactNode; span2?: boolean }) {
  return (
    <div style={span2 ? { gridColumn: '1 / -1' } : undefined}>
      <label style={formLabelStyle}>
        {label} {required && <span style={{ color: 'var(--status-error)' }}>*</span>}
      </label>
      {children}
    </div>
  );
}

// ============================================================
// LOADING SEQUENCE
// ============================================================
function LoadingSequence({ onComplete }: { onComplete: () => void }) {
  const [steps, setSteps] = useState<{ name: string; done: boolean }[]>([]);
  const docNames = ['Commercial Invoice', 'Packing List', 'Shipping Bill Draft', 'Certificate of Origin Draft', 'Packing Declaration'];

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < docNames.length) {
        setSteps(prev => [...prev, { name: docNames[i], done: false }]);
        const idx = i;
        setTimeout(() => {
          setSteps(prev => prev.map((s, j) => j === idx ? { ...s, done: true } : s));
        }, 350);
        i++;
      } else {
        clearInterval(interval);
        setTimeout(onComplete, 500);
      }
    }, 400);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ maxWidth: 540, margin: '0 auto', padding: '60px 0', textAlign: 'center' }}>
      <FileText size={40} style={{ color: 'var(--accent-primary)', marginBottom: 16, animation: 'spin 2s linear infinite' }} />
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Preparing Your Documents</h2>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 28 }}>
        Generating all five export documents from your shipment data...
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {steps.map((step, i) => (
          <div key={i} className="animate-in glass-card no-hover" style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
            animationDelay: `${i * 50}ms`,
          }}>
            {step.done ? (
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--status-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle2 size={16} style={{ color: '#fff' }} />
              </div>
            ) : (
              <Loader2 size={28} style={{ color: 'var(--accent-primary)', animation: 'spin 1s linear infinite' }} />
            )}
            <span style={{ fontSize: 14, fontWeight: 500, color: step.done ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
              Preparing {step.name}... {step.done && <span style={{ color: 'var(--status-success)', fontWeight: 700 }}>done</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// HEALTH CHECK CARD
// ============================================================
function HealthCheckCard({ data }: { data: CreateDocFormData }) {
  const checks = runHealthChecks(data);
  const passedCount = checks.filter(c => c.passed).length;
  const allPassed = passedCount === checks.length;

  return (
    <div className="glass-card no-hover" style={{ marginBottom: 24 }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={18} style={{ color: 'var(--accent-primary)' }} />
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>Document Health Check</h3>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>We checked your documents for the 7 most common errors that cause customs delays.</p>
          </div>
        </div>
        <span style={{
          padding: '6px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700,
          background: allPassed ? 'rgba(6,214,160,0.15)' : 'rgba(245,158,11,0.15)',
          color: allPassed ? 'var(--status-success)' : '#d97706',
        }}>
          {passedCount}/{checks.length} passed
        </span>
      </div>
      <div>
        {checks.map(check => (
          <div key={check.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 20px', borderBottom: '1px solid var(--border-primary)' }}>
            {check.passed ? (
              <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--status-success)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                <CheckCircle2 size={12} style={{ color: '#fff' }} />
              </div>
            ) : (
              <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--status-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                <X size={12} style={{ color: '#fff' }} />
              </div>
            )}
            <div>
              <p style={{ fontSize: 13, fontWeight: 500, color: check.passed ? 'var(--text-primary)' : 'var(--status-error)' }}>{check.label}</p>
              {!check.passed && <p style={{ fontSize: 11, color: 'var(--status-error)', marginTop: 2 }}>{check.error}. <strong>{check.fix}</strong></p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// DOCUMENT PREVIEW MODAL
// ============================================================
function DocumentPreviewModal({ doc, data, onClose }: { doc: typeof DOCUMENTS[0]; data: CreateDocFormData; onClose: () => void }) {
  const invoiceNo = data.invoiceNumber || generateInvoiceNumber(data.exporterName);
  const totalValue = calculateTotalValue(data.quantity, data.unitPrice);
  const totalGross = calculateTotalGrossWeight(data.numCartons, data.grossWeightPerCarton);
  const totalNet = calculateTotalNetWeight(data.numCartons, data.netWeightPerCarton);
  const totalCBM = calculateCBM(data.numCartons, data.cartonLength, data.cartonWidth, data.cartonHeight);
  const today = formatDate(new Date().toISOString());
  const ftaInfo = FTA_DATA[data.destinationCountry];

  const handleDownload = () => { downloadDocument(doc.id, data); };

  // Simple key-value row renderer
  const KVRow = ({ label, value }: { label: string; value: string }) => (
    <div style={{ display: 'flex', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <span style={{ width: 180, flexShrink: 0, fontSize: 13, fontWeight: 600, color: 'var(--accent-primary)' }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );

  const renderPreview = () => {
    switch (doc.id) {
      case 'commercial-invoice':
        return (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>COMMERCIAL INVOICE</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Invoice No: <strong>{invoiceNo}</strong> | Date: <strong>{today}</strong></p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, margin: '16px 0' }}>
              <div style={{ padding: 14, background: 'var(--bg-tertiary)', borderRadius: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent-primary)', marginBottom: 6 }}>SELLER / EXPORTER</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{data.exporterName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{data.exporterAddress}</div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4 }}>IEC: {data.iecNumber} | GSTIN: {data.gstin}</div>
              </div>
              <div style={{ padding: 14, background: 'var(--bg-tertiary)', borderRadius: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent-primary)', marginBottom: 6 }}>BUYER / CONSIGNEE</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{data.buyerName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{data.buyerAddress}</div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4 }}>Email: {data.buyerEmail}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1, background: 'var(--border-primary)', borderRadius: 8, overflow: 'hidden', margin: '16px 0' }}>
              {[['Port of Loading', data.portOfLoading], ['Port of Discharge', data.portOfDischarge], ['Country of Origin', data.countryOfOrigin], ['Incoterms', data.incoterms], ['Payment Terms', data.paymentTerms]].map(([l, v]) => (
                <div key={l} style={{ padding: '8px 10px', background: 'var(--bg-tertiary)' }}>
                  <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--accent-primary)' }}>{l}</div>
                  <div style={{ fontSize: 12, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginTop: 16 }}>
              <thead><tr style={{ background: 'var(--bg-tertiary)' }}>
                {['No.', 'Description', 'HS Code', 'Qty', 'Unit', `Rate (${data.currency})`, `Amount (${data.currency})`].map(h => (
                  <th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--accent-primary)', borderBottom: '2px solid var(--border-primary)' }}>{h}</th>
                ))}
              </tr></thead>
              <tbody><tr style={{ borderBottom: '1px solid var(--border-primary)' }}>
                <td style={{ padding: '10px' }}>1</td>
                <td style={{ padding: '10px' }}><strong>{data.productName}</strong><br /><span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{data.goodsDescription}</span></td>
                <td style={{ padding: '10px' }}>{data.hsCode}</td>
                <td style={{ padding: '10px', textAlign: 'center' }}>{data.quantity}</td>
                <td style={{ padding: '10px' }}>{data.unit}</td>
                <td style={{ padding: '10px', textAlign: 'right' }}>{data.unitPrice.toFixed(2)}</td>
                <td style={{ padding: '10px', textAlign: 'right', fontWeight: 700 }}>{totalValue.toFixed(2)}</td>
              </tr></tbody>
              <tfoot><tr style={{ background: 'var(--bg-tertiary)' }}>
                <td colSpan={6} style={{ padding: '10px', textAlign: 'right', fontWeight: 700 }}>TOTAL</td>
                <td style={{ padding: '10px', textAlign: 'right', fontWeight: 700, fontSize: 15 }}>{totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
              </tr></tfoot>
            </table>
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: 14, fontWeight: 700 }}>Total FOB Value ({data.currency}): {totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Total FOB Value (INR): ₹{(totalValue * INR_RATE).toLocaleString('en-IN', { minimumFractionDigits: 2 })} <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>(@ ₹83/USD)</span></p>
              <p style={{ fontSize: 12, marginTop: 4 }}>Amount in Words: {numberToWords(totalValue)} {data.currency} Only</p>
            </div>
          </div>
        );
      case 'packing-list':
        return (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>PACKING LIST</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Ref: <strong>{invoiceNo}</strong></p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, margin: '16px 0' }}>
              <div style={{ padding: 14, background: 'var(--bg-tertiary)', borderRadius: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent-primary)', marginBottom: 6 }}>SHIPPER</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{data.exporterName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{data.exporterAddress}</div>
              </div>
              <div style={{ padding: 14, background: 'var(--bg-tertiary)', borderRadius: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent-primary)', marginBottom: 6 }}>CONSIGNEE</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{data.buyerName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{data.buyerAddress}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 16 }}>
              <div style={{ padding: 14, background: 'var(--bg-tertiary)', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Total CBM</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{totalCBM.toFixed(3)} m³</div>
              </div>
              <div style={{ padding: 14, background: 'var(--bg-tertiary)', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Total Packages</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{data.numCartons} cartons</div>
              </div>
              <div style={{ padding: 14, background: 'var(--bg-tertiary)', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Total Gross Weight</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{totalGross.toFixed(1)} KG</div>
              </div>
            </div>
          </div>
        );
      case 'shipping-bill':
        return (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Shipping Bill of Export (Free)</h2>
            <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, padding: '12px 16px', margin: '12px 0' }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#d97706' }}>⚠ DRAFT — For CHA Reference Only</p>
              <p style={{ fontSize: 11, color: '#d97706', marginTop: 4 }}>Your CHA will file the actual Shipping Bill on the ICEGATE portal.</p>
            </div>
            {[['Exporter Name', data.exporterName], ['IEC Number', data.iecNumber], ['GSTIN', data.gstin], ['Port Code', PORT_CODES[data.portOfLoading] || 'INNSA'], ['HS Code', data.hsCode], ['Quantity', `${data.quantity} ${data.unit}`], ['FOB Value', `${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`], ['Container Type', data.containerType], ['Shipping Line', data.shippingLine]].map(([l, v]) => (
              <KVRow key={l} label={l} value={v} />
            ))}
          </div>
        );
      case 'certificate-of-origin':
        return (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Certificate of Origin</h2>
            <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, padding: '12px 16px', margin: '12px 0' }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#d97706' }}>⚠ Draft — Requires Official Certification</p>
              <p style={{ fontSize: 11, color: '#d97706', marginTop: 4 }}>Take this draft to your nearest DGFT office or Chamber of Commerce.</p>
            </div>
            {ftaInfo && (
              <div style={{ background: 'rgba(0,180,216,0.1)', border: '1px solid rgba(0,180,216,0.2)', borderRadius: 8, padding: '10px 14px', margin: '10px 0', fontSize: 12 }}>
                <strong>FTA: {ftaInfo.name}</strong> — COO Format: {ftaInfo.name.includes('CEPA') ? 'India-UAE CEPA Form' : 'Form A'}
              </div>
            )}
            {[['Exporter', `${data.exporterName}, ${data.exporterAddress}`], ['Consignee', `${data.buyerName}, ${data.buyerAddress}`], ['Product', `${data.productName} (HS: ${data.hsCode})`], ['FOB Value', `${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`], ['Country of Origin', 'INDIA']].map(([l, v]) => (
              <KVRow key={l} label={l} value={v} />
            ))}
          </div>
        );
      case 'packing-declaration':
        return (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12, textAlign: 'center' }}>PACKING DECLARATION</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              We, <strong>{data.exporterName}</strong>, hereby declare that the goods described below have been packed in accordance with international standards and relevant phytosanitary regulations.
            </p>
            {[['Product', data.productName], ['HS Code', data.hsCode], ['Quantity', `${data.quantity} ${data.unit}`], ['Packages', `${data.numCartons} cartons`], ['Packaging', 'Corrugated cardboard cartons'], ['Country of Origin', 'India']].map(([l, v]) => (
              <KVRow key={l} label={l} value={v} />
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflowY: 'auto', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', padding: '40px 16px' }}
      onClick={onClose}>
      <div style={{ width: '100%', maxWidth: 800, margin: '0 auto' }} onClick={e => e.stopPropagation()} className="animate-in">
        {/* Toolbar */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px 12px 0 0', border: '1px solid var(--border-primary)', borderBottom: 'none', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={16} style={{ color: 'var(--accent-primary)' }} />
            <span style={{ fontWeight: 700, fontSize: 14 }}>{doc.name}</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={handleDownload} style={{ gap: 6 }}>
              <Download size={13} /> Download PDF
            </button>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border-primary)', background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <X size={16} />
            </button>
          </div>
        </div>
        {/* Body */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '0 0 12px 12px', border: '1px solid var(--border-primary)', borderTop: 'none', padding: '24px 28px' }}>
          {renderPreview()}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// DOCUMENT CARD
// ============================================================
function DocumentCard({ doc, data, onPreview }: { doc: typeof DOCUMENTS[0]; data: CreateDocFormData; onPreview: () => void }) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="glass-card no-hover" style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '16px 20px', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <h4 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>{doc.name}</h4>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{doc.description}</p>
        </div>
        <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'rgba(6,214,160,0.15)', color: 'var(--status-success)', whiteSpace: 'nowrap' }}>
          ✓ Generated
        </span>
      </div>
      <div style={{ padding: '0 20px 12px' }}>
        <button onClick={() => setShowInfo(!showInfo)} style={{ fontSize: 12, color: 'var(--accent-primary)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'inherit', fontWeight: 500 }}>
          <ChevronRight size={12} style={{ transform: showInfo ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} /> What is this?
        </button>
        {showInfo && (
          <div className="animate-in" style={{ background: 'rgba(0,180,216,0.06)', borderRadius: 8, padding: '10px 14px', marginTop: 8, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {doc.whatIsThis}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '0 20px 16px' }}>
        <button className="btn btn-secondary btn-sm" onClick={onPreview} style={{ flex: 1, justifyContent: 'center', gap: 6 }}>
          <Eye size={14} /> Preview
        </button>
        <button
          onClick={() => shareOnWhatsApp(doc.id, data)}
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 8, background: '#25D366', color: '#fff',
            fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer',
          }}
          title="Share on WhatsApp"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.662-2.062-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function CreateDocuments() {
  const DRAFT_KEY = 'createDoc_draft';
  const [screen, setScreen] = useState<'form' | 'loading' | 'dashboard'>('form');
  const [formData, setFormData] = useState<CreateDocFormData>(getDefaultFormData());
  const [previewDoc, setPreviewDoc] = useState<typeof DOCUMENTS[0] | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const draftIndicatorRef = useRef<NodeJS.Timeout | null>(null);

  // --- Draft save/load helpers ---
  const saveDraft = useCallback((data: CreateDocFormData) => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      setDraftSaved(true);
      if (draftIndicatorRef.current) clearTimeout(draftIndicatorRef.current);
      draftIndicatorRef.current = setTimeout(() => setDraftSaved(false), 2000);
    } catch (e) { /* localStorage full or unavailable — silently ignore */ }
  }, []);

  const loadDraft = useCallback((): CreateDocFormData | null => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* corrupted draft — ignore */ }
    return null;
  }, []);

  const clearDraft = useCallback(() => {
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  }, []);

  // Load draft FIRST, then merge profile data into empty fields only
  useEffect(() => {
    const savedDraft = loadDraft();
    if (savedDraft) {
      setFormData(savedDraft);
    }

    fetch('/api/profile')
      .then(r => r.json())
      .then(data => {
        const p = data.profile;
        if (!p) return;

        // Parse export products
        let exportProducts: any[] = [];
        if (p.exportProducts) { try { exportProducts = JSON.parse(p.exportProducts); } catch (e) {} }

        // Derive port of loading from city
        const cityToPort: Record<string, string> = {
          'mumbai': 'JNPT Mumbai', 'chennai': 'Chennai Sea', 'mundra': 'Mundra',
          'kolkata': 'Kolkata Sea', 'kochi': 'Cochin Sea', 'cochin': 'Cochin Sea',
          'delhi': 'ICD Tughlakabad Delhi', 'new delhi': 'ICD Tughlakabad Delhi',
          'ludhiana': 'ICD Ludhiana', 'ahmedabad': 'ICD Ahmedabad',
        };
        const city = (p.city || '').toLowerCase();
        const guessedPort = cityToPort[city] || '';

        // Get target country
        const targetCountries = (p.targetCountries || '').split(',').map((s: string) => s.trim()).filter(Boolean);
        const destCountry = targetCountries[0] || '';
        const portOfDischarge = PORT_OF_DISCHARGE_MAP[destCountry] || '';

        // Build address
        const address = [p.city, p.stateInIndia, 'India'].filter(Boolean).join(', ');

        // Only fill fields that are EMPTY (don't overwrite user's draft edits)
        setFormData(prev => ({
          ...prev,
          exporterName: prev.exporterName || p.businessName || '',
          exporterAddress: prev.exporterAddress || address,
          destinationCountry: prev.destinationCountry || destCountry,
          portOfDischarge: prev.portOfDischarge || portOfDischarge,
          productName: prev.productName || exportProducts[0]?.name || p.goodsType || '',
          hsCode: prev.hsCode || exportProducts[0]?.code || p.goodsProductCode || '',
          goodsDescription: prev.goodsDescription || p.exportOffering || p.currentOffering || '',
          portOfLoading: prev.portOfLoading || guessedPort,
        }));
        setProfileLoaded(true);
      })
      .catch(() => { setProfileLoaded(true); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (field: keyof CreateDocFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'number' ? (e.target.value === '' ? 0 : Number(e.target.value)) : e.target.value;
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'destinationCountry' && typeof value === 'string') {
        updated.portOfDischarge = PORT_OF_DISCHARGE_MAP[value] || '';
      }
      // Debounced auto-save to localStorage
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => saveDraft(updated), 500);
      return updated;
    });
  };

  const handleGenerate = () => {
    clearDraft(); // Clear draft on successful generation
    setScreen('loading');
  };

  const handleBack = () => {
    setScreen('form');
  };

  const totalValue = calculateTotalValue(formData.quantity, formData.unitPrice);
  const totalGross = calculateTotalGrossWeight(formData.numCartons, formData.grossWeightPerCarton);
  const ftaInfo = FTA_DATA[formData.destinationCountry];
  const checks = runHealthChecks(formData);
  const allPassed = checks.every(c => c.passed);

  // ============================================================
  // FORM SCREEN
  // ============================================================
  if (screen === 'form') {
    return (
      <>
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/pdfmake.min.js" strategy="afterInteractive" />
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/vfs_fonts.min.js" strategy="afterInteractive" />

        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800 }}>Generate Your Export Documents</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8, maxWidth: 600, margin: '8px auto 0' }}>
              Fill in your shipment details once — we'll prepare all five customs documents automatically.
            </p>
          </div>

          {/* Draft saved indicator */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            marginBottom: 16, fontSize: 12, fontWeight: 500,
            color: draftSaved ? 'var(--status-success)' : 'var(--text-tertiary)',
            transition: 'all 0.3s ease',
            opacity: draftSaved ? 1 : 0.6,
          }}>
            <Save size={13} />
            {draftSaved ? 'Draft saved automatically' : 'Your progress is auto-saved as draft'}
          </div>

          <div className="glass-card no-hover" style={{ overflow: 'hidden' }}>
            {/* Section A */}
            <div style={{ padding: 24, borderBottom: '1px solid var(--border-primary)' }}>
              <SectionHeader letter="A" title="Your Business Details" subtitle="Your company registration and banking information" icon={<Building2 size={16} />} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                <FormField label="Exporter Legal Name" required span2>
                  <input type="text" style={formInputStyle} value={formData.exporterName} onChange={handleChange('exporterName')} />
                </FormField>
                <FormField label="IEC Number" required>
                  <input type="text" style={formInputStyle} value={formData.iecNumber} onChange={handleChange('iecNumber')} maxLength={10} placeholder="10-digit Import Export Code" />
                </FormField>
                <FormField label="GSTIN" required>
                  <input type="text" style={formInputStyle} value={formData.gstin} onChange={handleChange('gstin')} maxLength={15} placeholder="15-character GST number" />
                </FormField>
                <FormField label="Complete Registered Address" required span2>
                  <textarea style={{ ...formInputStyle, minHeight: 60, resize: 'vertical' }} value={formData.exporterAddress} onChange={handleChange('exporterAddress')} rows={2} />
                </FormField>
                <FormField label="Bank Name" required>
                  <input type="text" style={formInputStyle} value={formData.bankName} onChange={handleChange('bankName')} />
                </FormField>
                <FormField label="Bank Account Number" required>
                  <input type="text" style={formInputStyle} value={formData.bankAccount} onChange={handleChange('bankAccount')} />
                </FormField>
                <FormField label="IFSC Code" required>
                  <input type="text" style={formInputStyle} value={formData.ifscCode} onChange={handleChange('ifscCode')} />
                </FormField>
                <FormField label="SWIFT Code" required>
                  <input type="text" style={formInputStyle} value={formData.swiftCode} onChange={handleChange('swiftCode')} placeholder="For international remittance" />
                </FormField>
                <FormField label="AD Code" required>
                  <input type="text" style={formInputStyle} value={formData.adCode} onChange={handleChange('adCode')} placeholder="Authorised Dealer Code" />
                </FormField>
              </div>
            </div>

            {/* Section B */}
            <div style={{ padding: 24, borderBottom: '1px solid var(--border-primary)' }}>
              <SectionHeader letter="B" title="Your Buyer Details" subtitle="Information about your overseas buyer" icon={<User size={16} />} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                <FormField label="Buyer Company Name" required span2>
                  <input type="text" style={formInputStyle} value={formData.buyerName} onChange={handleChange('buyerName')} />
                </FormField>
                <FormField label="Buyer Complete Address (including country)" required span2>
                  <textarea style={{ ...formInputStyle, minHeight: 60, resize: 'vertical' }} value={formData.buyerAddress} onChange={handleChange('buyerAddress')} rows={2} />
                </FormField>
                <FormField label="Buyer Email" required>
                  <input type="email" style={formInputStyle} value={formData.buyerEmail} onChange={handleChange('buyerEmail')} />
                </FormField>
                <FormField label="Destination Country" required>
                  <select style={formInputStyle} value={formData.destinationCountry} onChange={handleChange('destinationCountry')}>
                    <option value="">Select country</option>
                    {DESTINATION_COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </FormField>
                <FormField label="Port of Discharge" required>
                  {PORT_OF_DISCHARGE_MAP[formData.destinationCountry] ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input type="text" style={{ ...formInputStyle, flex: 1 }} value={formData.portOfDischarge} readOnly />
                      <span style={{ fontSize: 11, color: 'var(--status-success)', fontWeight: 600, whiteSpace: 'nowrap' }}>✓ Auto-filled</span>
                    </div>
                  ) : (
                    <input type="text" style={formInputStyle} value={formData.portOfDischarge} onChange={handleChange('portOfDischarge')} placeholder="Enter port of discharge" />
                  )}
                </FormField>
              </div>
            </div>

            {/* Section C */}
            <div style={{ padding: 24, borderBottom: '1px solid var(--border-primary)' }}>
              <SectionHeader letter="C" title="Your Product & Shipment" subtitle="Details about the goods you are exporting" icon={<Package size={16} />} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                <FormField label="Product Name" required>
                  <input type="text" style={formInputStyle} value={formData.productName} onChange={handleChange('productName')} />
                </FormField>
                <FormField label="HS Code" required>
                  <input type="text" style={formInputStyle} value={formData.hsCode} onChange={handleChange('hsCode')} maxLength={8} placeholder="8-digit Harmonized System code" />
                </FormField>
                <FormField label="Detailed Description of Goods" required span2>
                  <textarea style={{ ...formInputStyle, minHeight: 60, resize: 'vertical' }} value={formData.goodsDescription} onChange={handleChange('goodsDescription')} rows={2} placeholder="Describe exactly what the goods are" />
                </FormField>
                <FormField label="Quantity" required>
                  <input type="number" style={formInputStyle} value={formData.quantity || ''} onChange={handleChange('quantity')} min={1} />
                </FormField>
                <FormField label="Unit of Measurement" required>
                  <select style={formInputStyle} value={formData.unit} onChange={handleChange('unit')}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </FormField>
                <FormField label="Unit Price (Foreign Currency)" required>
                  <input type="number" style={formInputStyle} value={formData.unitPrice || ''} onChange={handleChange('unitPrice')} min={0} step={0.01} />
                </FormField>
                <FormField label="Currency" required>
                  <select style={formInputStyle} value={formData.currency} onChange={handleChange('currency')}>
                    {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </FormField>
                <FormField label="Number of Packages/Cartons" required>
                  <input type="number" style={formInputStyle} value={formData.numCartons || ''} onChange={handleChange('numCartons')} min={1} />
                </FormField>
                <FormField label="Gross Weight per Carton (KG)" required>
                  <input type="number" style={formInputStyle} value={formData.grossWeightPerCarton || ''} onChange={handleChange('grossWeightPerCarton')} min={0} step={0.1} />
                </FormField>
                <FormField label="Net Weight per Carton (KG)" required>
                  <input type="number" style={formInputStyle} value={formData.netWeightPerCarton || ''} onChange={handleChange('netWeightPerCarton')} min={0} step={0.1} />
                </FormField>
                <div>
                  <label style={formLabelStyle}>Carton Dimensions L × W × H (CM) <span style={{ color: 'var(--status-error)' }}>*</span></label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    <input type="number" style={formInputStyle} placeholder="L" value={formData.cartonLength || ''} onChange={handleChange('cartonLength')} min={0} />
                    <input type="number" style={formInputStyle} placeholder="W" value={formData.cartonWidth || ''} onChange={handleChange('cartonWidth')} min={0} />
                    <input type="number" style={formInputStyle} placeholder="H" value={formData.cartonHeight || ''} onChange={handleChange('cartonHeight')} min={0} />
                  </div>
                </div>
                <FormField label="Country of Origin">
                  <input type="text" style={{ ...formInputStyle, opacity: 0.7 }} value="India" readOnly />
                </FormField>
              </div>
            </div>

            {/* Section D */}
            <div style={{ padding: 24 }}>
              <SectionHeader letter="D" title="Shipment Logistics" subtitle="Shipping and payment details" icon={<Truck size={16} />} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                <FormField label="Port of Loading" required>
                  <select style={formInputStyle} value={formData.portOfLoading} onChange={handleChange('portOfLoading')}>
                    <option value="">Select port</option>
                    {PORTS_OF_LOADING.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </FormField>
                <FormField label="Incoterms" required>
                  <select style={formInputStyle} value={formData.incoterms} onChange={handleChange('incoterms')}>
                    {INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </FormField>
                <FormField label="Payment Terms" required>
                  <select style={formInputStyle} value={formData.paymentTerms} onChange={handleChange('paymentTerms')}>
                    {PAYMENT_TERMS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </FormField>
                <FormField label="Shipping Line" required>
                  <input type="text" style={formInputStyle} value={formData.shippingLine} onChange={handleChange('shippingLine')} />
                </FormField>
                <FormField label="Container Type" required>
                  <select style={formInputStyle} value={formData.containerType} onChange={handleChange('containerType')}>
                    {CONTAINER_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </FormField>
                <FormField label="Target Sailing Date" required>
                  <input type="date" style={formInputStyle} value={formData.sailingDate} onChange={handleChange('sailingDate')} />
                </FormField>
                <FormField label="Invoice Number" span2>
                  <input type="text" style={formInputStyle} value={formData.invoiceNumber} onChange={handleChange('invoiceNumber')} placeholder="Leave blank to auto-generate" />
                </FormField>
              </div>
            </div>

            {/* CTA */}
            <div style={{ padding: '8px 24px 28px' }}>
              <button className="btn btn-primary" onClick={handleGenerate} style={{ width: '100%', padding: '14px 28px', fontSize: 16, fontWeight: 700, justifyContent: 'center', gap: 8 }}>
                Generate My Export Documents <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ============================================================
  // LOADING SCREEN
  // ============================================================
  if (screen === 'loading') {
    return (
      <>
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/pdfmake.min.js" strategy="afterInteractive" />
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/vfs_fonts.min.js" strategy="afterInteractive" />
        <LoadingSequence onComplete={() => setScreen('dashboard')} />
      </>
    );
  }

  // ============================================================
  // DASHBOARD SCREEN
  // ============================================================
  return (
    <>
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/pdfmake.min.js" strategy="afterInteractive" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/vfs_fonts.min.js" strategy="afterInteractive" />

      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Success Banner */}
        <div className="animate-in" style={{
          background: 'rgba(6,214,160,0.1)', border: '1px solid rgba(6,214,160,0.3)',
          borderRadius: 12, padding: '14px 20px', marginBottom: 24,
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <CheckCircle2 size={24} style={{ color: 'var(--status-success)' }} />
          <div>
            <p style={{ fontWeight: 700, fontSize: 14 }}>All 5 documents generated successfully.</p>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Review each document before sending to your CHA.</p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleBack} style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}>
            ← Edit Details
          </button>
        </div>

        {/* Metric Cards */}
        <div className="animate-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 24, animationDelay: '0.1s' }}>
          {[
            { label: 'Total Shipment Value', value: `${formData.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: <DollarSign size={18} />, color: 'var(--status-success)' },
            { label: 'Total Gross Weight', value: `${formatNumber(totalGross)} KG`, icon: <Weight size={18} />, color: 'var(--accent-primary)' },
            { label: 'Total Packages', value: `${formData.numCartons} cartons`, icon: <Package size={18} />, color: '#a78bfa' },
            { label: 'HS Code', value: formData.hsCode, icon: <Hash size={18} />, color: '#f59e0b' },
          ].map((metric, i) => (
            <div key={i} className="glass-card no-hover" style={{ padding: 16 }}>
              <div style={{ color: metric.color, marginBottom: 8 }}>{metric.icon}</div>
              <p style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>{metric.label}</p>
              <p style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{metric.value}</p>
            </div>
          ))}
        </div>

        {/* Health Check */}
        <div className="animate-in" style={{ animationDelay: '0.2s' }}>
          <HealthCheckCard data={formData} />
        </div>

        {/* Document Cards */}
        <div className="animate-in" style={{ animationDelay: '0.3s' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Your Export Documents</h3>
          </div>
          
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <button className="btn btn-primary" onClick={() => shareAllOnWhatsApp(formData)} style={{ width: '100%', justifyContent: 'center', background: '#25D366', borderColor: '#25D366', gap: 8 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.662-2.062-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
              </svg>
              Share All via WhatsApp
            </button>
          </div>
          {DOCUMENTS.map(doc => (
            <DocumentCard key={doc.id} doc={doc} data={formData} onPreview={() => setPreviewDoc(doc)} />
          ))}
        </div>

        {/* FTA Info */}
        {ftaInfo && (
          <div className="animate-in glass-card no-hover" style={{
            animationDelay: '0.4s', marginTop: 24,
            background: 'rgba(0,180,216,0.06)', border: '1px solid rgba(0,180,216,0.2)',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '20px 24px' }}>
              <Info size={22} style={{ color: 'var(--accent-primary)', flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Free Trade Agreement Detected — {ftaInfo.name}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  Your buyer can import at {ftaInfo.ftaDuty}% duty instead of the standard {ftaInfo.standardDuty}% if you provide a certified Certificate of Origin.
                  Estimated saving for your buyer: <strong>{formData.currency} {((ftaInfo.standardDuty / 100) * totalValue).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Duty Drawback */}
        <div className="animate-in glass-card no-hover" style={{
          animationDelay: '0.5s', marginTop: 16, marginBottom: 32,
          background: 'rgba(167,139,250,0.06)', border: '1px solid rgba(167,139,250,0.2)',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '20px 24px' }}>
            <CreditCard size={22} style={{ color: '#a78bfa', flexShrink: 0, marginTop: 2 }} />
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Duty Drawback Estimate</h4>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Based on HS code {formData.hsCode}, you may claim approximately 2% of FOB value as duty drawback after shipment.
                Estimated claim: <strong>INR ₹{formatNumber(Math.round(totalValue * 0.02 * INR_RATE))}</strong>.
                Your CHA will file this claim after your shipping bill is processed.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <DocumentPreviewModal doc={previewDoc} data={formData} onClose={() => setPreviewDoc(null)} />
      )}
    </>
  );
}
