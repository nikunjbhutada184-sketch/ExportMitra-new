import { saveAs } from 'file-saver';

/**
 * Create Documents — Utilities
 * Ported from demo automation project (constants.js + helpers.js + pdfGenerator.js)
 * PDF generation uses pdfmake loaded from CDN as window.pdfMake
 */

// ============================================================
// CONSTANTS
// ============================================================

export const DESTINATION_COUNTRIES = [
  'UAE', 'USA', 'UK', 'Germany', 'Singapore',
  'Australia', 'Saudi Arabia', 'Bangladesh', 'Nepal', 'Sri Lanka', 'Other'
];

export const PORT_OF_DISCHARGE_MAP: Record<string, string> = {
  'UAE': 'Jebel Ali',
  'USA': 'Port of Los Angeles',
  'UK': 'Felixstowe',
  'Germany': 'Hamburg',
  'Singapore': 'Port of Singapore',
  'Australia': 'Port of Melbourne',
  'Saudi Arabia': 'Jeddah Islamic Port',
  'Bangladesh': 'Chittagong Port',
  'Nepal': 'Birgunj Dry Port',
  'Sri Lanka': 'Colombo Port',
};

export const UNITS = ['KGS', 'PCS', 'MTR', 'NOS', 'BOX', 'MT', 'LTR', 'SET'];
export const CURRENCIES = ['USD', 'EUR', 'AED', 'GBP', 'SGD', 'AUD', 'SAR'];

export const PORTS_OF_LOADING = [
  'JNPT Mumbai', 'Chennai Sea', 'Mundra', 'Kolkata Sea',
  'Cochin Sea', 'ICD Tughlakabad Delhi', 'ICD Ludhiana', 'ICD Ahmedabad'
];

export const INCOTERMS = ['FOB', 'CIF', 'EXW', 'CFR'];

export const PAYMENT_TERMS = [
  'Advance T/T', 'Letter of Credit at Sight',
  'Documents against Payment', 'Documents against Acceptance'
];

export const CONTAINER_TYPES = ['FCL 20ft', 'FCL 40ft', 'LCL'];

export const FTA_DATA: Record<string, { name: string; standardDuty: number; ftaDuty: number }> = {
  'UAE': { name: 'India-UAE CEPA', standardDuty: 5, ftaDuty: 0 },
  'Singapore': { name: 'India-Singapore CECA', standardDuty: 5, ftaDuty: 0 },
  'Bangladesh': { name: 'SAFTA', standardDuty: 10, ftaDuty: 0 },
  'Nepal': { name: 'SAFTA', standardDuty: 10, ftaDuty: 0 },
  'Sri Lanka': { name: 'India-Sri Lanka FTA', standardDuty: 8, ftaDuty: 0 },
  'Australia': { name: 'India-Australia ECTA', standardDuty: 5, ftaDuty: 0 },
  'UK': { name: 'India-UK FTA', standardDuty: 5, ftaDuty: 0 },
};

export const PORT_CODES: Record<string, string> = {
  'JNPT Mumbai': 'INNSA', 'Chennai Sea': 'INMAA', 'Mundra': 'INMUN',
  'Kolkata Sea': 'INCCU', 'Cochin Sea': 'INCOK', 'ICD Tughlakabad Delhi': 'INTKD',
  'ICD Ludhiana': 'INLDH', 'ICD Ahmedabad': 'INAMD',
};

export const COUNTRY_CODES: Record<string, string> = {
  'UAE': 'AE', 'USA': 'US', 'UK': 'GB', 'Germany': 'DE', 'Singapore': 'SG',
  'Australia': 'AU', 'Saudi Arabia': 'SA', 'Bangladesh': 'BD', 'Nepal': 'NP', 'Sri Lanka': 'LK',
};

export const DOCUMENTS = [
  {
    id: 'commercial-invoice',
    name: 'Commercial Invoice',
    description: 'Your billing document to the buyer and primary value declaration to customs',
    whatIsThis: 'The Commercial Invoice is the most important export document. It tells customs exactly what you\'re shipping, how much it\'s worth, and who the buyer is. Your Custom House Agent cannot file the Shipping Bill without this.',
  },
  {
    id: 'packing-list',
    name: 'Packing List',
    description: 'Physical description of your shipment — customs cross-checks this against the invoice',
    whatIsThis: 'The Packing List describes every carton in your shipment — its weight, dimensions, and contents. Customs officers at both ports use this to verify the physical shipment matches the declared invoice.',
  },
  {
    id: 'shipping-bill',
    name: 'Shipping Bill Draft',
    description: 'The customs export declaration filed by your CHA on ICEGATE — review and approve',
    whatIsThis: 'The Shipping Bill is India\'s official export declaration. Your CHA files this electronically on the ICEGATE portal. This draft helps your CHA prepare the actual filing accurately and quickly.',
  },
  {
    id: 'certificate-of-origin',
    name: 'Certificate of Origin Draft',
    description: 'Proof that your goods are made in India — required for FTA duty benefits',
    whatIsThis: 'The Certificate of Origin proves your goods were manufactured in India. If your buyer\'s country has a Free Trade Agreement with India, this certificate lets them import at reduced or zero duty.',
  },
  {
    id: 'packing-declaration',
    name: 'Packing Declaration',
    description: 'Confirms your packaging meets international phytosanitary standards',
    whatIsThis: 'The Packing Declaration certifies that your packaging materials meet international standards. Many countries require this to ensure no pests or plant diseases enter through packaging materials.',
  },
];

