const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding ExportMitra database...');

  // Clean existing data
  await prisma.rawDocItem.deleteMany();
  await prisma.documentRequest.deleteMany();
  await prisma.onboardingAnswer.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.cARequest.deleteMany();
  await prisma.checklistItem.deleteMany();
  await prisma.document.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create users
  const businessUser = await prisma.user.create({
    data: {
      name: 'Rajesh Kumar',
      email: 'user@exportmitra.com',
      password: hashedPassword,
      role: 'business',
      company: 'Kumar Exports Pvt Ltd',
      phone: '9876543210',
      onboardingComplete: true,
      stage: 3,
      businessType: 'manufacturer',
      productCategory: 'food',
      industry: 'msme',
      targetCountry: 'UAE',
    },
  });

  const caUser = await prisma.user.create({
    data: {
      name: 'CA Priya Sharma',
      email: 'ca@exportmitra.com',
      password: hashedPassword,
      role: 'ca',
      company: 'Sharma & Associates',
      phone: '9876512345',
      onboardingComplete: true,
      stage: 1,
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@exportmitra.com',
      password: hashedPassword,
      role: 'admin',
      company: 'ExportMitra',
      phone: '9876500000',
      onboardingComplete: true,
      stage: 1,
    },
  });
  console.log('✅ Users created');

  // Onboarding answers
  const answers = [
    { question: 'Business Type', answer: 'manufacturer' },
    { question: 'Product Category', answer: 'food' },
    { question: 'Industry', answer: 'msme' },
    { question: 'Target Country', answer: 'UAE' },
    { question: 'Available Common Documents', answer: 'GST, PAN, Current Account' },
    { question: 'Available Product Documents', answer: '' },
  ];
  for (const a of answers) {
    await prisma.onboardingAnswer.create({ data: { userId: businessUser.id, ...a } });
  }

  // ===== COMMON CHECKLIST ITEMS =====
  const commonItems = [
    { title: 'GST Registration', linkedDocType: 'GST', docStatus: 'available', completed: true, priority: 'critical', description: 'Goods & Services Tax registration. Needed for filing LUT and zero-rated supply.' },
    { title: 'PAN Card', linkedDocType: 'PAN', docStatus: 'available', completed: true, priority: 'critical', description: 'Permanent Account Number card for tax identification.' },
    { title: 'Import Export Code (IEC)', linkedDocType: 'IEC', docStatus: 'raw-docs-pending', completed: false, priority: 'critical', description: 'Mandatory 10-digit code issued by DGFT. Required for all import/export transactions.' },
    { title: 'ICEGATE Registration', linkedDocType: 'ICEGATE', docStatus: 'missing', completed: false, priority: 'high', description: 'Register on Indian Customs Electronic Gateway for e-filing shipping bills.' },
    { title: 'AD Code (Authorized Dealer Code)', linkedDocType: 'AD Code', docStatus: 'missing', completed: false, priority: 'high', description: 'Unique code assigned by bank, registered with customs for shipments.' },
    { title: 'Export Promotion Council Registration', linkedDocType: 'EPC Registration', docStatus: 'requested', completed: false, priority: 'high', description: 'Register with relevant EPC for export benefits and RCMC.' },
    { title: 'MSME / Udyam Registration', linkedDocType: 'MSME/Udyam', docStatus: 'missing', completed: false, priority: 'medium', description: 'Register under Udyam portal for MSME benefits.' },
    { title: 'Digital Signature Certificate (DSC)', linkedDocType: 'DSC', docStatus: 'missing', completed: false, priority: 'high', description: 'Class 3 DSC for signing electronic documents and DGFT filings.' },
  ];

  const checklistIds = {};
  for (const item of commonItems) {
    const created = await prisma.checklistItem.create({
      data: { ...item, userId: businessUser.id, category: 'registration', checklistType: 'common' },
    });
    checklistIds[item.linkedDocType] = created.id;
  }

  // ===== BUSINESS-SPECIFIC (food) =====
  const specificItems = [
    { title: 'FSSAI License', linkedDocType: 'FSSAI', docStatus: 'missing', completed: false, priority: 'critical', description: 'Food Safety and Standards Authority of India license. Mandatory for food exporters.' },
    { title: 'APEDA Registration', linkedDocType: 'APEDA', docStatus: 'missing', completed: false, priority: 'critical', description: 'APEDA registration required for agricultural and food product exports.' },
    { title: 'Health Certificate', linkedDocType: 'Health Certificate', docStatus: 'missing', completed: false, priority: 'high', description: 'Health/hygiene certificate certifying food product meets importing country standards.' },
  ];
  for (const item of specificItems) {
    const created = await prisma.checklistItem.create({
      data: { ...item, userId: businessUser.id, category: 'compliance', checklistType: 'business-specific' },
    });
    checklistIds[item.linkedDocType] = created.id;
  }
  console.log('✅ Checklist items created');

  // ===== DOCUMENTS (already available ones) =====
  await prisma.document.create({
    data: { userId: businessUser.id, name: 'GST Registration Certificate', type: 'GST', status: 'verified', remarks: 'GSTIN active' },
  });
  await prisma.document.create({
    data: { userId: businessUser.id, name: 'PAN Card', type: 'PAN', status: 'verified', remarks: 'Verified' },
  });
  console.log('✅ Existing documents created');

  // ===== DOCUMENT REQUEST: IEC (raw-docs-pending stage) =====
  const iecRequest = await prisma.documentRequest.create({
    data: {
      userId: businessUser.id,
      caId: caUser.id,
      documentType: 'IEC',
      documentName: 'Import Export Code (IEC)',
      status: 'raw-docs-pending',
      checklistItemId: checklistIds['IEC'],
    },
  });

  const iecRawDocs = ['Aadhaar Card', 'PAN Card', 'Address Proof', 'Bank Account Details', 'Passport Size Photo'];
  for (const docName of iecRawDocs) {
    await prisma.rawDocItem.create({
      data: { documentRequestId: iecRequest.id, name: docName, status: 'pending' },
    });
  }
  console.log('✅ IEC request with raw docs created (raw-docs-pending)');

  // ===== DOCUMENT REQUEST: EPC Registration (requested stage) =====
  await prisma.documentRequest.create({
    data: {
      userId: businessUser.id,
      caId: caUser.id,
      documentType: 'EPC Registration',
      documentName: 'Export Promotion Council Registration',
      status: 'requested',
      checklistItemId: checklistIds['EPC Registration'],
    },
  });
  console.log('✅ EPC request created (requested stage)');

  // ===== NOTIFICATIONS =====
  const notifications = [
    { userId: businessUser.id, title: 'Business assessment complete!', message: 'Your export compliance checklist has been generated for your food business.', type: 'success', read: true, link: '/compliance' },
    { userId: businessUser.id, title: 'CA requested raw documents for IEC', message: 'CA Priya Sharma has listed 5 documents required for your IEC certificate. Please upload them.', type: 'action', read: false, link: '/documents' },
    { userId: businessUser.id, title: 'Document requested from CA', message: 'EPC Registration has been requested from your CA.', type: 'action', read: false, link: '/compliance' },
    { userId: caUser.id, title: 'Rajesh Kumar requested Import Export Code (IEC)', message: 'Client Rajesh Kumar has requested IEC document. Please review and provide raw document requirements.', type: 'action', read: true, link: '/ca-portal' },
    { userId: caUser.id, title: 'Rajesh Kumar requested Export Promotion Council Registration', message: 'Client Rajesh Kumar has requested EPC Registration. Please review.', type: 'action', read: false, link: '/ca-portal' },
  ];
  for (const n of notifications) {
    await prisma.notification.create({ data: n });
  }
  console.log('✅ Notifications created');

  // ===== ADMIN UPDATES =====
  await prisma.update.deleteMany();
  const demoUpdates = [
    {
      title: 'DGFT Notification No. 52/2026 — New Export Guidelines',
      description: 'The Directorate General of Foreign Trade has issued revised guidelines for export of electronics and IT hardware. All exporters dealing in these categories must comply by April 1, 2026.',
      impact: 'Electronics and IT hardware exporters must update their IEC documentation and re-register on ICEGATE.',
      suggestedAction: 'Review your IEC certificate and ICEGATE registration before April 1, 2026.',
      category: 'law', priority: 'high', industry: 'electronics', country: '',
      createdById: adminUser.id,
    },
    {
      title: 'GST Rate Update for Export Services',
      description: 'CBIC has clarified GST treatment for zero-rated export services under LUT. New circular provides detailed guidelines for service exporters.',
      impact: 'Service exporters need to review their LUT applications to ensure compliance with updated rules.',
      suggestedAction: 'File updated LUT for FY 2026-27 before March 31, 2026.',
      category: 'compliance', priority: 'medium', industry: '', country: '',
      createdById: adminUser.id,
    },
    {
      title: 'EU CBAM Implementation Phase 2 Begins',
      description: 'European Union Carbon Border Adjustment Mechanism Phase 2 requires Indian exporters of steel, aluminum, and cement to submit embedded emission reports.',
      impact: 'Exporters shipping steel, aluminum, or cement to EU must now report carbon emissions per shipment.',
      suggestedAction: 'Set up emission reporting system and get carbon footprint assessment for your products.',
      category: 'law', priority: 'high', industry: '', country: 'Germany',
      createdById: adminUser.id,
    },
    {
      title: 'FSSAI Updates Packaging Standards for Food Exports',
      description: 'New FSSAI packaging and labeling standards are now mandatory for all food product exports. This includes nutritional information and allergen declarations.',
      impact: 'Food exporters must update their product packaging to include new FSSAI-mandated labels and allergen info.',
      suggestedAction: 'Review your packaging labels and consult with your FSSAI consultant for compliance.',
      category: 'compliance', priority: 'high', industry: 'food', country: '',
      createdById: adminUser.id,
    },
    {
      title: 'India-UAE CEPA Benefits — Tariff Reduction on Spices',
      description: 'Under the India-UAE Comprehensive Economic Partnership Agreement, tariff on Indian spice exports to UAE has been reduced by 50%. This provides major cost advantage.',
      impact: 'Spice exporters can save up to 5% on duties for UAE shipments under CEPA.',
      suggestedAction: 'Apply for Certificate of Origin (CoO) to avail preferential tariffs under CEPA.',
      category: 'market', priority: 'medium', industry: 'food', country: 'UAE',
      createdById: adminUser.id,
    },
    {
      title: 'ECGC Premium Rates Reduced for MSMEs',
      description: 'Export Credit Guarantee Corporation has announced reduced premium rates for MSME exporters availing credit insurance. Up to 20% reduction in select categories.',
      impact: 'MSME exporters can now get cheaper trade credit insurance, reducing overall export costs.',
      suggestedAction: 'Contact your bank or ECGC branch to switch to the new premium rates.',
      category: 'general', priority: 'low', industry: 'msme', country: '',
      createdById: adminUser.id,
    },
  ];
  for (const u of demoUpdates) {
    await prisma.update.create({ data: u });
  }
  console.log('✅ Admin updates created');

  console.log('\n🎉 Database seeded successfully!');
  console.log('\nDemo Accounts:');
  console.log('  Business: user@exportmitra.com / password123');
  console.log('  CA:       ca@exportmitra.com / password123');
  console.log('  Admin:    admin@exportmitra.com / password123');
  console.log('\nDemo State:');
  console.log('  Business user (Rajesh Kumar): Food manufacturer → UAE');
  console.log('  - 2 docs available (GST, PAN)');
  console.log('  - IEC at raw-docs-pending (5 raw docs to upload)');
  console.log('  - EPC at requested (CA has not set raw doc requirements yet)');
  console.log('  - 6 docs still missing');
  console.log('  - 6 admin updates published');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });

