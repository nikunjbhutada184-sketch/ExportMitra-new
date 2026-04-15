import { prisma } from '@/lib/prisma';

export interface ChecklistTemplate {
  title: string;
  description: string;
  category: string;
  checklistType: 'common' | 'product-specific';
  priority: string;
  linkedDocType: string;
}

export interface OnboardingData {
  businessType: string;
  productCategory: string;
  industry: string;
  targetCountry: string;
  availableDocs: string[];
  availableProductDocs?: string[];
}

export interface SmartChecklistInput {
  businessType: string;
  businessCategory: string;
  hsCode: string;
  productName: string;
  targetCountry: string;
  availableDocs?: string[];
}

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

async function resolveHSCode(hsCode: string) {
  const prefix2 = hsCode.trim().slice(0, 2);
  const matched = await prisma.hSCategoryMap.findUnique({
    where: { hsCode: prefix2 }
  });
  return {
    productCategory: matched?.specific ?? null,
    businessCategory: matched?.category ?? null,
    sub: matched?.specific ?? null,
  };
}

export async function generateSmartChecklist(input: SmartChecklistInput): Promise<Array<ChecklistTemplate & { docStatus: string }>> {
  const items: Array<ChecklistTemplate & { docStatus: string }> = [];
  const seenNames = new Set<string>();
  const availableDocs = input.availableDocs || [];

  const businessKey = mapBusinessTypeKey(input.businessType);

  const [commonRules, hsResolved] = await Promise.all([
    prisma.documentRequirementRule.findFirst({
        where: { ruleType: 'BUSINESS_TYPE', businessType: businessKey }
    }),
    resolveHSCode(input.hsCode)
  ]);

  const fallbackRules = !commonRules ? await prisma.documentRequirementRule.findFirst({
      where: { ruleType: 'BUSINESS_TYPE', businessType: 'manufacturer' }
  }) : null;

  const activeCommonRules = commonRules || fallbackRules;

  if (activeCommonRules) {
    for (const doc of activeCommonRules.documents) {
        if (seenNames.has(doc.name.toLowerCase())) continue;
        seenNames.add(doc.name.toLowerCase());
        
        const isAvailable = availableDocs.some(
            (d) => d.toLowerCase() === (doc.linkedDocType || '').toLowerCase() || d.toLowerCase() === doc.name.toLowerCase()
        );

        items.push({
            title: doc.name,
            description: doc.description || '',
            category: 'registration',
            checklistType: 'common',
            priority: 'medium',
            linkedDocType: doc.linkedDocType || '',
            docStatus: isAvailable ? 'available' : 'missing',
        });
    }
  }

  const [productRules, categoryRules, hsCategoryRules, allCountryRules] = await Promise.all([
    hsResolved.productCategory ? prisma.documentRequirementRule.findFirst({
        where: { ruleType: 'PRODUCT_SPECIFIC', productType: hsResolved.productCategory }
    }) : Promise.resolve(null),
    prisma.documentRequirementRule.findFirst({
        where: { ruleType: 'CATEGORY', category: input.businessCategory }
    }),
    (hsResolved.businessCategory && hsResolved.businessCategory !== input.businessCategory) ? prisma.documentRequirementRule.findFirst({
        where: { ruleType: 'CATEGORY', category: hsResolved.businessCategory }
    }) : Promise.resolve(null),
    prisma.documentRequirementRule.findMany({
        where: { ruleType: 'COUNTRY_SPECIFIC' }
    })
  ]);

  if (productRules) {
      for (const doc of productRules.documents) addSpecificDoc(doc.name, input, availableDocs, seenNames, items);
  }
  if (categoryRules) {
      for (const doc of categoryRules.documents) addSpecificDoc(doc.name, input, availableDocs, seenNames, items);
  }
  if (hsCategoryRules) {
      for (const doc of hsCategoryRules.documents) addSpecificDoc(doc.name, input, availableDocs, seenNames, items);
  }

  const countryMatches = allCountryRules.filter(rule => 
    rule.country?.toLowerCase().includes(input.targetCountry.toLowerCase()) || 
    input.targetCountry.toLowerCase().includes(rule.country?.toLowerCase() || '')
  );

  const matchedPrimary = countryMatches.filter(r => !r.category || r.category.toLowerCase().includes(input.businessCategory.toLowerCase()));
  const matchedHS = hsResolved.businessCategory && hsResolved.businessCategory !== input.businessCategory ? 
     countryMatches.filter(r => r.category && r.category.toLowerCase().includes(hsResolved.businessCategory!.toLowerCase())) : [];

  for (const rule of [...matchedPrimary, ...matchedHS]) {
      for (const doc of rule.documents) addSpecificDoc(doc.name, input, availableDocs, seenNames, items);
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

function mapBusinessTypeKey(businessType: string): string {
  const lower = businessType.toLowerCase();
  if (lower.includes('manufacturer')) return 'manufacturer';
  if (lower.includes('service')) return 'service';
  if (lower.includes('trader') || lower.includes('distributor')) return 'trader';
  return 'manufacturer';
}

export async function generateChecklist(data: OnboardingData): Promise<Array<ChecklistTemplate & { docStatus: string }>> {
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

export async function generateDynamicChecklist(
  hsCode: string,
  productName: string,
  country: string,
  availableDocs: string[] = [],
  businessType: string = 'manufacturer',
  businessCategory: string = 'Other',
): Promise<Array<ChecklistTemplate & { docStatus: string }>> {
  return generateSmartChecklist({
    businessType,
    businessCategory,
    hsCode,
    productName,
    targetCountry: country,
    availableDocs,
  });
}
