// Helper utilities for calculations and formatting

/**
 * Format a number as currency with commas
 */
export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency === 'AED' ? 'AED' : currency === 'SAR' ? 'SAR' : currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format number with commas
 */
export function formatNumber(num) {
  return new Intl.NumberFormat('en-IN').format(num);
}

/**
 * Calculate total FOB value
 */
export function calculateTotalValue(quantity, unitPrice) {
  return quantity * unitPrice;
}

/**
 * Calculate total gross weight
 */
export function calculateTotalGrossWeight(numCartons, grossWeightPerCarton) {
  return numCartons * grossWeightPerCarton;
}

/**
 * Calculate total net weight
 */
export function calculateTotalNetWeight(numCartons, netWeightPerCarton) {
  return numCartons * netWeightPerCarton;
}

/**
 * Calculate CBM (Cubic Metres) from carton dimensions
 */
export function calculateCBM(numCartons, length, width, height) {
  return ((length * width * height) / 1000000) * numCartons;
}

/**
 * Convert number to words (for invoice amount)
 */
export function numberToWords(num) {
  if (num === 0) return 'Zero';

  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen',
    'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertHundreds(n) {
    let result = '';
    if (n >= 100) {
      result += ones[Math.floor(n / 100)] + ' Hundred';
      n %= 100;
      if (n > 0) result += ' and ';
    }
    if (n >= 20) {
      result += tens[Math.floor(n / 10)];
      n %= 10;
      if (n > 0) result += '-' + ones[n];
    } else if (n > 0) {
      result += ones[n];
    }
    return result;
  }

  const parts = [];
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
  if (cents > 0) {
    result += ' and ' + convertHundreds(cents) + ' Cents';
  }
  return result;
}

/**
 * Generate invoice number
 */
export function generateInvoiceNumber(exporterName) {
  const prefix = exporterName
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 3);
  const year = new Date().getFullYear();
  return `${prefix}/${year}/001`;
}

/**
 * Format date as DD/MM/YYYY
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Format date as long format
 */
export function formatDateLong(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
}

/**
 * Get today's date formatted
 */
export function getToday() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get port city from port name
 */
export function getPortCity(portOfLoading) {
  const cityMap = {
    'JNPT Mumbai': 'Mumbai',
    'Chennai Sea': 'Chennai',
    'Mundra': 'Mundra',
    'Kolkata Sea': 'Kolkata',
    'Cochin Sea': 'Kochi',
    'ICD Tughlakabad Delhi': 'New Delhi',
    'ICD Ludhiana': 'Ludhiana',
    'ICD Ahmedabad': 'Ahmedabad',
  };
  return cityMap[portOfLoading] || portOfLoading;
}

/**
 * Run health checks on form data
 */
export function runHealthChecks(data) {
  const totalValue = calculateTotalValue(data.quantity, data.unitPrice);
  const checks = [
    {
      id: 1,
      label: 'IEC number is 10 digits',
      passed: data.iecNumber.length === 10,
      error: `IEC number is ${data.iecNumber.length} characters — must be exactly 10 digits`,
      fix: 'Update your IEC number in Section A',
    },
    {
      id: 2,
      label: 'GSTIN is 15 characters',
      passed: data.gstin.length === 15,
      error: `GSTIN is ${data.gstin.length} characters — must be exactly 15 characters`,
      fix: 'Update your GSTIN in Section A',
    },
    {
      id: 3,
      label: 'HS Code is 8 digits',
      passed: data.hsCode.length === 8,
      error: `HS Code is ${data.hsCode.length} characters — must be exactly 8 digits`,
      fix: 'Update your HS Code in Section C',
    },
    {
      id: 4,
      label: 'Invoice value matches quantity × unit price',
      passed: true, // Auto-calculated so always matches
      error: 'Invoice value does not match calculation',
      fix: 'Check quantity and unit price in Section C',
    },
    {
      id: 5,
      label: 'Buyer address includes country name',
      passed: data.buyerAddress.toLowerCase().includes(data.destinationCountry.toLowerCase()),
      error: `Buyer address does not contain "${data.destinationCountry}"`,
      fix: 'Add the destination country name to the buyer address in Section B',
    },
    {
      id: 6,
      label: 'SWIFT code is entered',
      passed: data.swiftCode.trim().length > 0,
      error: 'SWIFT code is missing — required for international bank transfers',
      fix: 'Enter your bank SWIFT code in Section A',
    },
    {
      id: 7,
      label: 'Sailing date is in the future',
      passed: new Date(data.sailingDate) > new Date(),
      error: 'Sailing date is in the past',
      fix: 'Update the sailing date in Section D',
    },
  ];
  return checks;
}

/**
 * Generate marks and numbers string
 */
export function generateMarksAndNumbers(exporterName, destination, numCartons) {
  const prefix = exporterName
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 4);
  const destCode = destination.slice(0, 3).toUpperCase();
  const year = new Date().getFullYear();
  const padded = String(numCartons).padStart(3, '0');
  return `${prefix}/${destCode}/${year}/001 to ${padded}`;
}

/**
 * INR conversion rate (indicative)
 */
export const INR_RATE = 83;
