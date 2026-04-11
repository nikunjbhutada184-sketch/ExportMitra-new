// Smart Compliance Document Generation Engine
// Generates checklist based on: Business Type + Product Category + HS Code + Target Country

import { BUSINESS_TYPE_DOCUMENTS, DocumentTemplate } from '@/data/export-documents/commonDocuments';
import { CATEGORY_DOCUMENTS } from '@/data/export-documents/categoryDocuments';
import { PRODUCT_SPECIFIC_DOCUMENTS } from '@/data/export-documents/productSpecificDocuments';
import { HS_CATEGORY_MAP } from '@/data/export-documents/hsCategoryMap';
import { getCountryImportDocuments } from '@/data/export-documents/countryDocuments';
import { CONDITIONAL_RULES } from '@/data/export-documents/conditionalRules';

// ======= Types =======

export interface ChecklistTemplate {
  title: string;
  description: string;
  category: string;            // 'registration' | 'compliance'
  checklistType: 'common' | 'product-specific';
  priority: string;            // kept for backward compat but not displayed
  linkedDocType: string;
}

export interface OnboardingData {
  businessType: string;        // manufacturer | trader | service
  productCategory: string;     // used for backward compat only
  industry: string;
  targetCountry: string;
  availableDocs: string[];
  availableProductDocs?: string[];
}

export interface SmartChecklistInput {
  businessType: string;         // manufacturer | trader | service
  businessCategory: string;     // 'Food / Agriculture', 'Textiles / Garments', etc.
  hsCode: string;               // e.g. '0901' or '30'
  productName: string;
  targetCountry: string;
  availableDocs?: string[];
}

// ======= Constants =======

export const BUSINESS_TYPES = [
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'trader', label: 'Trader / Trading House' },
  { value: 'service', label: 'Service Provider' },
];

export const INDUSTRY_TYPES = [
  { value: 'msme', label: 'MSME' },
  { value: 'startup', label: 'Startup' },
  { value: 'large', label: 'Large Enterprise' },
];

export const PRODUCT_CATEGORIES = [
  { value: 'food', label: 'Food & Processed Food' },
  { value: 'chemicals', label: 'Chemicals' },
  { value: 'pharma', label: 'Pharmaceuticals' },
  { value: 'electronics', label: 'Electronics & IT Hardware' },
  { value: 'agriculture', label: 'Agriculture & Horticulture' },
  { value: 'textiles', label: 'Textiles & Apparel' },
  { value: 'other', label: 'Other' },
];

export const AVAILABLE_DOC_OPTIONS = [
  { value: 'IEC', label: 'Import Export Code (IEC)' },
  { value: 'GST', label: 'GST Registration' },
  { value: 'PAN', label: 'PAN Card' },
  { value: 'Incorporation', label: 'Certificate of Incorporation' },
  { value: 'Bank Account', label: 'Current Bank Account' },
  { value: 'AD Code', label: 'AD Code Registration' },
  { value: 'LUT', label: 'Letter of Undertaking (LUT)' },
  { value: 'FIRC', label: 'FIRC' },
  { value: 'BRC', label: 'Bank Realization Certificate' },
];

// ======= HS Code Resolution =======

function resolveHSCode(hsCode: string) {
  const prefix2 = hsCode.trim().slice(0, 2);
  const matched = HS_CATEGORY_MAP.find((item) => item.prefix === prefix2);
  return {
    productCategory: matched?.productCategory ?? null,
    businessCategory: matched?.businessCategory ?? null,
    sub: matched?.sub ?? null,
  };
}

// ======= Smart Generation Engine =======

/**
 * Generate a smart, dataset-driven compliance checklist.
 * 
 * Section 1: Common Documents — based on business type
 * Section 2: Product/Category Specific — merged from HS product docs + category docs + country docs
 * 
 * All documents are deduplicated by name.
 */
