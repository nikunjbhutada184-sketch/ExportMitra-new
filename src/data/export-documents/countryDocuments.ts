export type CountryImportRule = {
  country: string;
  category: string;
  documents: string[];
};

export const COUNTRY_IMPORT_DOCUMENTS: CountryImportRule[] = [
  {
    country: "USA",
    category: "Food / Agriculture",
    documents: [
      "FDA Registration",
      "Prior Notice Filing (FDA)",
      "US Labeling Compliance",
      "Health Certificate",
      "Phytosanitary Certificate (for plant products)",
      "USDA Permit (if applicable)",
    ],
  },
  {
    country: "USA",
    category: "Pharma / Healthcare",
    documents: [
      "US FDA Drug Approval",
      "Drug Establishment Registration",
      "Certificate of Pharmaceutical Product (COPP)",
      "Labeling Compliance (US FDA)",
    ],
  },
  {
    country: "USA",
    category: "Chemicals",
    documents: [
      "TSCA Compliance (Toxic Substances Control Act)",
      "Safety Data Sheet (SDS)",
      "Hazardous Material Declaration",
      "EPA Registration (if applicable)",
    ],
  },
  {
    country: "USA",
    category: "Electronics / Electrical",
    documents: [
      "FCC Certification",
      "UL Certification (optional but preferred)",
      "Product Safety Test Report",
      "Labeling Compliance",
    ],
  },

  {
    country: "UAE",
    category: "Food / Agriculture",
    documents: [
      "Halal Certificate",
      "Health Certificate",
      "Phytosanitary Certificate",
      "Dubai Municipality Food Import Permit",
      "Labeling Compliance (Arabic)",
    ],
  },
  {
    country: "UAE",
    category: "Cosmetics / Personal Care",
    documents: [
      "Product Registration with Dubai Municipality",
      "Ingredient Declaration",
      "Free Sale Certificate",
      "Labeling Compliance",
    ],
  },
  {
    country: "UAE",
    category: "Pharma / Healthcare",
    documents: [
      "UAE Ministry of Health Approval",
      "Free Sale Certificate",
      "Product Registration",
    ],
  },

  {
    country: "EU",
    category: "Food / Agriculture",
    documents: [
      "Health Certificate",
      "Phytosanitary Certificate",
      "EU Labeling Compliance",
      "Traceability Documentation",
      "Organic Certification (if applicable)",
    ],
  },
  {
    country: "EU",
    category: "Chemicals",
    documents: [
      "REACH Registration",
      "CLP Compliance",
      "Safety Data Sheet (SDS)",
    ],
  },
  {
    country: "EU",
    category: "Electronics / Electrical",
    documents: [
      "CE Certification",
      "RoHS Compliance",
      "WEEE Registration",
      "EU Declaration of Conformity",
    ],
  },
  {
    country: "EU",
    category: "Cosmetics / Personal Care",
    documents: [
      "CPNP Registration",
      "Product Information File (PIF)",
      "Safety Assessment Report",
      "EU Labeling Compliance",
    ],
  },

  {
    country: "Saudi Arabia",
    category: "Food / Agriculture",
    documents: [
      "Halal Certificate",
      "SFDA Approval",
      "Health Certificate",
      "Labeling Compliance (Arabic)",
    ],
  },
  {
    country: "Saudi Arabia",
    category: "Electronics / Electrical",
    documents: [
      "SABER Certification",
      "Certificate of Conformity (CoC)",
      "Shipment Certificate",
    ],
  },

  {
    country: "Singapore",
    category: "Food / Agriculture",
    documents: [
      "Singapore Food Agency (SFA) Approval",
      "Health Certificate",
      "Labeling Compliance",
    ],
  },
  {
    country: "Singapore",
    category: "Pharma / Healthcare",
    documents: [
      "Health Sciences Authority (HSA) Approval",
      "Product Registration",
    ],
  },

  {
    country: "Australia",
    category: "Food / Agriculture",
    documents: [
      "Biosecurity Clearance (DAFF)",
      "Health Certificate",
      "Labeling Compliance",
      "Import Permit (if required)",
    ],
  },
  {
    country: "Australia",
    category: "Pharma / Healthcare",
    documents: [
      "TGA Approval (Therapeutic Goods Administration)",
      "Product Registration",
    ],
  },

  {
    country: "Canada",
    category: "Food / Agriculture",
    documents: [
      "CFIA Compliance (Canadian Food Inspection Agency)",
      "Health Certificate",
      "Labeling Compliance",
    ],
  },
  {
    country: "Canada",
    category: "Pharma / Healthcare",
    documents: [
      "Health Canada Approval",
      "Drug Establishment License",
    ],
  },
];

/**
 * Get country-specific import documents based on the destination country and business category.
 * If there is an exact or partial match for the category, it returns those documents.
 * Normalizes results by removing duplicates.
 */
export function getCountryImportDocuments(country: string, category: string): string[] {
  if (!country) return [];
  
  // Find all rules that match the country (case-insensitive, allows partial matching like "US" -> "USA")
  const countryRules = COUNTRY_IMPORT_DOCUMENTS.filter(
    (rule) => rule.country.toLowerCase() === country.toLowerCase() ||
              country.toLowerCase().includes(rule.country.toLowerCase()) ||
              rule.country.toLowerCase().includes(country.toLowerCase())
  );
  
  if (countryRules.length === 0) return [];

  if (!category) {
      // If no category specified, return all documents for this country (fallback/generous mode)
      const allDocs = countryRules.flatMap((rule) => rule.documents);
      return Array.from(new Set(allDocs));
  }

  // Try to find an exact or relaxed match for the given category
  const matchedRules = countryRules.filter((rule) => {
    // Exact match
    if (rule.category.toLowerCase() === category.toLowerCase()) return true;
    
    // Partial match (e.g. user category is 'food' and rule is 'Food / Agriculture')
    if (rule.category.toLowerCase().includes(category.toLowerCase()) || 
        category.toLowerCase().includes(rule.category.toLowerCase())) {
        return true;
    }
    
    return false;
  });

  // Flat map and deduplicate using Set
  const documents = matchedRules.flatMap((rule) => rule.documents);
  return Array.from(new Set(documents));
}

/**
 * Backward compatibility helper for older generic object-mapping usage.
 * Compiles unique documents per country from all categories.
 */
export const COUNTRY_DOCUMENTS: Record<string, string[]> = (() => {
  const map: Record<string, string[]> = {};
  COUNTRY_IMPORT_DOCUMENTS.forEach(rule => {
    if (!map[rule.country]) map[rule.country] = [];
    rule.documents.forEach(doc => {
      if (!map[rule.country].includes(doc)) {
        map[rule.country].push(doc);
      }
    });
  });
  return map;
})();
