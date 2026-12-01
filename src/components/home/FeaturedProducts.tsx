import React from 'react';
import { useProducts } from '../../context/ProductContext';
import { ProductCard } from '../common/ProductCard';
import { useRouter } from '../../context/RouterContext';
import { getCanonicalUrl } from '../../config/seoConfig';
import { ArrowRight } from 'lucide-react';

export const FeaturedProducts: React.FC = () => {
  const { navigate } = useRouter();
  const { products } = useProducts();

  // Display top 20 items for fast page load & SEO
  const displayProducts = products.slice(0, 20);

  return (
    <section className="py-16 sm:py-20 bg-[#FCFAF7] border-b border-[#C5A059]/20" id="featured-products">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B6508]">
              पवित्र नर्मदेश्वर शिवलिंग संग्रह · बकावां
            </p>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#1A1A1A] tracking-tight text-balance">
              Authentic Narmadeshwar Shivling Collection
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
              Every piece in our catalog is a{' '}
              <a
                href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/blog/what-is-narmadeshwar-shivling');
                }}
                className="text-[#8B6508] font-semibold underline underline-offset-4 hover:text-[#5C4205]"
              >
                Natural Narmada Shivling
              </a>{' '}
              from Bakawan (Madhya Pradesh). Complete with exact dimensions, weight in grams, and matching Jaladhari.
            </p>
          </div>

          <div>
            <a
              href={getCanonicalUrl('/products')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/products');
              }}
              className="px-5 py-2.5 rounded-xl bg-white border border-[#C5A059]/40 hover:border-[#C5A059] text-xs sm:text-sm font-bold text-[#1A1A1A] hover:text-[#8B6508] shadow-2xs hover:shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Explore All 38 Products</span>
              <ArrowRight className="w-4 h-4 text-[#C5A059]" />
            </a>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {displayProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} hideTitle={false} priority={idx < 4} />
          ))}
        </div>

        {/* View All CTA */}
        <div className="mt-12 text-center">
          <a
            href={getCanonicalUrl('/products')}
            onClick={(e) => {
              e.preventDefault();
              navigate('/products');
            }}
            className="px-8 py-3.5 rounded-xl bg-[#1A1A1A] hover:bg-black text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer border border-[#C5A059]/40 group"
          >
            <span>View All 38 Natural Shivlings in Catalog</span>
            <ArrowRight className="w-4 h-4 text-[#C5A059] group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

      </div>
    </section>
  );
};
