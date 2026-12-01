import { Product } from '../types';

export type ProductTypeCategoryId =
  | 'all'
  | 'shivling-jaladhari'
  | 'akhand-shivling'
  | 'brass-puja-sets'
  | 'nandi-murti';

export type ProductSizeBucketId =
  | 'all'
  | 'compact-home'
  | 'family-altar'
  | 'temple-ashram';

export interface ProductCategoryDefinition {
  id: Exclude<ProductTypeCategoryId, 'all'>;
  name: string;
  nameHindi: string;
  description: string;
  sampleImage: string;
}

export interface ProductSizeDefinition {
  id: Exclude<ProductSizeBucketId, 'all'>;
  name: string;
  sizeRangeLabel: string;
  nameHindi: string;
  description: string;
}

export const PRODUCT_CATEGORY_DEFINITIONS: ProductCategoryDefinition[] = [
  {
    id: 'shivling-jaladhari',
    name: 'Shivling with Jaladhari',
    nameHindi: 'नर्मदेश्वर शिवलिंग एवं जलाधारी',
    description: 'Natural Narmada river stone Shivlings paired with hand-crafted stone Jaladhari bases.',
    sampleImage: '/images/products/product-3.jpeg',
  },
  {
    id: 'akhand-shivling',
    name: 'Akhand Shivling',
    nameHindi: 'अखंड नर्मदेश्वर शिवलिंग',
    description: 'Single-piece continuous Narmada stone Shivling and Jaladhari without joints.',
    sampleImage: '/images/products/product-6.jpeg',
  },
  {
    id: 'brass-puja-sets',
    name: 'Brass Jaladhari & Puja Sets',
    nameHindi: 'पीतल जलाधारी व पूर्ण पूजन सेट',
    description: 'Natural Narmadeshwar Shivling paired with brass Jaladhari or complete puja set.',
    sampleImage: '/images/products/product-35.jpeg',
  },
  {
    id: 'nandi-murti',
    name: 'Nandi Ji & Stone Murti',
    nameHindi: 'नंदी जी एवं नर्मदा पाषाण मूर्ति',
    description: 'Hand-sculpted Narmada stone Nandi Ji and sacred murtis from Bakawan.',
    sampleImage: '/images/products/product-36.jpeg',
  },
];

export const PRODUCT_SIZE_DEFINITIONS: ProductSizeDefinition[] = [
  {
    id: 'compact-home',
    name: 'Home Mandir Compact',
    sizeRangeLabel: '1.5" to 2" Shivling',
    nameHindi: 'गृह मंदिर (1.5 से 2 इंच)',
    description: 'Traditional thumb-scale stones paired with 3"–4" Jaladharis for apartments and compact home altars.',
  },
  {
    id: 'family-altar',
    name: 'Family Altar & Akhand',
    sizeRangeLabel: '3" to 4" Shivling',
    nameHindi: 'पारिवारिक पूजा व अखंड (3 से 4 इंच)',
    description: 'Balanced 3"–4" river stones and single-piece Akhand Shivlings suited for daily family Abhishek.',
  },
  {
    id: 'temple-ashram',
    name: 'Temple, Ashram & Murtis',
    sizeRangeLabel: '6" to 2 Ft Grand Sets',
    nameHindi: 'मंदिर व आश्रम (6 इंच से 2 फीट)',
    description: 'Large 6-inch to 2-feet temple installations with 12"–3 ft Jaladharis, Nandi Ji & stone murtis.',
  },
];

export function getProductTypeCategory(product: Product): Exclude<ProductTypeCategoryId, 'all'> {
  const lowerName = product.name.toLowerCase();
  if (lowerName.includes('nandi') || lowerName.includes('murti')) {
    return 'nandi-murti';
  }
  if (lowerName.includes('akhand')) {
    return 'akhand-shivling';
  }
  if (lowerName.includes('brass') || lowerName.includes('full set')) {
    return 'brass-puja-sets';
  }
  return 'shivling-jaladhari';
}

export function getProductSizeBucket(product: Product): Exclude<ProductSizeBucketId, 'all'> {
  const { shivlingDimension } = parseProductDimensions(product);
  const s = (shivlingDimension || product.size || '').toLowerCase();
  if (
    s.includes('6 inch') ||
    s.includes('9 inch') ||
    s.includes('1 foot') ||
    s.includes('1 feet') ||
    s.includes('1.5 feet') ||
    s.includes('2 ft') ||
    s.includes('1 ft')
  ) {
    return 'temple-ashram';
  }
  if (s.includes('1.5 inch') || s.includes('2 inch') || s.includes('1 inch')) {
    return 'compact-home';
  }
  if (s.includes('3 inch') || s.includes('4 inch')) {
    return 'family-altar';
  }
  return 'compact-home';
}

export interface ParsedProductDimensions {
  shivlingDimension: string;
  jaladhariDimension: string;
}

export function parseProductDimensions(product: Product): ParsedProductDimensions {
  const raw = (product.size || '').trim();
  const lower = raw.toLowerCase();

  if (raw.includes('+')) {
    const [left, right] = raw.split('+').map((part) => part.trim());
    return {
      shivlingDimension: left || raw,
      jaladhariDimension: right || (product.jaladhariIncluded ? 'Matching Jaladhari Included' : 'Not Included'),
    };
  }

  if (lower.includes(' with ')) {
    const parts = raw.split(/\s+with\s+/i).map((part) => part.trim());
    return {
      shivlingDimension: parts[0] || raw,
      jaladhariDimension: parts[1] || (product.jaladhariIncluded ? 'Matching Jaladhari Included' : 'Not Included'),
    };
  }

  if (lower.includes('akhand')) {
    return {
      shivlingDimension: raw,
      jaladhariDimension: 'Integrated Single-Piece Akhand Stone Jaladhari',
    };
  }

  if (lower.includes('shivling set') || product.name.toLowerCase().includes('brass')) {
    return {
      shivlingDimension: raw,
      jaladhariDimension: product.jaladhariIncluded ? 'Matching Solid Brass Jaladhari Included' : 'Not Included',
    };
  }

  if (!product.jaladhariIncluded) {
    return {
      shivlingDimension: raw,
      jaladhariDimension: 'Not Included (Standalone Sacred Sculpture)',
    };
  }

  return {
    shivlingDimension: raw,
    jaladhariDimension: 'Matching Stone Jaladhari Included',
  };
}