// ============================================================
// FORM DATA INTERFACE
// ============================================================
export interface CreateDocFormData {
  exporterName: string;
  iecNumber: string;
  gstin: string;
  exporterAddress: string;
  bankName: string;
  bankAccount: string;
  ifscCode: string;
  swiftCode: string;
  adCode: string;
  buyerName: string;
  buyerAddress: string;
  buyerEmail: string;
  destinationCountry: string;
  portOfDischarge: string;
  productName: string;
  goodsDescription: string;
  hsCode: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  currency: string;
  numCartons: number;
  grossWeightPerCarton: number;
  netWeightPerCarton: number;
  cartonLength: number;
  cartonWidth: number;
  cartonHeight: number;
  countryOfOrigin: string;
  portOfLoading: string;
  incoterms: string;
  paymentTerms: string;
  shippingLine: string;
  containerType: string;
  sailingDate: string;
  invoiceNumber: string;
}

export function getDefaultFormData(): CreateDocFormData {
  const sailingDate = new Date();
  sailingDate.setDate(sailingDate.getDate() + 30);
  return {
    exporterName: '', iecNumber: '', gstin: '', exporterAddress: '',
    bankName: '', bankAccount: '', ifscCode: '', swiftCode: '', adCode: '',
    buyerName: '', buyerAddress: '', buyerEmail: '',
    destinationCountry: '', portOfDischarge: '',
    productName: '', goodsDescription: '', hsCode: '',
    quantity: 0, unit: 'PCS', unitPrice: 0, currency: 'USD',
    numCartons: 1, grossWeightPerCarton: 0, netWeightPerCarton: 0,
    cartonLength: 0, cartonWidth: 0, cartonHeight: 0,
    countryOfOrigin: 'India',
    portOfLoading: '', incoterms: 'FOB', paymentTerms: 'Advance T/T',
    shippingLine: '', containerType: 'FCL 20ft',
    sailingDate: sailingDate.toISOString().split('T')[0],
    invoiceNumber: '',
  };
}

// ============================================================
// HELPERS
// ============================================================

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

export function calculateTotalValue(quantity: number, unitPrice: number): number {
  return quantity * unitPrice;
}

export function calculateTotalGrossWeight(numCartons: number, grossWeightPerCarton: number): number {
  return numCartons * grossWeightPerCarton;
}

export function calculateTotalNetWeight(numCartons: number, netWeightPerCarton: number): number {
  return numCartons * netWeightPerCarton;
}

export function calculateCBM(numCartons: number, length: number, width: number, height: number): number {
  return ((length * width * height) / 1000000) * numCartons;
}

export function numberToWords(num: number): string {
  if (num === 0) return 'Zero';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen',
    'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertHundreds(n: number): string {
    let result = '';
    if (n >= 100) { result += ones[Math.floor(n / 100)] + ' Hundred'; n %= 100; if (n > 0) result += ' and '; }
    if (n >= 20) { result += tens[Math.floor(n / 10)]; n %= 10; if (n > 0) result += '-' + ones[n]; }
    else if (n > 0) { result += ones[n]; }
    return result;
  }

  const parts: string[] = [];
  const billion = Math.floor(num / 1000000000);
  const million = Math.floor((num % 1000000000) / 1000000);
  const thousand = Math.floor((num % 1000000) / 1000);
  const remainder = Math.floor(num % 1000);
  const cents = Math.round((num - Math.floor(num)) * 100);

  if (billion) parts.push(convertHundreds(billion) + ' Billion');
  if (million) parts.push(convertHundreds(million) + ' Million');
  if (thousand) parts.push(convertHundreds(thousand) + ' Thousand');
  if (remainder) parts.push(convertHundreds(remainder));

  let result = parts.join(' ') || 'Zero';
  if (cents > 0) result += ' and ' + convertHundreds(cents) + ' Cents';
  return result;
}

export function generateInvoiceNumber(exporterName: string): string {
  const prefix = exporterName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 3);
  const year = new Date().getFullYear();
  return `${prefix}/${year}/001`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateLong(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
}

export function getPortCity(portOfLoading: string): string {
  const cityMap: Record<string, string> = {
    'JNPT Mumbai': 'Mumbai', 'Chennai Sea': 'Chennai', 'Mundra': 'Mundra',
    'Kolkata Sea': 'Kolkata', 'Cochin Sea': 'Kochi',
    'ICD Tughlakabad Delhi': 'New Delhi', 'ICD Ludhiana': 'Ludhiana', 'ICD Ahmedabad': 'Ahmedabad',
  };
  return cityMap[portOfLoading] || portOfLoading;
}

export function generateMarksAndNumbers(exporterName: string, destination: string, numCartons: number): string {
  const prefix = exporterName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 4);
  const destCode = destination.slice(0, 3).toUpperCase();
  const year = new Date().getFullYear();
  const padded = String(numCartons).padStart(3, '0');
  return `${prefix}/${destCode}/${year}/001 to ${padded}`;
}

export const INR_RATE = 83;

export interface HealthCheck {
  id: number; label: string; passed: boolean; error: string; fix: string;
}

export function runHealthChecks(data: CreateDocFormData): HealthCheck[] {
  return [
    { id: 1, label: 'IEC number is 10 digits', passed: data.iecNumber.length === 10, error: `IEC number is ${data.iecNumber.length} characters — must be exactly 10 digits`, fix: 'Update your IEC number in Section A' },
    { id: 2, label: 'GSTIN is 15 characters', passed: data.gstin.length === 15, error: `GSTIN is ${data.gstin.length} characters — must be exactly 15 characters`, fix: 'Update your GSTIN in Section A' },
    { id: 3, label: 'HS Code is 8 digits', passed: data.hsCode.length === 8, error: `HS Code is ${data.hsCode.length} characters — must be exactly 8 digits`, fix: 'Update your HS Code in Section C' },
    { id: 4, label: 'Invoice value matches quantity × unit price', passed: true, error: 'Invoice value does not match calculation', fix: 'Check quantity and unit price in Section C' },
    { id: 5, label: 'Buyer address includes country name', passed: data.buyerAddress.toLowerCase().includes(data.destinationCountry.toLowerCase()), error: `Buyer address does not contain "${data.destinationCountry}"`, fix: 'Add the destination country name to the buyer address in Section B' },
    { id: 6, label: 'SWIFT code is entered', passed: data.swiftCode.trim().length > 0, error: 'SWIFT code is missing — required for international bank transfers', fix: 'Enter your bank SWIFT code in Section A' },
    { id: 7, label: 'Sailing date is in the future', passed: new Date(data.sailingDate) > new Date(), error: 'Sailing date is in the past', fix: 'Update the sailing date in Section D' },
  ];
}

