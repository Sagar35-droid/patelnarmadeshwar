import React, { useEffect, useState, useMemo } from 'react';
import { useProducts } from '../context/ProductContext';
import { useRouter } from '../context/RouterContext';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { updatePageSEO } from '../utils/seo';
import { getCanonicalUrl } from '../config/seoConfig';
import {
  PRODUCT_CATEGORY_DEFINITIONS,
  PRODUCT_SIZE_DEFINITIONS,
  ProductTypeCategoryId,
  ProductSizeBucketId,
  getProductTypeCategory,
  getProductSizeBucket,
} from '../utils/productCategories';
import { Search, X, Info, BookOpen, ArrowRight } from 'lucide-react';

function parseFiltersFromPath(path: string): {
  category: ProductTypeCategoryId;
  size: ProductSizeBucketId;
} {
  const qIndex = path.indexOf('?');
  if (qIndex === -1) return { category: 'all', size: 'all' };
  const params = new URLSearchParams(path.slice(qIndex));
  const cat = (params.get('category') || '').toLowerCase();
  const sz = (params.get('size') || '').toLowerCase();

  const category: ProductTypeCategoryId =
    cat === 'shivling-jaladhari' ||
    cat === 'akhand-shivling' ||
    cat === 'brass-puja-sets' ||
    cat === 'nandi-murti'
      ? cat
      : 'all';

  const size: ProductSizeBucketId =
    sz === 'compact-home' || sz === 'family-altar' || sz === 'temple-ashram'
      ? sz
      : 'all';

  return { category, size };
}

