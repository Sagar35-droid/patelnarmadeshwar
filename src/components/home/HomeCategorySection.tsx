import React from 'react';
import { useProducts } from '../../context/ProductContext';
import { useRouter } from '../../context/RouterContext';
import { getCanonicalUrl } from '../../config/seoConfig';
import {
  PRODUCT_CATEGORY_DEFINITIONS,
  PRODUCT_SIZE_DEFINITIONS,
  getProductTypeCategory,
  getProductSizeBucket,
} from '../../utils/productCategories';
import { getPricingDetails, formatPrice } from '../../utils/pricing';
import { ArrowRight, Ruler } from 'lucide-react';

export const HomeCategorySection: React.FC = () => {
  const { products } = useProducts();
  const { navigate } = useRouter();

  const categoryStats = PRODUCT_CATEGORY_DEFINITIONS.reduce<
    Record<string, { count: number; minPrice: number }>
  >((acc, cat) => {
    const matching = products.filter((p) => getProductTypeCategory(p) === cat.id);
    const minPrice =
      matching.length > 0
        ? Math.min(...matching.map((p) => getPricingDetails(p).sellingPrice))
        : 0;
    acc[cat.id] = { count: matching.length, minPrice };
    return acc;
  }, {});

  const sizeStats = PRODUCT_SIZE_DEFINITIONS.reduce<
    Record<string, { count: number; minPrice: number }>
  >((acc, sz) => {
    const matching = products.filter((p) => getProductSizeBucket(p) === sz.id);
    const minPrice =
      matching.length > 0
        ? Math.min(...matching.map((p) => getPricingDetails(p).sellingPrice))
        : 0;
    acc[sz.id] = { count: matching.length, minPrice };
    return acc;
  }, {});

  return (
    <section id="product-categories" className="py-14 sm:py-18 bg-white border-b border-[#C5A059]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B6508]">
            प्रमुख संग्रह व आकार श्रेणियाँ · Shop by Size &amp; Category
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#1A1A1A] tracking-tight text-balance">
            Shop Natural Narmadeshwar Shivling by Category &amp; Size
          </h2>
          <p className="text-stone-600 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed">
            Explore authentic Narmada stone Shivlings, single-piece Akhand Shivlings, Brass Jaladhari sets, and temple installations tailored for home altars and sanctuaries.
          </p>
        </div>

        {/* Tier 1: Product-Type Categories */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRODUCT_CATEGORY_DEFINITIONS.map((cat) => {
            const stat = categoryStats[cat.id] || { count: 0, minPrice: 0 };
            const targetUrl = `/products?category=${cat.id}`;
            return (
              <a
                key={cat.id}
                href={getCanonicalUrl(targetUrl)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(targetUrl);
                }}
                className="group bg-[#FCFAF7] rounded-2xl border border-[#C5A059]/25 hover:border-[#C5A059] shadow-2xs hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="aspect-[4/3] bg-[#F3EFE9] overflow-hidden relative">
                  <img
                    src={cat.sampleImage}
                    alt={`${cat.name} - Authentic Narmadeshwar Bakawan`}
                    width={400}
                    height={300}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-[11px] text-stone-500 font-medium tabular-nums mb-1">
                      {stat.count} {stat.count === 1 ? 'Piece' : 'Pieces'}
                      {stat.minPrice > 0 ? ` · From ${formatPrice(stat.minPrice)}` : ''}
                    </p>
                    <h3 className="text-base font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs font-medium text-[#8B6508] mt-0.5">
                      {cat.nameHindi}
                    </p>
                    <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A1A1A] group-hover:text-[#8B6508]">
                    <span>Explore Collection</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {/* Tier 2: Shop by Shivling Size */}
        <div className="pt-4 border-t border-[#C5A059]/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B6508] flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-[#8B6508]" />
                <span>Shop by Shivling Size · आकार के अनुसार चुनें</span>
              </p>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A] mt-1">
                Select by Altar Dimensions (1.5 Inch to 2 Feet)
              </h3>
            </div>
            <a
              href={getCanonicalUrl('/blog/narmadeshwar-shivling-size-for-home')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/narmadeshwar-shivling-size-for-home');
              }}
              className="text-xs font-bold text-[#8B6508] hover:underline whitespace-nowrap shrink-0"
            >
              Read Home Size Guide →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {PRODUCT_SIZE_DEFINITIONS.map((sz) => {
              const stat = sizeStats[sz.id] || { count: 0, minPrice: 0 };
              const targetUrl = `/products?size=${sz.id}`;
              return (
                <a
                  key={sz.id}
                  href={getCanonicalUrl(targetUrl)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(targetUrl);
                  }}
                  className="group bg-[#1A1A1A] text-white rounded-2xl p-5 sm:p-6 border border-[#C5A059]/35 hover:border-[#C5A059] transition-all flex flex-col justify-between space-y-4 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#C5A059] font-semibold tabular-nums">
                      <span>{sz.sizeRangeLabel}</span>
                      <span>{stat.count} Pieces</span>
                    </div>
                    <h4 className="text-lg font-serif font-bold text-white mt-2 group-hover:text-[#C5A059] transition-colors">
                      {sz.name}
                    </h4>
                    <p className="text-xs text-[#C5A059]/90 font-medium mt-0.5">
                      {sz.nameHindi}
                    </p>
                    <p className="text-xs text-stone-300 mt-2.5 leading-relaxed">
                      {sz.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold">
                    <span className="text-stone-300 tabular-nums">
                      {stat.minPrice > 0 ? `Starting ${formatPrice(stat.minPrice)}` : 'View Pieces'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#C5A059] group-hover:translate-x-1 transition-transform">
                      <span>Browse Size</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