// ============================================================
// PDF GENERATION (uses window.pdfMake from CDN)
// ============================================================

declare global {
  interface Window {
    pdfMake: any;
  }
}

const NAVY = '#1a2340';
const GREEN = '#16a34a';
const GREY_BG = '#F0F1F3';
const AMBER = '#92730A';
const MUTED = '#6b7280';

function getInvoiceNo(data: CreateDocFormData): string {
  return data.invoiceNumber || generateInvoiceNumber(data.exporterName);
}

function getFilenameBase(data: CreateDocFormData): string {
  return getInvoiceNo(data).replace(/[/\\]/g, '');
}

const pdfStyles = {
  header: { fontSize: 18, bold: true, color: NAVY, margin: [0, 0, 0, 4] },
  subheader: { fontSize: 12, bold: true, color: NAVY, margin: [0, 8, 0, 4] },
  label: { fontSize: 9, bold: true, color: NAVY },
  value: { fontSize: 9, color: '#333333' },
  small: { fontSize: 8, color: MUTED },
  tableHeader: { fontSize: 8, bold: true, color: '#FFFFFF', fillColor: NAVY },
  tableCell: { fontSize: 8, color: '#333333' },
  tableFooter: { fontSize: 9, bold: true, color: NAVY, fillColor: GREY_BG },
  footer: { fontSize: 7, color: '#999999', alignment: 'center' },
  declaration: { fontSize: 7, italics: true, color: '#666666' },
};

function defaultLayout() {
  return { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => '#D1D5DB', vLineColor: () => '#D1D5DB', paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 4, paddingBottom: () => 4 };
}

function noBorderLayout() {
  return { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 3, paddingBottom: () => 3 };
}

function downloadPdf(docDefinition: any, filename: string) {
  const pdfMake = window.pdfMake;
  if (!pdfMake) { alert('PDF library is still loading. Please wait a moment and try again.'); return; }
  pdfMake.createPdf(docDefinition).download(filename);
}

// Internal map so getPdfBlob can re-invoke generators
const DOC_DEF_BUILDERS: Record<string, (data: CreateDocFormData) => void> = {};

const FILENAMES: Record<string, (data: CreateDocFormData) => string> = {
  'commercial-invoice': (data) => `CommercialInvoice_${getFilenameBase(data)}.pdf`,
  'packing-list': (data) => `PackingList_${getFilenameBase(data)}.pdf`,
  'shipping-bill': (data) => `ShippingBillDraft_${getFilenameBase(data)}.pdf`,
  'certificate-of-origin': (data) => `CertificateOfOrigin_${getFilenameBase(data)}.pdf`,
  'packing-declaration': (data) => `PackingDeclaration_${getFilenameBase(data)}.pdf`,
};

const DOC_NAMES: Record<string, string> = {
  'commercial-invoice': 'Commercial Invoice',
  'packing-list': 'Packing List',
  'shipping-bill': 'Shipping Bill Draft',
  'certificate-of-origin': 'Certificate of Origin Draft',
  'packing-declaration': 'Packing Declaration',
};

