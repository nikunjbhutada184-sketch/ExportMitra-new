import React from 'react';
import {
  DESTINATION_COUNTRIES,
  PORT_OF_DISCHARGE_MAP,
  UNITS,
  CURRENCIES,
  PORTS_OF_LOADING,
  INCOTERMS,
  PAYMENT_TERMS,
  CONTAINER_TYPES,
} from '../utils/constants';

function SectionHeader({ letter, title, subtitle }) {
  return (
    <div className="mb-6 mt-2">
      <div className="flex items-center gap-3 mb-1">
        <span className="flex items-center justify-center w-7 h-7 rounded-md bg-navy text-white text-xs font-bold">
          {letter}
        </span>
        <h3 className="text-base font-bold text-navy">{title}</h3>
      </div>
      {subtitle && <p className="text-sm text-muted ml-10">{subtitle}</p>}
    </div>
  );
}

function FormField({ label, required, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-navy mb-1.5">
        {label}
        {required && <span className="text-error ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass = "w-full px-3.5 py-2.5 bg-white border border-border rounded-lg text-sm text-gray-800 placeholder:text-gray-400 hover:border-gray-400 focus:border-accent focus:ring-2 focus:ring-accent/10";
const selectClass = "w-full px-3.5 py-2.5 bg-white border border-border rounded-lg text-sm text-gray-800 appearance-none cursor-pointer hover:border-gray-400 focus:border-accent focus:ring-2 focus:ring-accent/10 bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[position:right_12px_center]";

export default function InputForm({ formData, setFormData, onGenerate }) {
  const handleChange = (field) => (e) => {
    const value = e.target.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value;
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-fill port of discharge
      if (field === 'destinationCountry' && PORT_OF_DISCHARGE_MAP[value]) {
        updated.portOfDischarge = PORT_OF_DISCHARGE_MAP[value];
      } else if (field === 'destinationCountry' && !PORT_OF_DISCHARGE_MAP[value]) {
        updated.portOfDischarge = '';
      }
      return updated;
    });
  };

  const showPortOfDischargeInput = !PORT_OF_DISCHARGE_MAP[formData.destinationCountry];

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-navy mb-3">
          Generate Your Export Documents
        </h2>
        <p className="text-base text-muted max-w-2xl mx-auto leading-relaxed">
          Fill in your shipment details once — we'll prepare all five customs documents automatically.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
        {/* ====== Section A ====== */}
        <div className="p-8">
          <SectionHeader
            letter="A"
            title="Your Business Details"
            subtitle="Your company registration and banking information"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Exporter Legal Name" required className="md:col-span-2">
              <input type="text" className={inputClass} value={formData.exporterName} onChange={handleChange('exporterName')} />
            </FormField>
            <FormField label="IEC Number" required>
              <input type="text" className={inputClass} placeholder="10-digit Import Export Code" value={formData.iecNumber} onChange={handleChange('iecNumber')} maxLength={10} />
            </FormField>
            <FormField label="GSTIN" required>
              <input type="text" className={inputClass} placeholder="15-character GST number" value={formData.gstin} onChange={handleChange('gstin')} maxLength={15} />
            </FormField>
            <FormField label="Complete Registered Address" required className="md:col-span-2">
              <textarea className={inputClass + ' min-h-[70px] resize-none'} value={formData.exporterAddress} onChange={handleChange('exporterAddress')} rows={2} />
            </FormField>
            <FormField label="Bank Name" required>
              <input type="text" className={inputClass} value={formData.bankName} onChange={handleChange('bankName')} />
            </FormField>
            <FormField label="Bank Account Number" required>
              <input type="text" className={inputClass} value={formData.bankAccount} onChange={handleChange('bankAccount')} />
            </FormField>
            <FormField label="IFSC Code" required>
              <input type="text" className={inputClass} value={formData.ifscCode} onChange={handleChange('ifscCode')} />
            </FormField>
            <FormField label="SWIFT Code" required>
              <input type="text" className={inputClass} placeholder="For international remittance" value={formData.swiftCode} onChange={handleChange('swiftCode')} />
            </FormField>
            <FormField label="AD Code" required>
              <input type="text" className={inputClass} placeholder="Authorised Dealer Code from your bank" value={formData.adCode} onChange={handleChange('adCode')} />
            </FormField>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* ====== Section B ====== */}
        <div className="p-8">
          <SectionHeader
            letter="B"
            title="Your Buyer Details"
            subtitle="Information about your overseas buyer"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Buyer Company Name" required className="md:col-span-2">
              <input type="text" className={inputClass} value={formData.buyerName} onChange={handleChange('buyerName')} />
            </FormField>
            <FormField label="Buyer Complete Address (including country)" required className="md:col-span-2">
              <textarea className={inputClass + ' min-h-[70px] resize-none'} value={formData.buyerAddress} onChange={handleChange('buyerAddress')} rows={2} />
            </FormField>
            <FormField label="Buyer Email" required>
              <input type="email" className={inputClass} value={formData.buyerEmail} onChange={handleChange('buyerEmail')} />
            </FormField>
            <FormField label="Destination Country" required>
              <select className={selectClass} value={formData.destinationCountry} onChange={handleChange('destinationCountry')}>
                <option value="">Select country</option>
                {DESTINATION_COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Port of Discharge" required>
              {showPortOfDischargeInput ? (
                <input type="text" className={inputClass} placeholder="Enter port of discharge" value={formData.portOfDischarge} onChange={handleChange('portOfDischarge')} />
              ) : (
                <div className="flex items-center gap-2">
                  <input type="text" className={inputClass + ' bg-green-50 border-green-200'} value={formData.portOfDischarge} readOnly />
                  <span className="text-xs text-success whitespace-nowrap font-medium">✓ Auto-filled</span>
                </div>
              )}
            </FormField>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* ====== Section C ====== */}
        <div className="p-8">
          <SectionHeader
            letter="C"
            title="Your Product & Shipment"
            subtitle="Details about the goods you are exporting"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Product Name" required>
              <input type="text" className={inputClass} value={formData.productName} onChange={handleChange('productName')} />
            </FormField>
            <FormField label="HS Code" required>
              <input type="text" className={inputClass} placeholder="8-digit Harmonized System code" value={formData.hsCode} onChange={handleChange('hsCode')} maxLength={8} />
            </FormField>
            <FormField label="Detailed Description of Goods" required className="md:col-span-2">
              <textarea className={inputClass + ' min-h-[70px] resize-none'} placeholder="Describe exactly what the goods are — this appears on all documents" value={formData.goodsDescription} onChange={handleChange('goodsDescription')} rows={2} />
            </FormField>
            <FormField label="Quantity" required>
              <input type="number" className={inputClass} value={formData.quantity} onChange={handleChange('quantity')} min={1} />
            </FormField>
            <FormField label="Unit of Measurement" required>
              <select className={selectClass} value={formData.unit} onChange={handleChange('unit')}>
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </FormField>
            <FormField label="Unit Price (Foreign Currency)" required>
              <input type="number" className={inputClass} value={formData.unitPrice} onChange={handleChange('unitPrice')} min={0} step={0.01} />
            </FormField>
            <FormField label="Currency" required>
              <select className={selectClass} value={formData.currency} onChange={handleChange('currency')}>
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Number of Packages/Cartons" required>
              <input type="number" className={inputClass} value={formData.numCartons} onChange={handleChange('numCartons')} min={1} />
            </FormField>
            <FormField label="Gross Weight per Carton (KG)" required>
              <input type="number" className={inputClass} value={formData.grossWeightPerCarton} onChange={handleChange('grossWeightPerCarton')} min={0} step={0.1} />
            </FormField>
            <FormField label="Net Weight per Carton (KG)" required>
              <input type="number" className={inputClass} value={formData.netWeightPerCarton} onChange={handleChange('netWeightPerCarton')} min={0} step={0.1} />
            </FormField>
            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">
                Carton Dimensions L × W × H (CM)
                <span className="text-error ml-0.5">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" className={inputClass} placeholder="L" value={formData.cartonLength} onChange={handleChange('cartonLength')} min={0} />
                <input type="number" className={inputClass} placeholder="W" value={formData.cartonWidth} onChange={handleChange('cartonWidth')} min={0} />
                <input type="number" className={inputClass} placeholder="H" value={formData.cartonHeight} onChange={handleChange('cartonHeight')} min={0} />
              </div>
            </div>
            <FormField label="Country of Origin">
              <input type="text" className={inputClass + ' bg-gray-50 cursor-not-allowed'} value="India" readOnly />
            </FormField>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* ====== Section D ====== */}
        <div className="p-8">
          <SectionHeader
            letter="D"
            title="Shipment Logistics"
            subtitle="Shipping and payment details"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Port of Loading" required>
              <select className={selectClass} value={formData.portOfLoading} onChange={handleChange('portOfLoading')}>
                <option value="">Select port</option>
                {PORTS_OF_LOADING.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </FormField>
            <FormField label="Incoterms" required>
              <select className={selectClass} value={formData.incoterms} onChange={handleChange('incoterms')}>
                {INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </FormField>
            <FormField label="Payment Terms" required>
              <select className={selectClass} value={formData.paymentTerms} onChange={handleChange('paymentTerms')}>
                {PAYMENT_TERMS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </FormField>
            <FormField label="Shipping Line" required>
              <input type="text" className={inputClass} value={formData.shippingLine} onChange={handleChange('shippingLine')} />
            </FormField>
            <FormField label="Container Type" required>
              <select className={selectClass} value={formData.containerType} onChange={handleChange('containerType')}>
                {CONTAINER_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Target Sailing Date" required>
              <input type="date" className={inputClass} value={formData.sailingDate} onChange={handleChange('sailingDate')} />
            </FormField>
            <FormField label="Invoice Number" className="md:col-span-2">
              <input type="text" className={inputClass} placeholder="Leave blank to auto-generate" value={formData.invoiceNumber} onChange={handleChange('invoiceNumber')} />
            </FormField>
          </div>
        </div>

        {/* CTA */}
        <div className="p-8 pt-2 pb-10">
          <button
            onClick={onGenerate}
            className="w-full py-4 bg-success hover:bg-green-700 text-white font-bold text-base rounded-xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all flex items-center justify-center gap-2 pulse-glow"
          >
            Generate My Export Documents
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
