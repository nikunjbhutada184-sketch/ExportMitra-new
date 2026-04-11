// HS Code to Product Category Mapping
// Maps 2-digit HS code prefix to product-specific category and business category

export interface HSMapping {
  prefix: string;
  productCategory: string;   // Key into PRODUCT_SPECIFIC_DOCUMENTS
  businessCategory: string;  // Key into CATEGORY_DOCUMENTS
  sub: string;               // Sub-category description
}

export const HS_CATEGORY_MAP: HSMapping[] = [
  // Food Products (HS: 07-12)
  { prefix: '07', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Vegetables' },
  { prefix: '08', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Fruits' },
  { prefix: '09', productCategory: 'Spices', businessCategory: 'Food / Agriculture', sub: 'Spices' },
  { prefix: '10', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Grains / Cereals' },
  { prefix: '11', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Milling Products' },
  { prefix: '12', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Oil Seeds' },
  { prefix: '13', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Lac / Gums / Resins' },
  { prefix: '15', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Fats & Oils' },
  { prefix: '16', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Meat / Fish Preparations' },
  { prefix: '17', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Sugar & Confectionery' },
  { prefix: '18', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Cocoa & Preparations' },
  { prefix: '19', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Cereal Preparations' },
  { prefix: '20', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Vegetable / Fruit Preparations' },
  { prefix: '21', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Miscellaneous Food' },
  { prefix: '22', productCategory: 'Food', businessCategory: 'Food / Agriculture', sub: 'Beverages' },

  // Chemicals (HS: 28-38)
  { prefix: '28', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Inorganic Chemicals' },
  { prefix: '29', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Organic Chemicals' },
  { prefix: '31', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Fertilizers' },
  { prefix: '32', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Tanning / Dyeing' },
  { prefix: '33', productCategory: 'Chemicals', businessCategory: 'Cosmetics / Personal Care', sub: 'Essential Oils / Perfumery' },
  { prefix: '34', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Soap / Detergent' },
  { prefix: '35', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Albuminoidal Substances' },
  { prefix: '36', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Explosives / Pyrotechnics' },
  { prefix: '37', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Photographic Goods' },
  { prefix: '38', productCategory: 'Chemicals', businessCategory: 'Chemicals', sub: 'Industrial Chemicals' },

  // Pharmaceuticals (HS: 30)
  { prefix: '30', productCategory: 'Pharma', businessCategory: 'Pharma / Healthcare', sub: 'Medicines' },

  // Textiles (HS: 50-63)
  { prefix: '50', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Silk' },
  { prefix: '51', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Wool' },
  { prefix: '52', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Cotton' },
  { prefix: '53', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Vegetable Fibres' },
  { prefix: '54', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Synthetic Filaments' },
  { prefix: '55', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Synthetic Staple Fibres' },
  { prefix: '56', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Wadding / Felt' },
  { prefix: '57', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Carpets' },
  { prefix: '58', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Special Woven Fabrics' },
  { prefix: '59', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Impregnated Textiles' },
  { prefix: '60', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Knitted Fabrics' },

  // Apparel (HS: 61-62)
  { prefix: '61', productCategory: 'Apparel', businessCategory: 'Textiles / Garments', sub: 'Knitted Clothing' },
  { prefix: '62', productCategory: 'Apparel', businessCategory: 'Textiles / Garments', sub: 'Woven Clothing' },
  { prefix: '63', productCategory: 'Textile', businessCategory: 'Textiles / Garments', sub: 'Other Textile Articles' },

  // Gems & Jewellery (HS: 71)
  { prefix: '71', productCategory: 'GemsJewellery', businessCategory: 'Other', sub: 'Precious Stones / Jewellery' },

  // Metals & Engineering (HS: 72-83)
  { prefix: '72', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Iron & Steel' },
  { prefix: '73', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Iron/Steel Articles' },
  { prefix: '74', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Copper Articles' },
  { prefix: '75', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Nickel Articles' },
  { prefix: '76', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Aluminium Articles' },
  { prefix: '79', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Zinc Articles' },
  { prefix: '80', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Tin Articles' },
  { prefix: '81', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Other Base Metals' },
  { prefix: '82', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Tools / Cutlery' },
  { prefix: '83', productCategory: 'Chemicals', businessCategory: 'Metals / Engineering', sub: 'Miscellaneous Metal Articles' },

  // Machinery (HS: 84)
  { prefix: '84', productCategory: 'Electronics', businessCategory: 'Machinery / Industrial Goods', sub: 'Industrial Machinery' },

  // Electronics (HS: 85)
  { prefix: '85', productCategory: 'Electronics', businessCategory: 'Electronics / Electrical', sub: 'Electrical Equipment' },

  // Automobile (HS: 87)
  { prefix: '86', productCategory: 'Automobile', businessCategory: 'Automotive / Auto Parts', sub: 'Railway Equipment' },
  { prefix: '87', productCategory: 'Automobile', businessCategory: 'Automotive / Auto Parts', sub: 'Vehicles & Parts' },
  { prefix: '88', productCategory: 'Automobile', businessCategory: 'Automotive / Auto Parts', sub: 'Aircraft & Parts' },

  // Handicrafts / Lifestyle (HS: 44-46, 69, 94, 96-97)
  { prefix: '44', productCategory: 'Food', businessCategory: 'Handicrafts / Lifestyle', sub: 'Wood Articles' },
  { prefix: '46', productCategory: 'Food', businessCategory: 'Handicrafts / Lifestyle', sub: 'Basketware' },
  { prefix: '69', productCategory: 'Chemicals', businessCategory: 'Handicrafts / Lifestyle', sub: 'Ceramic Products' },
  { prefix: '94', productCategory: 'Chemicals', businessCategory: 'Handicrafts / Lifestyle', sub: 'Furniture' },
  { prefix: '96', productCategory: 'Chemicals', businessCategory: 'Handicrafts / Lifestyle', sub: 'Miscellaneous Manufactured' },
  { prefix: '97', productCategory: 'Chemicals', businessCategory: 'Handicrafts / Lifestyle', sub: 'Works of Art' },

  // Ayurvedic / Herbal (special — mapped from prefix 13 or based on product name)  
];