// Business-Type-Based Common Compliance Documents
// Single source of truth for common documents per exporter type

export interface DocumentTemplate {
  name: string;
  description: string;
  linkedDocType: string;
}

/**
 * Top 10 Compliance Documents by Business Type
 */
export const BUSINESS_TYPE_DOCUMENTS: Record<string, DocumentTemplate[]> = {
  manufacturer: [
    {
      name: 'IEC (Import Export Code)',
      description: 'From Directorate General of Foreign Trade. Mandatory for any export activity.',
      linkedDocType: 'IEC',
    },
    {
      name: 'GST Registration Certificate',
      description: 'Required for tax compliance and exports. Needed for LUT and zero-rated supply.',
      linkedDocType: 'GST',
    },
    {
      name: 'PAN Card (Business/Individual)',
      description: 'For all financial and legal tracking.',
      linkedDocType: 'PAN',
    },
    {
      name: 'Certificate of Incorporation / Business Registration',
      description: 'Proves legal entity status of the business.',
      linkedDocType: 'Incorporation',
    },
    {
      name: 'Factory License',
      description: 'Proves authorized manufacturing activity under Factories Act.',
      linkedDocType: 'Factory License',
    },
    {
      name: 'Pollution Control Certificate (PCB Clearance)',
      description: 'Environmental compliance from State Pollution Control Board (if applicable).',
      linkedDocType: 'PCB Clearance',
    },
    {
      name: 'Product-Specific License',
      description: 'E.g., FSSAI (food), Drug License, etc. based on your product type.',
      linkedDocType: 'Product License',
    },
    {
      name: 'Quality Certification (ISO/BIS)',
      description: 'Depending on product and target market requirements.',
      linkedDocType: 'Quality Certification',
    },
    {
      name: 'Certificate of Origin',
      description: 'Often required by importing country. Issued by bodies like FIEO.',
      linkedDocType: 'Certificate of Origin',
    },
    {
      name: 'AD Code Registration (with Customs)',
      description: 'Linked to your bank for export transactions. Required at every port.',
      linkedDocType: 'AD Code',
    },
  ],

  service: [
    {
      name: 'IEC (Import Export Code)',
      description: 'From Directorate General of Foreign Trade. Still required for exporting services.',
      linkedDocType: 'IEC',
    },
    {
      name: 'PAN Card',
      description: 'For taxation and legal identity.',
      linkedDocType: 'PAN',
    },
    {
      name: 'GST Registration Certificate',
      description: 'Even though exports are zero-rated, GST compliance is required.',
      linkedDocType: 'GST',
    },
    {
      name: 'Certificate of Incorporation / Business Registration',
      description: 'Company/LLP/sole proprietorship proof.',
      linkedDocType: 'Incorporation',
    },
    {
      name: 'Current Bank Account',
      description: 'For receiving foreign payments via wire transfer.',
      linkedDocType: 'Bank Account',
    },
    {
      name: 'FIRC (Foreign Inward Remittance Certificate)',
      description: 'Proof that payment is received from abroad.',
      linkedDocType: 'FIRC',
    },
    {
      name: 'LUT (Letter of Undertaking)',
      description: 'Allows export of services without paying GST upfront.',
      linkedDocType: 'LUT',
    },
    {
      name: 'Service Agreement / Contract with Client',
      description: 'Defines scope, payment terms, and deliverables.',
      linkedDocType: 'Service Agreement',
    },
    {
      name: 'Export Invoice',
      description: 'Raised for international clients as per GST/export norms.',
      linkedDocType: 'Export Invoice',
    },
    {
      name: 'Bank Realization Certificate (BRC / e-BRC)',
      description: 'Proof of export earnings for compliance and DGFT benefits.',
      linkedDocType: 'BRC',
    },
  ],

  trader: [
    {
      name: 'IEC (Import Export Code)',
      description: 'From Directorate General of Foreign Trade. Mandatory for trading exports.',
      linkedDocType: 'IEC',
    },
    {
      name: 'PAN Card',
      description: 'For taxation and legal identity.',
      linkedDocType: 'PAN',
    },
    {
      name: 'GST Registration Certificate',
      description: 'Required for export (zero-rated supply).',
      linkedDocType: 'GST',
    },
    {
      name: 'Business Registration (Proprietorship / LLP / Pvt Ltd)',
      description: 'Legal entity proof for trading business.',
      linkedDocType: 'Business Registration',
    },
    {
      name: 'Current Bank Account',
      description: 'For international payments and forex transactions.',
      linkedDocType: 'Bank Account',
    },
    {
      name: 'AD Code Registration',
      description: 'Required for customs clearance and linking bank.',
      linkedDocType: 'AD Code',
    },
    {
      name: 'Purchase Invoice (from Supplier)',
      description: 'Proof of procurement of goods from domestic supplier.',
      linkedDocType: 'Purchase Invoice',
    },
    {
      name: 'Commercial Invoice (to Buyer)',
      description: 'Export billing document sent to the international buyer.',
      linkedDocType: 'Commercial Invoice',
    },
    {
      name: 'Shipping Bill',
      description: 'Filed with customs for export clearance.',
      linkedDocType: 'Shipping Bill',
    },
    {
      name: 'Bill of Lading / Airway Bill',
      description: 'Transport proof of goods shipped internationally.',
      linkedDocType: 'Bill of Lading',
    },
  ],
};

// Legacy flat export for backward compatibility (union of all unique doc types)
export const COMMON_DOCUMENTS: string[] = Array.from(
  new Set(
    Object.values(BUSINESS_TYPE_DOCUMENTS)
      .flat()
      .map((d) => d.name)
  )
);