interface ProductsPageProps {
  noindex?: boolean;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ noindex = false }) => {
  const { products } = useProducts();
  const { currentPath, navigate } = useRouter();
  const initialFilters = parseFiltersFromPath(currentPath);
  const [selectedCategory, setSelectedCategory] = useState<ProductTypeCategoryId>(
    initialFilters.category
  );
  const [selectedSize, setSelectedSize] = useState<ProductSizeBucketId>(
    initialFilters.size
  );
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const parsed = parseFiltersFromPath(currentPath);
    setSelectedCategory(parsed.category);
    setSelectedSize(parsed.size);
  }, [currentPath]);

  useEffect(() => {
    updatePageSEO({
      title: 'Original Narmadeshwar Shivling & Jaladhari Collection | Authentic Narmadeshwar',
      description:
        'Browse 38 natural Narmadeshwar Shivlings, Narmadeshwar Shivling Jaladhari sets, Akhand Shivlings and Nandi Ji from Bakawan, MP (बकावा शिवलिंग) with exact dimensions & weights.',
      keywords: [
        'Original Narmadeshwar Shivling',
        'Natural Narmada Shivling',
        'Bakawan Shivling',
        'बकावा शिवलिंग',
        'Narmadeshwar Shivling Jaladhari',
        'Narmadeshwar Shivling',
        'Narmadeshwar Shivling online',
        'Narmadeshwar Shivling price',
        'Shivling with Jaladhari',
        'Narmada stone Shivling',
        'Akhand Shivling',
        'Shivling for home',
        'Natural Narmadeshwar Shivling',
        'buy Narmadeshwar Shivling',
        'शिवलिंग',
        'नर्मदेश्वर शिवलिंग',
        'नर्मदा शिवलिंग',
        'नर्मदेश्वर शिवलिंग संग्रह',
      ],
      canonicalPath: '/products',
      noindex,
      webPageType: 'CollectionPage',
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Products Collection', url: '/products' },
      ],
      itemListData: products.map((product, idx) => ({
        position: idx + 1,
        name: product.name,
        url: `/products/${product.id}`,
        image: product.mainImage,
        price: product.price,
      })),
    });
  }, [products, noindex]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    PRODUCT_CATEGORY_DEFINITIONS.forEach((def) => {
      counts[def.id] = products.filter((p) => getProductTypeCategory(p) === def.id).length;
    });
    return counts;
  }, [products]);

  const sizeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    PRODUCT_SIZE_DEFINITIONS.forEach((def) => {
      counts[def.id] = products.filter((p) => getProductSizeBucket(p) === def.id).length;
    });
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCat =
        selectedCategory === 'all' || getProductTypeCategory(product) === selectedCategory;
      if (!matchesCat) return false;
      const matchesSize =
        selectedSize === 'all' || getProductSizeBucket(product) === selectedSize;
      if (!matchesSize) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        (product.nameHindi || '').toLowerCase().includes(q) ||
        product.size.toLowerCase().includes(q) ||
        product.weight.toLowerCase().includes(q) ||
        product.id.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, selectedSize, searchQuery]);

  const syncUrlParams = (nextCategory: ProductTypeCategoryId, nextSize: ProductSizeBucketId) => {
    const params = new URLSearchParams();
    if (nextCategory !== 'all') params.set('category', nextCategory);
    if (nextSize !== 'all') params.set('size', nextSize);
    const qs = params.toString();
    const nextUrl = qs ? `/products?${qs}` : '/products';
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  };

  const handleCategoryChange = (catId: ProductTypeCategoryId) => {
    setSelectedCategory(catId);
    syncUrlParams(catId, selectedSize);
  };

  const handleSizeChange = (sizeId: ProductSizeBucketId) => {
    setSelectedSize(sizeId);
    syncUrlParams(selectedCategory, sizeId);
  };

  return (
    <main className="min-h-screen bg-[#FCFAF7] pb-20">
      <Breadcrumbs items={[{ label: 'Products Collection', isCurrent: true }]} />

      {/* Page Header */}
      <section className="bg-[#1A1A1A] text-white py-12 sm:py-14 border-b-2 border-[#C5A059]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C5A059]">
            प्राकृतिक नर्मदेश्वर शिवलिंग संग्रह · बकावां, मध्य प्रदेश
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight text-white text-balance">
            Narmadeshwar Shivling Collection (नर्मदेश्वर शिवलिंग)
          </h1>
          <p className="text-[#F3EFE9] text-xs sm:text-sm max-w-3xl mx-auto leading-relaxed font-light">
            Explore authentic, naturally formed Narmadeshwar Shivlings directly from the sacred Narmada River in Bakawan, Madhya Pradesh. All 38 natural pieces come with listed Shivling dimensions, measured weight, and matching Jaladhari details.
          </p>
          <p className="text-[11px] text-stone-300 pt-1">
            Natural Narmada River Stone · Bakawan Artisan Selection · Cushioned Wooden Box Packing · Worldwide Delivery
          </p>
        </div>
      </section>

      {/* Search, Category Tabs & Size Filter Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white rounded-2xl border border-[#C5A059]/25 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Shivling name, Akhand, Brass, Nandi, weight..."
                aria-label="Search products"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#FCFAF7] border border-stone-200 focus:border-[#C5A059] focus:outline-none text-xs sm:text-sm text-[#1A1A1A]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-[#1A1A1A] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="text-xs font-medium text-stone-600 tabular-nums">
              Showing <strong className="text-[#1A1A1A]">{filteredProducts.length}</strong> of{' '}
              <strong className="text-[#1A1A1A]">{products.length}</strong> natural pieces
            </div>
          </div>

          {/* Product-Type Category Tabs */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
              Filter by Category
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCategoryChange('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-[#1A1A1A] text-[#C5A059] shadow-xs'
                    : 'bg-[#FCFAF7] text-stone-700 border border-stone-200 hover:border-[#C5A059]'
                }`}
              >
                All Categories ({categoryCounts.all || 0})
              </button>
              {PRODUCT_CATEGORY_DEFINITIONS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'bg-[#1A1A1A] text-[#C5A059] shadow-xs'
                      : 'bg-[#FCFAF7] text-stone-700 border border-stone-200 hover:border-[#C5A059]'
                  }`}
                >
                  {cat.name} ({categoryCounts[cat.id] || 0})
                </button>
              ))}
            </div>
          </div>

          {/* Size Filter Tabs */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
              Filter by Shivling Size
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSizeChange('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedSize === 'all'
                    ? 'bg-[#8B6508] text-white shadow-xs'
                    : 'bg-[#FCFAF7] text-stone-700 border border-stone-200 hover:border-[#C5A059]'
                }`}
              >
                All Sizes ({sizeCounts.all || 0})
              </button>
              {PRODUCT_SIZE_DEFINITIONS.map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => handleSizeChange(sz.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedSize === sz.id
                      ? 'bg-[#8B6508] text-white shadow-xs'
                      : 'bg-[#FCFAF7] text-stone-700 border border-stone-200 hover:border-[#C5A059]'
                  }`}
                >
                  {sz.name} · {sz.sizeRangeLabel} ({sizeCounts[sz.id] || 0})
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Product Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} hideTitle={false} priority={idx < 4} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#C5A059]/25 p-10 text-center space-y-4">
            <p className="text-base font-serif font-bold text-[#1A1A1A]">
              No matching natural pieces found for your selected filters.
            </p>
            <p className="text-xs sm:text-sm text-stone-600">
              Reset filters to browse all {products.length} authentic Narmadeshwar Shivling pieces.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedSize('all');
                syncUrlParams('all', 'all');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#1A1A1A] text-white text-xs font-bold hover:bg-black cursor-pointer"
            >
              Show All {products.length} Products
            </button>
          </div>
        )}

        {/* Natural River Stone Variation Disclosure */}
        <div className="mt-10 bg-white rounded-2xl border border-[#C5A059]/25 p-5 sm:p-6 flex items-start gap-3 text-xs sm:text-sm text-stone-700">
          <Info className="w-5 h-5 text-[#8B6508] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-[#1A1A1A]">Natural River Stone Variation Notice</p>
            <p>
              Every Narmadeshwar Shivling is naturally formed in the Narmada River. Each piece has its own unique shape, texture, natural patterns and appearance. No two natural Shivlings are exactly alike. Product images represent the actual natural stone wherever applicable. Natural variations are expected.
            </p>
          </div>
        </div>

        {/* Related Articles */}
        <section className="mt-10 bg-white rounded-2xl border border-[#C5A059]/25 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 border-b border-stone-100 pb-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8B6508]">
                <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Sacred Knowledge</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                Related Articles
              </h2>
            </div>
            <a
              href={getCanonicalUrl('/blog')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog');
              }}
              className="text-xs font-bold text-[#8B6508] hover:underline inline-flex items-center gap-1"
            >
              <span>View All Guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/what-is-narmadeshwar-shivling');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                Original Narmadeshwar Shivling: Complete Guide →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Understand how Natural Narmada Shivling stones form in Bakawan, stone traits, Jaladhari pairing, and care.
              </p>
            </a>

            <a
              href={getCanonicalUrl('/blog/how-to-identify-original-narmadeshwar-shivling')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/how-to-identify-original-narmadeshwar-shivling');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                How to Identify an Original Narmadeshwar Shivling →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                7 things to inspect before ordering: real photos, weight, dimensions, Jaladhari compatibility &amp; Bakawan origin.
              </p>
            </a>

            <a
              href={getCanonicalUrl('/blog/narmadeshwar-shivling-size-for-home')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/narmadeshwar-shivling-size-for-home');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                Narmadeshwar Shivling from Bakawan Size Guide →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Compare 1.5 inch, 2 inch, 4 inch Akhand, and 6 inch home &amp; temple Shivling sizes with Jaladhari proportions.
              </p>
            </a>
          </div>
        </section>
      </section>
    </main>
  );
};