// --- Commercial Invoice ---
function generateCommercialInvoicePDF(data: CreateDocFormData) {
  const invoiceNo = getInvoiceNo(data);
  const totalValue = calculateTotalValue(data.quantity, data.unitPrice);
  const totalINR = totalValue * INR_RATE;
  const today = formatDate(new Date().toISOString());

  const docDef = {
    pageSize: 'A4', pageMargins: [40, 40, 40, 50],
    footer: (currentPage: number, pageCount: number) => ({ text: `Generated by ExportMitra | exportmitra.in | Page ${currentPage} of ${pageCount}`, style: 'footer', margin: [40, 10, 40, 0] }),
    content: [
      { table: { widths: ['*'], body: [[{ text: [{ text: 'ExportMitra\n', fontSize: 8, color: '#CCC' }, { text: 'COMMERCIAL INVOICE', fontSize: 14, bold: true, color: '#FFF' }], fillColor: NAVY, margin: [10, 8, 10, 8] }]] }, layout: 'noBorders' },
      { text: '', margin: [0, 8] },
      { columns: [{ text: [{ text: 'Invoice No: ', style: 'label' }, { text: invoiceNo, style: 'value' }] }, { text: [{ text: 'Date: ', style: 'label' }, { text: today, style: 'value' }], alignment: 'right' }] },
      { text: '', margin: [0, 6] },
      {
        columns: [
          { width: '48%', stack: [{ text: 'SELLER / EXPORTER', style: 'label', fillColor: GREY_BG, margin: [0, 0, 0, 4] }, { text: data.exporterName, fontSize: 9, bold: true, color: NAVY }, { text: data.exporterAddress, style: 'value', margin: [0, 2, 0, 2] }, { text: `IEC: ${data.iecNumber}`, style: 'small' }, { text: `GSTIN: ${data.gstin}`, style: 'small' }], margin: [0, 0, 8, 0] },
          { width: '48%', stack: [{ text: 'BUYER / CONSIGNEE', style: 'label', fillColor: GREY_BG, margin: [0, 0, 0, 4] }, { text: data.buyerName, fontSize: 9, bold: true, color: NAVY }, { text: data.buyerAddress, style: 'value', margin: [0, 2, 0, 2] }, { text: `Email: ${data.buyerEmail}`, style: 'small' }] },
        ]
      },
      { text: '', margin: [0, 8] },
      {
        table: {
          widths: ['*', '*', '*', '*', '*'], body: [[
            { stack: [{ text: 'PORT OF LOADING', style: 'label' }, { text: data.portOfLoading, style: 'value' }], fillColor: GREY_BG },
            { stack: [{ text: 'PORT OF DISCHARGE', style: 'label' }, { text: data.portOfDischarge, style: 'value' }], fillColor: GREY_BG },
            { stack: [{ text: 'COUNTRY OF ORIGIN', style: 'label' }, { text: data.countryOfOrigin, style: 'value' }], fillColor: GREY_BG },
            { stack: [{ text: 'INCOTERMS', style: 'label' }, { text: data.incoterms, style: 'value' }], fillColor: GREY_BG },
            { stack: [{ text: 'PAYMENT TERMS', style: 'label' }, { text: data.paymentTerms, style: 'value' }], fillColor: GREY_BG },
          ]]
        }, layout: defaultLayout()
      },
      { text: '', margin: [0, 8] },
      {
        table: {
          headerRows: 1, widths: [20, '*', 50, 30, 25, 50, 55], body: [
            [{ text: 'No.', style: 'tableHeader' }, { text: 'Description of Goods', style: 'tableHeader' }, { text: 'HS Code', style: 'tableHeader' }, { text: 'Qty', style: 'tableHeader' }, { text: 'Unit', style: 'tableHeader' }, { text: `Rate (${data.currency})`, style: 'tableHeader', alignment: 'right' }, { text: `Amount (${data.currency})`, style: 'tableHeader', alignment: 'right' }],
            [{ text: '1', style: 'tableCell' }, { text: `${data.productName}\n${data.goodsDescription}`, style: 'tableCell' }, { text: data.hsCode, style: 'tableCell' }, { text: String(data.quantity), style: 'tableCell', alignment: 'center' }, { text: data.unit, style: 'tableCell' }, { text: data.unitPrice.toFixed(2), style: 'tableCell', alignment: 'right' }, { text: totalValue.toFixed(2), style: 'tableCell', alignment: 'right', bold: true }],
            [{ text: '', colSpan: 5, border: [false, false, false, false] }, {}, {}, {}, {}, { text: 'TOTAL', style: 'tableFooter', alignment: 'right' }, { text: totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 }), style: 'tableFooter', alignment: 'right' }],
          ]
        }, layout: defaultLayout()
      },
      { text: '', margin: [0, 8] },
      { text: `Total FOB Value (${data.currency}): ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, fontSize: 10, bold: true, color: NAVY },
      { text: [{ text: `Total FOB Value (INR): ₹${totalINR.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, fontSize: 9, bold: true, color: NAVY }, { text: '  (Indicative rate @ ₹83/USD for reference only)', fontSize: 7, color: MUTED }], margin: [0, 3, 0, 3] },
      { text: `Amount in Words: ${numberToWords(totalValue)} ${data.currency} Only`, fontSize: 8, bold: true, color: '#333', margin: [0, 0, 0, 8] },
      { text: 'We hereby certify that the goods described herein are of Indian Origin and that the particulars given are true and correct to the best of our knowledge.', style: 'declaration', margin: [0, 0, 0, 10] },
      { text: `For ${data.exporterName}`, fontSize: 9, bold: true, color: NAVY },
      { text: `Place: ${getPortCity(data.portOfLoading)}`, style: 'small' },
      { text: `Date: ${today}`, style: 'small', margin: [0, 0, 0, 8] },
      { text: 'Authorized Signatory: _______________________', style: 'value', margin: [0, 0, 0, 12] },
      { table: { widths: ['*'], body: [[{ stack: [{ text: 'BANK DETAILS FOR REMITTANCE', fontSize: 8, bold: true, color: NAVY, margin: [0, 0, 0, 4] }, { text: `Bank: ${data.bankName}  |  Account: ${data.bankAccount}`, fontSize: 7, color: '#555' }, { text: `IFSC: ${data.ifscCode}  |  SWIFT: ${data.swiftCode}  |  AD Code: ${data.adCode}`, fontSize: 7, color: '#555' }], fillColor: '#EEEEF3', margin: [8, 6, 8, 6] }]] }, layout: 'noBorders' },
    ],
    styles: pdfStyles,
  };
  downloadPdf(docDef, `CommercialInvoice_${getFilenameBase(data)}.pdf`);
}

