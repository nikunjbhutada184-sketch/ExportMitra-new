import { PrismaClient } from '@prisma/client';
import { BUSINESS_TYPE_DOCUMENTS } from '../src/data/export-documents/commonDocuments';
import { CATEGORY_DOCUMENTS } from '../src/data/export-documents/categoryDocuments';
import { COUNTRY_IMPORT_DOCUMENTS } from '../src/data/export-documents/countryDocuments';
import { PRODUCT_SPECIFIC_DOCUMENTS } from '../src/data/export-documents/productSpecificDocuments';
import { HS_CATEGORY_MAP } from '../src/data/export-documents/hsCategoryMap';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting migration of export documents to MongoDB...');

  // 1. Seed Business Type Documents
  for (const [businessType, docs] of Object.entries(BUSINESS_TYPE_DOCUMENTS)) {
    await prisma.documentRequirementRule.create({
      data: {
        ruleType: 'BUSINESS_TYPE',
        businessType: businessType,
        documents: docs.map(d => ({
          name: d.name,
          description: d.description || '',
          linkedDocType: d.linkedDocType || ''
        }))
      }
    });
  }
  console.log('✔ Business Type rules seeded');

  // 2. Seed Category Documents
  for (const [category, ruleSets] of Object.entries(CATEGORY_DOCUMENTS)) {
    // CATEGORY_DOCUMENTS maps categories to arrays of document names or detailed objects?
    // Let's assume it maps to string arrays
    const formattedDocs = ruleSets.map((rule: any) => {
        if (typeof rule === 'string') return { name: rule, description: '', linkedDocType: '' };
        return { name: rule.name, description: rule.description, linkedDocType: rule.linkedDocType || '' };
    });
    
    await prisma.documentRequirementRule.create({
      data: {
        ruleType: 'CATEGORY',
        category: category,
        documents: formattedDocs
      }
    });
  }
  console.log('✔ Category rules seeded');

  // 3. Seed Country Import Documents
  for (const rule of COUNTRY_IMPORT_DOCUMENTS) {
    await prisma.documentRequirementRule.create({
      data: {
        ruleType: 'COUNTRY_SPECIFIC',
        country: rule.country,
        category: rule.category,
        documents: rule.documents.map((doc: string) => ({
          name: doc,
          description: '',
          linkedDocType: ''
        }))
      }
    });
  }
  console.log('✔ Country rules seeded');

  // 4. Seed Product Specific Documents
  for (const [productKey, docs] of Object.entries(PRODUCT_SPECIFIC_DOCUMENTS)) {
    await prisma.documentRequirementRule.create({
      data: {
        ruleType: 'PRODUCT_SPECIFIC',
        productType: productKey,
        documents: docs.map((doc: any) => {
            if (typeof doc === 'string') return { name: doc, description: '', linkedDocType: '' };
            return { name: doc.name, description: doc.description, linkedDocType: doc.linkedDocType || '' };
        })
      }
    });
  }
  console.log('✔ Product Specific rules seeded');

  // 5. Seed HS Category Map
  for (const mapping of HS_CATEGORY_MAP) {
    await prisma.hSCategoryMap.upsert({
      where: { hsCode: mapping.prefix },
      update: {
        category: mapping.businessCategory,
        specific: mapping.sub || mapping.productCategory || null
      },
      create: {
        hsCode: mapping.prefix,
        category: mapping.businessCategory,
        specific: mapping.sub || mapping.productCategory || null
      }
    });
  }
  console.log('✔ HS Category Map seeded');

  console.log('Migration complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
