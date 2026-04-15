import { prisma } from "@/lib/prisma";

type Result = {
  hsCode: string;
  productName: string;
  country: string;
  businessType: string;
  businessCategory: string;
  productCategory: string | null;
  subCategory: string | null;
  documents: {
    common: string[];
    productSpecific: string[];
    countrySpecific: string[];
    conditional: string[];
    all: string[];
  };
};

/**
 * Get export documents based on HS code, product name, country, and business type.
 * Returns structured result with common (from business type) and specific documents.
 */
export async function getExportDocuments(
  hsCode: string,
  productName: string,
  country: string,
  businessType: string = 'manufacturer',
  businessCategory: string = 'Other',
): Promise<Result> {
  const normalizedHsCode = hsCode.trim();
  const prefix2 = normalizedHsCode.slice(0, 2);

  // Resolve HS code from DB
  const matchedCategory = await prisma.hSCategoryMap.findUnique({
    where: { hsCode: prefix2 }
  });

  // DB logic specific naming convention back to code expectations
  // Earlier in static file: HSMapping { productCategory, businessCategory, sub }
  // DB Model: HSCategoryMap { category, specific } 
  // Wait! In seed script we mapped:
  // category -> mapping.businessCategory
  // specific -> mapping.sub || mapping.productCategory
  
  const productCategory = matchedCategory?.specific ?? null;
  const resolvedBusinessCategory = matchedCategory?.category ?? businessCategory;
  const subCategory = matchedCategory?.specific ?? null;

  const businessKey = mapBusinessTypeKey(businessType);

  // Fetch all relevant rules from DB
  const [commonRules, productRules, categoryRules, countryRules, allCountryRules] = await Promise.all([
    // Business Type -> common
    prisma.documentRequirementRule.findFirst({
      where: { ruleType: 'BUSINESS_TYPE', businessType: businessKey }
    }),
    // Product Specific
    productCategory ? prisma.documentRequirementRule.findFirst({
      where: { ruleType: 'PRODUCT_SPECIFIC', productType: productCategory }
    }) : Promise.resolve(null),
    // Category Specific
    prisma.documentRequirementRule.findFirst({
      where: { ruleType: 'CATEGORY', category: resolvedBusinessCategory }
    }),
    // Country + Category Specific (exact match first)
    prisma.documentRequirementRule.findMany({
      where: { ruleType: 'COUNTRY_SPECIFIC' }
    }),
    // Country + generic match
    prisma.documentRequirementRule.findMany({
        where: { ruleType: 'COUNTRY_SPECIFIC' }
    })
  ]);

  // common docs
  const common = commonRules ? commonRules.documents.map(d => d.name) : [];

  // product specific
  const hsProductDocs = productRules ? productRules.documents.map(d => d.name) : [];

  // category
  const categoryDocs = categoryRules ? categoryRules.documents.map(d => d.name) : [];

  const productSpecific = Array.from(new Set([...hsProductDocs, ...categoryDocs]));

  // Country logic
  const countryMatches = countryRules.filter(rule => 
      rule.country?.toLowerCase().includes(country.toLowerCase()) || 
      country.toLowerCase().includes(rule.country?.toLowerCase() || '')
  );

  const matchedCountryRules = countryMatches.filter(rule => 
      !rule.category || // fallback generic
      rule.category.toLowerCase() === resolvedBusinessCategory.toLowerCase() ||
      rule.category.toLowerCase().includes(resolvedBusinessCategory.toLowerCase()) ||
      resolvedBusinessCategory.toLowerCase().includes(rule.category.toLowerCase())
  );
  
  const countrySpecific = Array.from(new Set(matchedCountryRules.flatMap(r => r.documents.map(d => d.name))));

  // Conditional logic (we didn't seed conditional logic explicit models because they are hardcoded loops over country/category)
  // Re-creating the generic fallback logic
  const conditional = Array.from(new Set(countryMatches.filter(rule => 
      (productCategory && rule.category === productCategory) ||
      resolvedBusinessCategory.toLowerCase().includes(rule.category?.toLowerCase() || '')
  ).flatMap(r => r.documents.map(d => d.name))));

  const all = Array.from(
    new Set([...common, ...productSpecific, ...countrySpecific, ...conditional])
  );

  return {
    hsCode: normalizedHsCode,
    productName,
    country,
    businessType: businessKey,
    businessCategory: resolvedBusinessCategory,
    productCategory,
    subCategory,
    documents: {
      common,
      productSpecific,
      countrySpecific,
      conditional,
      all,
    },
  };
}

function mapBusinessTypeKey(businessType: string): string {
  const lower = businessType.toLowerCase();
  if (lower.includes('manufacturer')) return 'manufacturer';
  if (lower.includes('service')) return 'service';
  if (lower.includes('trader') || lower.includes('distributor')) return 'trader';
  return 'manufacturer';
}