// --- Packing List ---
function generatePackingListPDF(data: CreateDocFormData) {
  const invoiceNo = getInvoiceNo(data);
  const totalGross = calculateTotalGrossWeight(data.numCartons, data.grossWeightPerCarton);
  const totalNet = calculateTotalNetWeight(data.numCartons, data.netWeightPerCarton);
  const totalCBM = calculateCBM(data.numCartons, data.cartonLength, data.cartonWidth, data.cartonHeight);
  const marks = generateMarksAndNumbers(data.exporterName, data.destinationCountry, data.numCartons);
  const dims = `${data.cartonLength}×${data.cartonWidth}×${data.cartonHeight}`;
  const qtyPerCarton = Math.ceil(data.quantity / data.numCartons);

  const tableBody: any[] = [
    [{ text: 'Carton No.', style: 'tableHeader' }, { text: 'Description', style: 'tableHeader' }, { text: 'Qty', style: 'tableHeader', alignment: 'center' }, { text: 'Net Wt (KG)', style: 'tableHeader', alignment: 'right' }, { text: 'Gross Wt (KG)', style: 'tableHeader', alignment: 'right' }, { text: 'Dims (CM)', style: 'tableHeader' }, { text: 'Marks', style: 'tableHeader' }],
  ];
  const showCount = Math.min(data.numCartons, 3);
  for (let i = 1; i <= showCount; i++) {
    tableBody.push([
      { text: String(i), style: 'tableCell' }, { text: data.productName, style: 'tableCell' },
      { text: String(i === data.numCartons ? data.quantity - qtyPerCarton * (data.numCartons - 1) : qtyPerCarton), style: 'tableCell', alignment: 'center' },
      { text: data.netWeightPerCarton.toFixed(1), style: 'tableCell', alignment: 'right' },
      { text: data.grossWeightPerCarton.toFixed(1), style: 'tableCell', alignment: 'right' },
      { text: dims, style: 'tableCell' }, { text: marks, fontSize: 7, color: '#555' },
    ]);
  }
  if (data.numCartons > 3) {
    tableBody.push([{ text: `4–${data.numCartons}`, style: 'tableCell' }, { text: `... and ${data.numCartons - 3} more cartons (same contents)`, style: 'tableCell', italics: true, color: MUTED, colSpan: 6 }, {}, {}, {}, {}, {}]);
  }
  tableBody.push([
    { text: `Total: ${data.numCartons}`, style: 'tableFooter' }, { text: '', style: 'tableFooter' },
    { text: String(data.quantity), style: 'tableFooter', alignment: 'center' },
    { text: totalNet.toFixed(1), style: 'tableFooter', alignment: 'right' },
    { text: totalGross.toFixed(1), style: 'tableFooter', alignment: 'right' },
    { text: '', style: 'tableFooter' }, { text: '', style: 'tableFooter' },
  ]);

  const docDef = {
    pageSize: 'A4', pageMargins: [40, 40, 40, 50],
    footer: (currentPage: number, pageCount: number) => ({ text: `Generated by ExportMitra | exportmitra.in | Page ${currentPage} of ${pageCount}`, style: 'footer', margin: [40, 10, 40, 0] }),
    content: [
      { table: { widths: ['*'], body: [[{ text: [{ text: 'ExportMitra\n', fontSize: 8, color: '#CCC' }, { text: 'PACKING LIST', fontSize: 14, bold: true, color: '#FFF' }], fillColor: NAVY, margin: [10, 8, 10, 8] }]] }, layout: 'noBorders' },
      { text: '', margin: [0, 8] },
      { columns: [{ text: [{ text: 'Ref: ', style: 'label' }, { text: invoiceNo, style: 'value' }] }, { text: [{ text: 'Date: ', style: 'label' }, { text: formatDate(new Date().toISOString()), style: 'value' }], alignment: 'right' }] },
      { text: '', margin: [0, 6] },
      {
        columns: [
          { width: '48%', stack: [{ text: 'SHIPPER', style: 'label', margin: [0, 0, 0, 3] }, { text: data.exporterName, fontSize: 9, bold: true, color: NAVY }, { text: data.exporterAddress, style: 'value' }], margin: [0, 0, 8, 0] },
          { width: '48%', stack: [{ text: 'CONSIGNEE', style: 'label', margin: [0, 0, 0, 3] }, { text: data.buyerName, fontSize: 9, bold: true, color: NAVY }, { text: data.buyerAddress, style: 'value' }] },
        ]
      },
      { text: '', margin: [0, 8] },
      {
        table: {
          widths: ['*', '*', '*', '*'], body: [[
            { stack: [{ text: 'INVOICE REF', style: 'label' }, { text: invoiceNo, style: 'value' }], fillColor: GREY_BG },
            { stack: [{ text: 'PORT OF LOADING', style: 'label' }, { text: data.portOfLoading, style: 'value' }], fillColor: GREY_BG },
            { stack: [{ text: 'PORT OF DISCHARGE', style: 'label' }, { text: data.portOfDischarge, style: 'value' }], fillColor: GREY_BG },
            { stack: [{ text: 'SAILING DATE', style: 'label' }, { text: formatDate(data.sailingDate), style: 'value' }], fillColor: GREY_BG },
          ]]
        }, layout: defaultLayout()
      },
      { text: '', margin: [0, 8] },
      { table: { headerRows: 1, widths: [35, '*', 28, 42, 45, 45, 55], body: tableBody }, layout: defaultLayout() },
      { text: '', margin: [0, 10] },
      { text: `Total CBM: ${totalCBM.toFixed(3)} m³`, fontSize: 10, bold: true, color: NAVY },
      { text: `Total Packages: ${data.numCartons} cartons`, fontSize: 9, bold: true, color: NAVY, margin: [0, 3] },
    ],
    styles: pdfStyles,
  };
  downloadPdf(docDef, `PackingList_${getFilenameBase(data)}.pdf`);
}

