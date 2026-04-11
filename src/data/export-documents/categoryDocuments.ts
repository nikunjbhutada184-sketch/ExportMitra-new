// Category-Based Product Compliance Documents
// Maps business category to required compliance documents

export const CATEGORY_DOCUMENTS: Record<string, string[]> = {
  'Food / Agriculture': [
    'FSSAI License',
    'Phytosanitary Certificate',
    'APEDA Registration',
    'Health Certificate',
    'Pesticide Residue Test Report',
    'Organic Certification (if applicable)',
    'Cold Treatment Certificate (if applicable)',
    'Packaging & Label Compliance',
    'Halal Certificate (for specific countries)',
    'Veterinary Health Certificate (for animal products)',
  ],

  'Textiles / Garments': [
    'Textile Committee Registration',
    'Quality Inspection Certificate',
    'GOTS Certification (for organic textiles)',
    'AZO Free Certificate',
    'Color Fastness Test Report',
    'Fabric Composition Certificate',
    'Label Compliance Certificate',
    'Garment Testing Report',
  ],

  'Handicrafts / Lifestyle': [
    'Export Promotion Council Registration (EPCH)',
    'Certificate of Origin',
    'Quality Inspection Certificate',
    'Material Composition Certificate',
    'Fumigation Certificate (for wooden items)',
    'Handmade Declaration Certificate',
  ],

  'Chemicals': [
    'MSDS (Material Safety Data Sheet)',
    'Chemical Analysis Report',
    'Hazardous Goods Declaration',
    'Toxicity Report',
    'Lab Test Certificate',
    'REACH Compliance (for EU)',
    'Transport Emergency Card (TREM Card)',
  ],

  'Pharma / Healthcare': [
    'Drug Manufacturing License',
    'CDSCO Approval',
    'WHO-GMP Certificate',
    'Certificate of Pharmaceutical Product (COPP)',
    'Certificate of Analysis (COA)',
    'Batch Manufacturing Record',
    'Stability Data Report',
    'Export NOC (if required)',
  ],

  'Cosmetics / Personal Care': [
    'Cosmetic Manufacturing License',
    'CDSCO Registration',
    'Product Ingredient Declaration',
    'Safety Assessment Report',
    'Free Sale Certificate',
    'Label Compliance Certificate',
    'Microbial Test Report',
  ],

  'Electronics / Electrical': [
    'BIS Certification',
    'CE Certification (for EU)',
    'RoHS Compliance Certificate',
    'Test Report',
    'Product Safety Certificate',
    'EMC Test Report',
    'Energy Efficiency Certificate (if applicable)',
  ],

  'Machinery / Industrial Goods': [
    'Inspection Certificate',
    'Technical Specification Sheet',
    'Product Manual',
    'Test Report',
    'CE Certification (if required)',
    'ISO Certification',
    'Performance Certificate',
  ],

  'Automotive / Auto Parts': [
    'Automotive Industry Certification',
    'Test Report',
    'Inspection Certificate',
    'Homologation Certificate',
    'Quality Compliance Certificate',
    'Emission Compliance Certificate (if applicable)',
  ],

  'Metals / Engineering': [
    'Mill Test Certificate (MTC)',
    'Material Test Certificate',
    'Inspection Certificate',
    'Quality Compliance Certificate',
    'Heat Treatment Certificate',
    'Dimensional Inspection Report',
  ],

  'Software / IT': [
    'Service Export Invoice',
    'LUT (Letter of Undertaking)',
    'FIRC (Foreign Inward Remittance Certificate)',
    'Service Agreement',
    'Bank Realization Certificate (BRC / e-BRC)',
  ],

  'Professional Services': [
    'Service Agreement / Contract',
    'Invoice',
    'FIRC',
    'LUT',
    'Bank Realization Certificate',
    'Proof of Service Delivery',
  ],

  'Logistics / Support Services': [
    'Service Contract',
    'Invoice',
    'Transport Agreement',
    'Insurance Document',
    'FIRC',
    'BRC',
  ],

  'Other': [
    'Product-Specific License (if applicable)',
    'Inspection Certificate',
    'Test Report',
    'Certificate of Origin',
    'Quality Compliance Certificate',
  ],
};