// Destination country options
export const DESTINATION_COUNTRIES = [
  'UAE', 'USA', 'UK', 'Germany', 'Singapore',
  'Australia', 'Saudi Arabia', 'Bangladesh', 'Nepal', 'Sri Lanka', 'Other'
];

// Port of discharge auto-fill map
export const PORT_OF_DISCHARGE_MAP = {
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

// Units of measurement
export const UNITS = ['KGS', 'PCS', 'MTR', 'NOS', 'BOX', 'MT', 'LTR', 'SET'];

// Currencies
export const CURRENCIES = ['USD', 'EUR', 'AED', 'GBP', 'SGD', 'AUD', 'SAR'];

// Ports of loading
export const PORTS_OF_LOADING = [
  'JNPT Mumbai',
  'Chennai Sea',
  'Mundra',
  'Kolkata Sea',
  'Cochin Sea',
  'ICD Tughlakabad Delhi',
  'ICD Ludhiana',
  'ICD Ahmedabad'
];

// Incoterms
export const INCOTERMS = ['FOB', 'CIF', 'EXW', 'CFR'];

// Payment terms
export const PAYMENT_TERMS = [
  'Advance T/T',
  'Letter of Credit at Sight',
  'Documents against Payment',
  'Documents against Acceptance'
];

// Container types
export const CONTAINER_TYPES = ['FCL 20ft', 'FCL 40ft', 'LCL'];

// FTA data
export const FTA_DATA = {
  'UAE': { name: 'India-UAE CEPA', standardDuty: 5, ftaDuty: 0 },
  'Singapore': { name: 'India-Singapore CECA', standardDuty: 5, ftaDuty: 0 },
  'Bangladesh': { name: 'SAFTA', standardDuty: 10, ftaDuty: 0 },
  'Nepal': { name: 'SAFTA', standardDuty: 10, ftaDuty: 0 },
  'Sri Lanka': { name: 'India-Sri Lanka FTA', standardDuty: 8, ftaDuty: 0 },
  'Australia': { name: 'India-Australia ECTA', standardDuty: 5, ftaDuty: 0 },
  'UK': { name: 'India-UK FTA', standardDuty: 5, ftaDuty: 0 },
};

// Port codes for Shipping Bill
export const PORT_CODES = {
  'JNPT Mumbai': 'INNSA',
  'Chennai Sea': 'INMAA',
  'Mundra': 'INMUN',
  'Kolkata Sea': 'INCCU',
  'Cochin Sea': 'INCOK',
  'ICD Tughlakabad Delhi': 'INTKD',
  'ICD Ludhiana': 'INLDH',
  'ICD Ahmedabad': 'INAMD',
};

// Country codes
export const COUNTRY_CODES = {
  'UAE': 'AE',
  'USA': 'US',
  'UK': 'GB',
  'Germany': 'DE',
  'Singapore': 'SG',
  'Australia': 'AU',
  'Saudi Arabia': 'SA',
  'Bangladesh': 'BD',
  'Nepal': 'NP',
  'Sri Lanka': 'LK',
};

// Generate demo data with a sailing date 30 days from today
const getSailingDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().split('T')[0];
};

export const DEMO_DATA = {
  // Section A — Exporter details
  exporterName: 'Priya Textiles Pvt Ltd',
  iecNumber: '0816012345',
  gstin: '27AABCP1234A1Z5',
  exporterAddress: 'Plot 45, MIDC Industrial Area, Bhiwandi, Thane, Maharashtra 421302, India',
  bankName: 'State Bank of India, Bhiwandi Branch',
  bankAccount: '38291047563',
  ifscCode: 'SBIN0012847',
  swiftCode: 'SBININBB476',
  adCode: '1284700',

  // Section B — Buyer details
  buyerName: 'Al Noor Trading LLC',
  buyerAddress: 'Warehouse 7, Jebel Ali Free Zone, Dubai, UAE 00000',
  buyerEmail: 'procurement@alnoortrading.ae',
  destinationCountry: 'UAE',
  portOfDischarge: 'Jebel Ali',

  // Section C — Product and shipment
  productName: 'Pure Cotton Sarees',
  goodsDescription: 'Handwoven pure cotton sarees in assorted colours and designs, manufactured in India, suitable for ladies ethnic wear',
  hsCode: '52089090',
  quantity: 500,
  unit: 'PCS',
  unitPrice: 12.50,
  currency: 'USD',
  numCartons: 25,
  grossWeightPerCarton: 8,
  netWeightPerCarton: 7,
  cartonLength: 60,
  cartonWidth: 40,
  cartonHeight: 40,
  countryOfOrigin: 'India',

  // Section D — Logistics
  portOfLoading: 'JNPT Mumbai',
  incoterms: 'FOB',
  paymentTerms: 'Advance T/T',
  shippingLine: 'Maersk Line',
  containerType: 'FCL 20ft',
  sailingDate: getSailingDate(),
  invoiceNumber: '',
};

// Document definitions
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