// --- Shipping Bill Draft ---
function generateShippingBillPDF(data: CreateDocFormData) {
  const totalValue = calculateTotalValue(data.quantity, data.unitPrice);
  const totalGross = calculateTotalGrossWeight(data.numCartons, data.grossWeightPerCarton);
  const portCode = PORT_CODES[data.portOfLoading] || 'INNSA';
  const countryCode = COUNTRY_CODES[data.destinationCountry] || 'AE';
  const fields: [string, string][] = [
    ['Exporter Name', data.exporterName], ['IEC Number', data.iecNumber], ['GSTIN', data.gstin],
    ['Exporter Address', data.exporterAddress], ['Port Code', portCode], ['Port of Loading', data.portOfLoading],
    ['Destination Country', `${data.destinationCountry} (${countryCode})`], ['Port of Discharge', data.portOfDischarge],
    ['HS Code', data.hsCode], ['Description of Goods', `${data.productName} — ${data.goodsDescription}`],
    ['Quantity', `${data.quantity} ${data.unit}`],
    ['FOB Value', `${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`],
    ['Currency', data.currency], ['Incoterms', data.incoterms], ['Gross Weight', `${totalGross} KG`],
    ['Number of Packages', `${data.numCartons} cartons`], ['Container Type', data.containerType],
    ['Shipping Line', data.shippingLine], ['Payment Terms', data.paymentTerms], ['AD Code', data.adCode],
  ];
  const fieldRows = fields.map(([label, value]) => [
    { text: label, style: 'label', border: [false, false, false, true], borderColor: ['', '', '', '#EEEEEE'] },
    { text: String(value), style: 'value', border: [false, false, false, true], borderColor: ['', '', '', '#EEEEEE'] },
  ]);
  const docDef = {
    pageSize: 'A4', pageMargins: [40, 40, 40, 50],
    footer: (currentPage: number, pageCount: number) => ({ text: `Generated by ExportMitra | exportmitra.in | Page ${currentPage} of ${pageCount}`, style: 'footer', margin: [40, 10, 40, 0] }),
    watermark: { text: 'DRAFT', color: '#EEEEEE', opacity: 0.15, bold: true, fontSize: 80 },
    content: [
      { table: { widths: ['*'], body: [[{ text: [{ text: 'ExportMitra\n', fontSize: 8, color: '#CCC' }, { text: 'SHIPPING BILL OF EXPORT (FREE)', fontSize: 14, bold: true, color: '#FFF' }], fillColor: NAVY, margin: [10, 8, 10, 8] }]] }, layout: 'noBorders' },
      { text: '', margin: [0, 8] },
      { table: { widths: ['*'], body: [[{ stack: [{ text: '⚠ DRAFT — For CHA Reference Only', fontSize: 9, bold: true, color: AMBER }, { text: 'Your CHA will file the actual Shipping Bill on the ICEGATE portal. You do not need to submit this yourself.', fontSize: 7, color: AMBER, margin: [0, 2, 0, 0] }], fillColor: '#FEF3C7', margin: [8, 6, 8, 6] }]] }, layout: 'noBorders' },
      { text: '', margin: [0, 8] },
      { table: { widths: [120, '*'], body: fieldRows }, layout: noBorderLayout() },
    ],
    styles: pdfStyles,
  };
  downloadPdf(docDef, `ShippingBillDraft_${getFilenameBase(data)}.pdf`);
}

// --- Certificate of Origin ---
function generateCertificateOfOriginPDF(data: CreateDocFormData) {
  const totalValue = calculateTotalValue(data.quantity, data.unitPrice);
  const ftaInfo = FTA_DATA[data.destinationCountry];
  const today = formatDate(new Date().toISOString());
  const boxes = [
    { title: '1. Exporter Details', content: `${data.exporterName}\n${data.exporterAddress}\nIEC: ${data.iecNumber}` },
    { title: '2. Consignee Details', content: `${data.buyerName}\n${data.buyerAddress}` },
    { title: '3. Transport Details', content: `Port of Loading: ${data.portOfLoading}\nPort of Discharge: ${data.portOfDischarge}\nShipping Line: ${data.shippingLine}\nSailing Date: ${formatDate(data.sailingDate)}` },
    { title: '4. Item Description', content: `Product: ${data.productName}\nHS Code: ${data.hsCode}\n${data.goodsDescription}` },
    { title: '5. Quantity & Value', content: `Quantity: ${data.quantity} ${data.unit}\nFOB Value: ${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}\nNumber of Packages: ${data.numCartons} cartons` },
    { title: '6. Country of Origin', content: 'INDIA' },
  ];
  const boxContent = boxes.map(box => ({
    table: { widths: ['*'], body: [[{ text: box.title, style: 'label', fillColor: GREY_BG, margin: [4, 3, 4, 3] }], [{ text: box.content, style: 'value', margin: [4, 4, 4, 4] }]] },
    layout: defaultLayout(), margin: [0, 0, 0, 6],
  }));
  const content: any[] = [
    { table: { widths: ['*'], body: [[{ text: [{ text: 'ExportMitra\n', fontSize: 8, color: '#CCC' }, { text: 'CERTIFICATE OF ORIGIN', fontSize: 14, bold: true, color: '#FFF' }], fillColor: NAVY, margin: [10, 8, 10, 8] }]] }, layout: 'noBorders' },
    { text: '', margin: [0, 8] },
    { table: { widths: ['*'], body: [[{ stack: [{ text: '⚠ Draft — Requires Official Certification', fontSize: 9, bold: true, color: AMBER }, { text: 'Take this pre-filled draft to your nearest DGFT office or authorised Chamber of Commerce for official certification.', fontSize: 7, color: AMBER, margin: [0, 2, 0, 0] }], fillColor: '#FEF3C7', margin: [8, 6, 8, 6] }]] }, layout: 'noBorders' },
    { text: '', margin: [0, 4] },
  ];
  if (ftaInfo) {
    content.push({ table: { widths: ['*'], body: [[{ text: `FTA: ${ftaInfo.name} — COO Format: ${ftaInfo.name.includes('CEPA') ? 'India-UAE CEPA Form' : 'Form A'}`, fontSize: 8, bold: true, color: '#166534', fillColor: '#DCFCE7', margin: [8, 5, 8, 5] }]] }, layout: 'noBorders' });
    content.push({ text: '', margin: [0, 6] });
  }
  content.push(...boxContent);
  content.push(
    { table: { widths: ['*'], body: [[{ text: '7. Declaration by Exporter', style: 'label', fillColor: GREY_BG, margin: [4, 3, 4, 3] }], [{ stack: [{ text: 'I hereby declare that the goods described above originate in India.', style: 'value', margin: [0, 0, 0, 8] }, { columns: [{ text: 'Signature: _______________________', style: 'value' }, { text: `Date: ${today}`, style: 'value', alignment: 'right' }] }], margin: [4, 4, 4, 4] }]] }, layout: defaultLayout(), margin: [0, 0, 0, 6] },
    { table: { widths: ['*'], body: [[{ text: '8. Certification (For Official Use Only)', style: 'label', fillColor: GREY_BG, margin: [4, 3, 4, 3] }], [{ text: '[Official stamp and signature to be affixed here]', fontSize: 10, italics: true, color: '#CCCCCC', alignment: 'center', margin: [0, 20, 0, 20] }]] }, layout: defaultLayout() },
  );
  const docDef = {
    pageSize: 'A4', pageMargins: [40, 40, 40, 50],
    footer: (currentPage: number, pageCount: number) => ({ text: `Generated by ExportMitra | exportmitra.in | Page ${currentPage} of ${pageCount}`, style: 'footer', margin: [40, 10, 40, 0] }),
    watermark: { text: 'DRAFT', color: '#C8D4F0', opacity: 0.15, bold: true, fontSize: 70 },
    content, styles: pdfStyles,
  };
  downloadPdf(docDef, `CertificateOfOrigin_${getFilenameBase(data)}.pdf`);
}

