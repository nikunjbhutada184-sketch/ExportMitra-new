// Product-Specific Compliance Documents (HS Code based)
// Maps product category (derived from HS code) to specific compliance documents

export const PRODUCT_SPECIFIC_DOCUMENTS: Record<string, string[]> = {
  Food: [
    'FSSAI License',
    'Phytosanitary Certificate',
    'APEDA Registration',
    'Health Certificate',
    'Pesticide Residue Report',
    'Cold Treatment Certificate (if applicable)',
    'Packaging & Label Compliance Certificate',
    'Organic Certification (if applicable)',
    'Halal Certificate (for specific countries)',
  ],

  Spices: [
    'Spice Board Registration',
    'FSSAI License',
    'Phytosanitary Certificate',
    'Quality Analysis Report',
    'Moisture Content Certificate',
    'Pesticide Residue Certificate',
    'Organic Certification (if applicable)',
  ],

  Pharma: [
    'Drug Manufacturing License',
    'CDSCO Approval',
    'WHO-GMP Certificate',
    'Certificate of Pharmaceutical Product (COPP)',
    'Certificate of Analysis (COA)',
    'Stability Data Report',
    'Batch Manufacturing Record',
    'Export NOC (if required)',
  ],

  Chemicals: [
    'MSDS (Material Safety Data Sheet)',
    'Chemical Analysis Report',
    'Hazardous Goods Declaration',
    'Toxicity Report',
    'REACH Compliance (for EU)',
    'Lab Test Certificate',
    'Transport Emergency Card (TREM Card)',
  ],

  Textile: [
    'Textile Committee Registration',
    'Quality Inspection Certificate',
    'GOTS Certification (Organic Textile)',
    'AZO Free Certificate',
    'Color Fastness Test Report',
    'Fabric Composition Certificate',
  ],

  Apparel: [
    'Inspection Certificate',
    'Garment Testing Report',
    'Label Compliance Certificate',
    'Fiber Composition Certificate',
    'Child Labor Compliance Declaration',
  ],

  Electronics: [
    'BIS Certification',
    'CE Certification (for EU)',
    'RoHS Compliance Certificate',
    'Test Report',
    'Product Safety Certificate',
    'EMC Test Report',
  ],

  Automobile: [
    'Automotive Industry Standard Certification',
    'Test Report',
    'Inspection Certificate',
    'Homologation Certificate',
    'Quality Compliance Certificate',
  ],

  GemsJewellery: [
    'Kimberley Process Certificate',
    'Hallmark Certification',
    'Valuation Certificate',
    'Export Declaration Form',
    'Customs Clearance Certificate',
  ],

  Ayurvedic: [
    'AYUSH License',
    'FSSAI (if consumable)',
    'Product Composition Certificate',
    'Safety Data Report',
    'Free Sale Certificate',
  ],
};
