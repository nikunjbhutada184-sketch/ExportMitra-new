import { BUSINESS_TYPE_DOCUMENTS } from "@/data/export-documents/commonDocuments";
import { HS_CATEGORY_MAP } from "@/data/export-documents/hsCategoryMap";
import { CATEGORY_DOCUMENTS } from "@/data/export-documents/categoryDocuments";
import { PRODUCT_SPECIFIC_DOCUMENTS } from "@/data/export-documents/productSpecificDocuments";
import { getCountryImportDocuments } from "@/data/export-documents/countryDocuments";
import { CONDITIONAL_RULES } from "@/data/export-documents/conditionalRules";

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
export function getExportDocuments(
  hsCode: string,
  productName: string,
  country: string,
  businessType: string = 'manufacturer',
  businessCategory: string = 'Other',
): Result {
  const normalizedHsCode = hsCode.trim();
  const prefix2 = normalizedHsCode.slice(0, 2);

  // Resolve HS code
  const matchedCategory = HS_CATEGORY_MAP.find(
    (item) => item.prefix === prefix2
  );

  const productCategory = matchedCategory?.productCategory ?? null;
  const resolvedBusinessCategory = matchedCategory?.businessCategory ?? businessCategory;
  const subCategory = matchedCategory?.sub ?? null;

  // Business type → common documents
  const businessKey = mapBusinessTypeKey(businessType);
  const commonTemplates = BUSINESS_TYPE_DOCUMENTS[businessKey] || BUSINESS_TYPE_DOCUMENTS['manufacturer'];
  const common = commonTemplates.map((d) => d.name);

  // HS code → product-specific documents
  const hsProductDocs = productCategory ? (PRODUCT_SPECIFIC_DOCUMENTS[productCategory] ?? []) : [];

  // Business category → category documents
  const categoryDocs = CATEGORY_DOCUMENTS[resolvedBusinessCategory] ?? [];

  // Merge product-specific + category (deduplicated)
  const productSpecific = Array.from(new Set([...hsProductDocs, ...categoryDocs]));

  // Country-specific documents
  const countrySpecific = getCountryImportDocuments(country, resolvedBusinessCategory);

  // Conditional rules
  const conditional = CONDITIONAL_RULES
    .filter((rule) => {
      const matchCat = productCategory === rule.category ||
        resolvedBusinessCategory.toLowerCase().includes(rule.category.toLowerCase());
      const matchCountry = country.toLowerCase().includes(rule.country.toLowerCase());
      return matchCat && matchCountry;
    })
    .flatMap((rule) => rule.documents);

  // All documents (deduplicated)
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
