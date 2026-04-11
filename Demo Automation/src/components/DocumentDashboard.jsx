import React, { useState, useEffect } from 'react';
import {
  calculateTotalValue,
  calculateTotalGrossWeight,
  runHealthChecks,
  formatNumber,
  INR_RATE,
} from '../utils/helpers';
import { DOCUMENTS, FTA_DATA } from '../utils/constants';
import { downloadDocument, shareOnWhatsApp, shareAllOnWhatsApp } from '../utils/pdfGenerator';
import DocumentPreviewModal from './DocumentPreviewModal';

// ============================================================
// LOADING SEQUENCE
// ============================================================
function LoadingSequence({ onComplete }) {
  const [steps, setSteps] = useState([]);
  const docNames = [
    'Commercial Invoice',
    'Packing List',
    'Shipping Bill Draft',
    'Certificate of Origin Draft',
    'Packing Declaration',
  ];

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < docNames.length) {
        setSteps(prev => [...prev, { name: docNames[i], done: false }]);
        // Mark as done after 350ms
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
  }, []);

  return (
    <div className="max-w-xl mx-auto px-6 py-20">
      <div className="text-center mb-10">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-navy/5 flex items-center justify-center">
          <svg className="w-8 h-8 text-navy animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-navy mb-2">Preparing Your Documents</h2>
        <p className="text-sm text-muted">Generating all five export documents from your shipment data...</p>
      </div>

      <div className="space-y-3">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-border animate-fade-in-up"
            style={{ animationDelay: `${i * 50}ms` }}>
            {step.done ? (
              <div className="w-7 h-7 rounded-full bg-success flex items-center justify-center animate-checkmark">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            ) : (
              <div className="w-7 h-7 rounded-full border-2 border-accent border-t-transparent animate-spin-slow" />
            )}
            <span className={`text-sm font-medium ${step.done ? 'text-navy' : 'text-muted'}`}>
              Preparing {step.name}... {step.done && <span className="text-success font-bold">done</span>}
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
function HealthCheckCard({ data }) {
  const checks = runHealthChecks(data);
  const passedCount = checks.filter(c => c.passed).length;
  const allPassed = passedCount === checks.length;

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-navy flex items-center gap-2">
              <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Document Health Check
            </h3>
            <p className="text-xs text-muted mt-0.5">We checked your documents for the 7 most common errors that cause customs delays.</p>
          </div>
          <div className={`px-4 py-2 rounded-full text-sm font-bold ${allPassed ? 'bg-success-light text-success' : 'bg-warning-light text-warning'}`}>
            {passedCount}/{checks.length} checks passed
            {!allPassed && ` — fix ${checks.length - passedCount} issue${checks.length - passedCount > 1 ? 's' : ''} before sending to CHA`}
          </div>
        </div>
      </div>
      <div className="divide-y divide-border">
        {checks.map((check) => (
          <div key={check.id} className="px-6 py-3 flex items-start gap-3">
            {check.passed ? (
              <div className="w-5 h-5 rounded-full bg-success flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            ) : (
              <div className="w-5 h-5 rounded-full bg-error flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${check.passed ? 'text-gray-700' : 'text-error'}`}>
                {check.label}
              </p>
              {!check.passed && (
                <p className="text-xs text-error mt-0.5">{check.error}. <span className="font-medium">{check.fix}</span></p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// DOCUMENT CARD
// ============================================================
function DocumentCard({ document, data, onPreview }) {
  const [showInfo, setShowInfo] = useState(false);
  const [sharing, setSharing] = useState(false);

  const handleDownload = async () => {
    await downloadDocument(document.id, data);
  };

  const handleWhatsApp = async () => {
    setSharing(true);
    try {
      await shareOnWhatsApp(document.id, data);
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow p-5 sm:p-6">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0 mr-4">
          <h4 className="text-base font-bold text-navy">{document.name}</h4>
          <p className="text-sm text-muted mt-0.5">{document.description}</p>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-success-light text-success flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
          Generated
        </span>
      </div>

      {/* What is this */}
      <button
        onClick={() => setShowInfo(!showInfo)}
        className="text-xs text-accent hover:text-blue-700 font-medium flex items-center gap-1 mb-4 transition-colors"
      >
        <svg className={`w-3.5 h-3.5 transition-transform ${showInfo ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        What is this?
      </button>
      {showInfo && (
        <div className="bg-accent-light/50 rounded-lg p-3 mb-4 text-xs text-blue-800 leading-relaxed animate-fade-in-up">
          {document.whatIsThis}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 sm:gap-3">
        <button
          onClick={onPreview}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 border border-border rounded-xl text-sm font-semibold text-navy hover:bg-bg hover:border-gray-400 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Preview
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 bg-success text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm shadow-green-500/20"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download
        </button>
        <button
          onClick={handleWhatsApp}
          disabled={sharing}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#25D366] text-white rounded-xl text-sm font-semibold hover:bg-[#1DA851] transition-colors shadow-sm shadow-green-500/10 disabled:opacity-60"
          title="Share on WhatsApp"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          {sharing ? '...' : 'WhatsApp'}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// MAIN DASHBOARD
// ============================================================
export default function DocumentDashboard({ data }) {
  const [loading, setLoading] = useState(true);
  const [previewDoc, setPreviewDoc] = useState(null);

  const totalValue = calculateTotalValue(data.quantity, data.unitPrice);
  const totalGross = calculateTotalGrossWeight(data.numCartons, data.grossWeightPerCarton);
  const checks = runHealthChecks(data);
  const allPassed = checks.every(c => c.passed);
  const ftaInfo = FTA_DATA[data.destinationCountry];

  if (loading) {
    return <LoadingSequence onComplete={() => setLoading(false)} />;
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Success banner */}
      <div className="bg-success-light border border-green-200 rounded-2xl p-5 mb-8 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-success flex items-center justify-center flex-shrink-0">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <p className="font-bold text-green-800 text-sm">All 5 documents generated successfully.</p>
          <p className="text-xs text-green-700 mt-0.5">Review each document before sending to your CHA.</p>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Total Shipment Value',
            value: `${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ),
            color: 'text-success',
          },
          {
            label: 'Total Gross Weight',
            value: `${formatNumber(totalGross)} KG`,
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
              </svg>
            ),
            color: 'text-accent',
          },
          {
            label: 'Total Packages',
            value: `${data.numCartons} cartons`,
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            ),
            color: 'text-purple',
          },
          {
            label: 'HS Code',
            value: data.hsCode,
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
            ),
            color: 'text-warning',
          },
        ].map((metric, i) => (
          <div key={i} className="bg-white rounded-2xl border border-border p-4 shadow-sm">
            <div className={`${metric.color} mb-2`}>{metric.icon}</div>
            <p className="text-xs text-muted font-medium">{metric.label}</p>
            <p className="text-lg font-bold text-navy mt-0.5 truncate" title={metric.value}>{metric.value}</p>
          </div>
        ))}
      </div>

      {/* Health Check */}
      <div className="mb-8">
        <HealthCheckCard data={data} />
      </div>

      {/* Document cards */}
      <div className="mb-8">
        <h3 className="text-base font-bold text-navy mb-4">Your Export Documents</h3>
        <div className="space-y-4">
          {DOCUMENTS.map(doc => (
            <DocumentCard
              key={doc.id}
              document={doc}
              data={data}
              onPreview={() => setPreviewDoc(doc)}
            />
          ))}
        </div>
      </div>

      {/* FTA Info Card */}
      {ftaInfo && (
        <div className="bg-accent-light border border-blue-200 rounded-2xl p-6 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-bold text-blue-900">Free Trade Agreement Detected — {ftaInfo.name}</h4>
              <p className="text-xs text-blue-800 mt-1 leading-relaxed">
                Your buyer can import at {ftaInfo.ftaDuty}% duty instead of the standard {ftaInfo.standardDuty}% if you provide a certified Certificate of Origin.
                Estimated saving for your buyer: <span className="font-bold">{data.currency} {((ftaInfo.standardDuty / 100) * totalValue).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>.
                This makes you more competitive.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Duty Drawback Card */}
      <div className="bg-purple-light border border-purple-200 rounded-2xl p-6 mb-8">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <h4 className="text-sm font-bold text-purple-900">Duty Drawback Estimate</h4>
            <p className="text-xs text-purple-800 mt-1 leading-relaxed">
              Based on HS code {data.hsCode}, you may claim approximately 2% of FOB value as duty drawback after shipment.
              Estimated claim: <span className="font-bold">INR ₹{formatNumber(Math.round(totalValue * 0.02 * INR_RATE))}</span>.
              Your CHA will file this claim after your shipping bill is processed.
            </p>
          </div>
        </div>
      </div>

      {/* CHA Button */}
      <div className="mb-4">
        {allPassed ? (
          <button className="w-full py-4 bg-success text-white font-bold text-base rounded-xl shadow-lg shadow-green-500/20 hover:bg-green-700 transition-all flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Send All Documents to CHA
          </button>
        ) : (
          <div className="relative group">
            <button
              disabled
              className="w-full py-4 bg-gray-200 text-gray-400 font-bold text-base rounded-xl cursor-not-allowed flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Send All Documents to CHA
            </button>
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Fix document errors first
            </div>
          </div>
        )}
      </div>

      {/* Share All on WhatsApp */}
      <div className="mb-12">
        <button
          onClick={() => shareAllOnWhatsApp(data)}
          className="w-full py-4 bg-[#25D366] hover:bg-[#1DA851] text-white font-bold text-base rounded-xl shadow-lg shadow-green-400/20 transition-all flex items-center justify-center gap-2.5"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Share All 5 Documents on WhatsApp
        </button>
        <p className="text-xs text-muted text-center mt-2">Downloads all PDFs and opens WhatsApp with a pre-filled message</p>
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <DocumentPreviewModal
          document={previewDoc}
          data={data}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
}