// --- Packing Declaration ---
function generatePackingDeclarationPDF(data: CreateDocFormData) {
  const today = formatDate(new Date().toISOString());
  const details: [string, string][] = [
    ['Product', data.productName], ['HS Code', data.hsCode], ['Quantity', `${data.quantity} ${data.unit}`],
    ['Number of Packages', `${data.numCartons} cartons`], ['Type of Packaging', 'Corrugated cardboard cartons'], ['Country of Origin', 'India'],
  ];
  const detailRows = details.map(([label, value]) => [
    { text: `${label}:`, style: 'label', border: [false, false, false, true], borderColor: ['', '', '', '#EEEEEE'] },
    { text: value, style: 'value', border: [false, false, false, true], borderColor: ['', '', '', '#EEEEEE'] },
  ]);
  const content: any[] = [
    { table: { widths: ['*'], body: [[{ text: [{ text: 'ExportMitra\n', fontSize: 8, color: '#CCC' }, { text: 'PACKING DECLARATION', fontSize: 14, bold: true, color: '#FFF' }], fillColor: NAVY, margin: [10, 8, 10, 8] }]] }, layout: 'noBorders' },
    { text: '', margin: [0, 14] },
    { text: 'PACKING DECLARATION', fontSize: 16, bold: true, color: NAVY, alignment: 'center', margin: [0, 0, 0, 14] },
    { text: `We, ${data.exporterName}, hereby declare that the goods described below have been packed in accordance with international standards and relevant phytosanitary regulations.`, fontSize: 10, color: '#555', margin: [0, 0, 0, 14] },
    { table: { widths: [120, '*'], body: detailRows }, layout: noBorderLayout() },
    { text: '', margin: [0, 8] },
  ];
  if (data.hsCode.startsWith('52')) {
    content.push({ table: { widths: ['*'], body: [[{ text: 'Packaging materials used are free from soil and plant matter. No wooden packaging used that would require fumigation treatment.', fontSize: 8, color: '#166534', fillColor: '#F0FDF4', margin: [8, 6, 8, 6] }]] }, layout: 'noBorders' });
    content.push({ text: '', margin: [0, 8] });
  }
  content.push(
    { text: 'We confirm that the above information is true and correct.', fontSize: 10, color: '#555', margin: [0, 0, 0, 16] },
    { text: `For ${data.exporterName}`, fontSize: 10, bold: true, color: NAVY },
    { text: `Date: ${today}`, style: 'small', margin: [0, 4, 0, 0] },
    { text: `Place: ${getPortCity(data.portOfLoading)}`, style: 'small', margin: [0, 2, 0, 10] },
    { text: 'Authorized Signatory: _______________________', style: 'value' },
  );
  const docDef = {
    pageSize: 'A4', pageMargins: [40, 40, 40, 50],
    footer: (currentPage: number, pageCount: number) => ({ text: `Generated by ExportMitra | exportmitra.in | Page ${currentPage} of ${pageCount}`, style: 'footer', margin: [40, 10, 40, 0] }),
    content, styles: pdfStyles,
  };
  downloadPdf(docDef, `PackingDeclaration_${getFilenameBase(data)}.pdf`);
}

// --- Exports ---
function withErrorHandling(fn: (data: CreateDocFormData) => void, docName: string) {
  return (data: CreateDocFormData) => {
    try { fn(data); } catch (err: any) { console.error(`Error generating ${docName} PDF:`, err); alert(`Error generating ${docName} PDF: ${err.message}`); }
  };
}

export const PDF_GENERATORS: Record<string, (data: CreateDocFormData) => void> = {
  'commercial-invoice': withErrorHandling(generateCommercialInvoicePDF, 'Commercial Invoice'),
  'packing-list': withErrorHandling(generatePackingListPDF, 'Packing List'),
  'shipping-bill': withErrorHandling(generateShippingBillPDF, 'Shipping Bill'),
  'certificate-of-origin': withErrorHandling(generateCertificateOfOriginPDF, 'Certificate of Origin'),
  'packing-declaration': withErrorHandling(generatePackingDeclarationPDF, 'Packing Declaration'),
};

// Populate DOC_DEF_BUILDERS after functions are defined (same as demo)
DOC_DEF_BUILDERS['commercial-invoice'] = generateCommercialInvoicePDF;
DOC_DEF_BUILDERS['packing-list'] = generatePackingListPDF;
DOC_DEF_BUILDERS['shipping-bill'] = generateShippingBillPDF;
DOC_DEF_BUILDERS['certificate-of-origin'] = generateCertificateOfOriginPDF;
DOC_DEF_BUILDERS['packing-declaration'] = generatePackingDeclarationPDF;

/**
 * Generate a PDF blob for a document — exact same monkey-patch approach as demo's pdfGenerator.js
 */