export function generateSmartChecklist(input: SmartChecklistInput): Array<ChecklistTemplate & { docStatus: string }> {
  const items: Array<ChecklistTemplate & { docStatus: string }> = [];
  const seenNames = new Set<string>();
  const availableDocs = input.availableDocs || [];

  // --- Section 1: Common Documents from Business Type ---
  const businessKey = mapBusinessTypeKey(input.businessType);
  const commonDocs = BUSINESS_TYPE_DOCUMENTS[businessKey] || BUSINESS_TYPE_DOCUMENTS['manufacturer'];

  for (const doc of commonDocs) {
    if (seenNames.has(doc.name.toLowerCase())) continue;
    seenNames.add(doc.name.toLowerCase());

    const isAvailable = availableDocs.some(
      (d) => d.toLowerCase() === doc.linkedDocType.toLowerCase() || d.toLowerCase() === doc.name.toLowerCase()
    );

    items.push({
      title: doc.name,
      description: doc.description,
      category: 'registration',
      checklistType: 'common',
      priority: 'medium',
      linkedDocType: doc.linkedDocType,
      docStatus: isAvailable ? 'available' : 'missing',
    });
  }

  // --- Section 2: Product/Category Specific Documents ---

  // 2a. From HS Code → product-specific documents
  const hsResolved = resolveHSCode(input.hsCode);
  if (hsResolved.productCategory) {
    const productDocs = PRODUCT_SPECIFIC_DOCUMENTS[hsResolved.productCategory] || [];
    for (const docName of productDocs) {
      addSpecificDoc(docName, input, availableDocs, seenNames, items);
    }
  }

  // 2b. From Business Category → category documents
  const categoryDocs = CATEGORY_DOCUMENTS[input.businessCategory] || [];
  for (const docName of categoryDocs) {
    addSpecificDoc(docName, input, availableDocs, seenNames, items);
  }

  // 2c. From HS-resolved business category (if different from user's category)
  if (hsResolved.businessCategory && hsResolved.businessCategory !== input.businessCategory) {
    const hsBasedCategoryDocs = CATEGORY_DOCUMENTS[hsResolved.businessCategory] || [];
    for (const docName of hsBasedCategoryDocs) {
      addSpecificDoc(docName, input, availableDocs, seenNames, items);
    }
  }

  // 2d. Country-specific documents
  const primaryCountryDocs = getCountryImportDocuments(input.targetCountry, input.businessCategory);
  const hsCountryDocs = hsResolved.businessCategory && hsResolved.businessCategory !== input.businessCategory 
      ? getCountryImportDocuments(input.targetCountry, hsResolved.businessCategory) 
      : [];
      
  const countryDocs = Array.from(new Set([...primaryCountryDocs, ...hsCountryDocs]));
  
  for (const docName of countryDocs) {
    addSpecificDoc(docName, input, availableDocs, seenNames, items);
  }

  // 2e. Conditional rules (category + country combination)
  const conditionalDocs = CONDITIONAL_RULES
    .filter((rule) => {
      const matchCategory = hsResolved.productCategory === rule.category ||
        input.businessCategory.toLowerCase().includes(rule.category.toLowerCase());
      const matchCountry = input.targetCountry.toLowerCase().includes(rule.country.toLowerCase());
      return matchCategory && matchCountry;
    })
    .flatMap((rule) => rule.documents);

  for (const docName of conditionalDocs) {
    addSpecificDoc(docName, input, availableDocs, seenNames, items);
  }

  return items;
}

function addSpecificDoc(
  docName: string,
  input: SmartChecklistInput,
  availableDocs: string[],
  seenNames: Set<string>,
  items: Array<ChecklistTemplate & { docStatus: string }>
) {
  if (seenNames.has(docName.toLowerCase())) return;
  seenNames.add(docName.toLowerCase());

  const isAvailable = availableDocs.some(
    (d) => d.toLowerCase() === docName.toLowerCase()
  );

  items.push({
    title: docName,
    description: `Required for exporting ${input.productName || 'this product'}${input.targetCountry ? ` to ${input.targetCountry}` : ''}.`,
    category: 'compliance',
    checklistType: 'product-specific',
    priority: 'medium',
    linkedDocType: docName,
    docStatus: isAvailable ? 'available' : 'missing',
  });
}

// ======= Business Type Key Mapper =======

function mapBusinessTypeKey(businessType: string): string {
  const lower = businessType.toLowerCase();
  if (lower.includes('manufacturer')) return 'manufacturer';
  if (lower.includes('service')) return 'service';
  if (lower.includes('trader') || lower.includes('distributor')) return 'trader';
  return 'manufacturer';
}

// ======= Legacy Functions (backward compat) =======

/**
 * Legacy generateChecklist — wraps the new smart engine.
 * Used by onboarding API.
 */
export function generateChecklist(data: OnboardingData): Array<ChecklistTemplate & { docStatus: string }> {
  // Map old format to new smart format
  const businessCategoryMap: Record<string, string> = {
    'food': 'Food / Agriculture',
    'chemicals': 'Chemicals',
    'pharma': 'Pharma / Healthcare',
    'electronics': 'Electronics / Electrical',
    'agriculture': 'Food / Agriculture',
    'textiles': 'Textiles / Garments',
    'other': 'Other',
  };

  return generateSmartChecklist({
    businessType: data.businessType,
    businessCategory: businessCategoryMap[data.productCategory.toLowerCase()] || 'Other',
    hsCode: '',
    productName: '',
    targetCountry: data.targetCountry,
    availableDocs: [...data.availableDocs, ...(data.availableProductDocs || [])],
  });
}

/**
 * Legacy generateDynamicChecklist — wraps the new smart engine.
 * Used by profile API on save.
 */
export function generateDynamicChecklist(
  hsCode: string,
  productName: string,
  country: string,
  availableDocs: string[] = [],
  businessType: string = 'manufacturer',
  businessCategory: string = 'Other',
): Array<ChecklistTemplate & { docStatus: string }> {
  return generateSmartChecklist({
    businessType,
    businessCategory,
    hsCode,
    productName,
    targetCountry: country,
    availableDocs,
  });
}