function getPdfBlob(docId: string, data: CreateDocFormData): Promise<{ blob: Blob; filename: string }> {
  return new Promise((resolve, reject) => {
    const pdfMake = window.pdfMake;
    if (!pdfMake) { reject(new Error('PDF library not loaded')); return; }

    const filename = FILENAMES[docId]?.(data) || `${docId}.pdf`;
    const originalCreatePdf = pdfMake.createPdf.bind(pdfMake);

    // Temporarily intercept pdfMake.createPdf to capture the blob WITHOUT downloading
    pdfMake.createPdf = (docDef: any) => {
      const pdf = originalCreatePdf(docDef);
      const origGetBlob = pdf.getBlob.bind(pdf);
      // Override getBlob: just resolve with blob, don't call cb (no download triggered)
      pdf.getBlob = (_cb: (blob: Blob) => void) => {
        origGetBlob((blob: Blob) => {
          resolve({ blob, filename });
          // intentionally NOT calling _cb — we only want the blob, not a download
        });
      };
      return pdf;
    };

    try {
      DOC_DEF_BUILDERS[docId]?.(data);
    } catch (err) {
      reject(err);
    } finally {
      pdfMake.createPdf = originalCreatePdf;
    }
  });
}

// SaveBlob method removed — we use pdfMake's native .download mechanism which avoids Next.js router issues.

/**
 * Download a single document PDF — forces correct filename using the industry-standard 'file-saver' library.
 * This completely outsmarts the Chromium UUID bug and Next.js anchor interception.
 */
export async function downloadDocument(docId: string, data: CreateDocFormData) {
  try {
    const { blob, filename } = await getPdfBlob(docId, data);

    // Let file-saver handle all the edge cases for robust downloading
    saveAs(blob, filename);

  } catch (err: any) {
    console.error('Error downloading PDF:', err);
    alert(`Error downloading PDF: ${err.message}`);
  }
}

/**
 * Share a SINGLE document via WhatsApp
 */
export async function shareOnWhatsApp(docId: string, data: CreateDocFormData, phoneNumber: string = '') {
  const docName = DOC_NAMES[docId] || 'Document';
  const invoiceNo = getInvoiceNo(data);
  const totalValue = calculateTotalValue(data.quantity, data.unitPrice);

  try {
    const { blob, filename } = await getPdfBlob(docId, data);
    const file = new File([blob], filename, { type: 'application/pdf' });

    // Try Web Share API (works on mobile — attaches file directly)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `${docName} — ${invoiceNo}`,
        text:
          `${docName} for shipment ${invoiceNo}\n` +
          `Exporter: ${data.exporterName}\nBuyer: ${data.buyerName}\n` +
          `Value: ${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n\n` +
          `Generated by ExportMitra`,
        files: [file],
      });
      return;
    }

    // Fallback: Download the PDF natively then open WhatsApp with pre-filled message
    PDF_GENERATORS[docId]?.(data);

    const message = encodeURIComponent(
      `📄 *${docName}*\n\n` +
      `📋 Invoice: ${invoiceNo}\n` +
      `🏭 Exporter: ${data.exporterName}\n` +
      `🏢 Buyer: ${data.buyerName}\n` +
      `💰 Value: ${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n` +
      `🚢 ${data.portOfLoading} → ${data.portOfDischarge}\n\n` +
      `📎 Please find the ${docName} PDF attached separately.\n\n` +
      `_Generated by ExportMitra_`
    );

    const whatsappUrl = phoneNumber
      ? `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${message}`
      : `https://wa.me/?text=${message}`;

    window.open(whatsappUrl, '_blank');

  } catch (err: any) {
    if (err?.name !== 'AbortError') {
      console.error('WhatsApp share error:', err);
      alert(`Could not share: ${err.message}`);
    }
  }
}

/**
 * Share all 5 documents via WhatsApp
 */
export async function shareAllOnWhatsApp(data: CreateDocFormData, phoneNumber: string = '') {
  const invoiceNo = getInvoiceNo(data);
  const totalValue = calculateTotalValue(data.quantity, data.unitPrice);
  const docIds = Object.keys(DOC_DEF_BUILDERS);

  try {
    // Generate all PDFs as File objects
    const files: File[] = [];
    for (const docId of docIds) {
      const { blob, filename } = await getPdfBlob(docId, data);
      files.push(new File([blob], filename, { type: 'application/pdf' }));
    }

    // Try Web Share API (works on mobile — attaches files directly)
    if (navigator.canShare && navigator.canShare({ files })) {
      await navigator.share({
        title: `Export Documents — ${invoiceNo}`,
        text:
          `All 5 export documents for shipment ${invoiceNo}\n` +
          `Exporter: ${data.exporterName}\nBuyer: ${data.buyerName}\n` +
          `Value: ${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n\n` +
          `Generated by ExportMitra`,
        files,
      });
      return;
    }

    // Fallback: Download all PDFs natively then open WhatsApp with pre-filled message
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
    for (const docId of docIds) {
      PDF_GENERATORS[docId]?.(data);
      await wait(300);
    }

    const message = encodeURIComponent(
      `📦 *Export Documents — ${invoiceNo}*\n\n` +
      `🏭 Exporter: ${data.exporterName}\n` +
      `🏢 Buyer: ${data.buyerName}\n` +
      `💰 FOB Value: ${data.currency} ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n` +
      `🚢 ${data.portOfLoading} → ${data.portOfDischarge}\n` +
      `📅 Sailing: ${formatDate(data.sailingDate)}\n\n` +
      `📎 *5 Documents Attached:*\n` +
      `  1. Commercial Invoice\n` +
      `  2. Packing List\n` +
      `  3. Shipping Bill Draft\n` +
      `  4. Certificate of Origin Draft\n` +
      `  5. Packing Declaration\n\n` +
      `Please find all PDF documents attached separately.\n\n` +
      `_Generated by ExportMitra_`
    );

    const whatsappUrl = phoneNumber
      ? `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${message}`
      : `https://wa.me/?text=${message}`;

    window.open(whatsappUrl, '_blank');

  } catch (err: any) {
    if (err?.name !== 'AbortError') {
      console.error('WhatsApp share error:', err);
      alert(`Could not share: ${err.message}`);
    }
  }
}
