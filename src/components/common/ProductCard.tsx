import React, { useState } from 'react';
import { Product } from '../../types';
import { useRouter } from '../../context/RouterContext';
import { useCart } from '../../context/CartContext';
import { getCanonicalUrl } from '../../config/seoConfig';
import { getPricingDetails, formatPrice } from '../../utils/pricing';
import { getProductWhatsAppLink, trackWhatsAppConversion } from '../../utils/whatsapp';
import { parseProductDimensions } from '../../utils/productCategories';
import { MessageCircle, ArrowRight, ShoppingBag, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  hideTitle?: boolean;
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  hideTitle = false,
  priority = false,
}) => {
  const { navigate } = useRouter();
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const whatsappUrl = getProductWhatsAppLink(product);
  const pricing = getPricingDetails(product);
  const isInStock = pricing.inStock && (pricing.stock === undefined || pricing.stock > 0);
  const pieceNum = product.id.replace('product-', '');

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isInStock) return;
    addItem(product, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div className="group bg-white rounded-2xl border border-[#C5A059]/25 hover:border-[#C5A059] shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Image Container */}
      <a
        href={getCanonicalUrl(`/products/${product.id}`)}
        onClick={(e) => {
          e.preventDefault();
          navigate(`/products/${product.id}`);
        }}
        className={`relative ${
          hideTitle ? 'aspect-square p-2.5' : 'aspect-[4/3]'
        } bg-[#F3EFE9] overflow-hidden cursor-pointer flex items-center justify-center block`}
        title={`View ${product.name} Details`}
      >
        <img
          src={product.mainImage}
          alt={
            product.id === 'product-11'
              ? '4 Inch Akhand Narmadeshwar Shivling made from natural Narmada River stone from Bakawan, Madhya Pradesh.'
              : product.imageAlt ||
                `${product.name} (#${pieceNum}) - ${product.markingType} Natural Narmadeshwar Shivling (${product.size}, ${product.weight}) from Bakawan`
          }
          width={400}
          height={hideTitle ? 400 : 300}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          referrerPolicy="no-referrer"
          className={`w-full h-full ${
            hideTitle ? 'object-contain' : 'object-cover'
          } group-hover:scale-105 transition-transform duration-500`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3.5">
          <span className="text-white text-xs font-bold flex items-center gap-1 bg-[#1A1A1A] border border-[#C5A059]/60 px-3 py-1.5 rounded-lg shadow-sm">
            View Details <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
          </span>
        </div>
      </a>

      {/* Card Body */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Clean Unboxed Metadata Line */}
          {!hideTitle && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8B6508] mb-1 truncate tabular-nums">
              Piece #{pieceNum} · {product.markingType}
            </p>
          )}

          {/* Title and Hindi Name */}
          <div className="mb-2">
            <h3 className="text-sm sm:text-base font-serif font-bold text-[#1A1A1A] hover:text-[#8B6508] transition-colors line-clamp-1">
              <a
                href={getCanonicalUrl(`/products/${product.id}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/products/${product.id}`);
                }}
                className="hover:underline cursor-pointer block truncate"
              >
                {product.name}
              </a>
            </h3>
            {product.nameHindi && (
              <p className="text-[11px] sm:text-xs text-[#8B6508] font-medium mt-0.5 line-clamp-1">
                {product.nameHindi}
              </p>
            )}
          </div>

          {/* Distinct Shivling, Jaladhari & Weight Grid */}
          {(() => {
            const dims = parseProductDimensions(product);
            const hasSeparateJaladhari = !dims.jaladhariDimension.startsWith('Not Included');
            return (
              <div className="bg-[#FCFAF7] p-2 sm:p-2.5 rounded-xl my-2.5 border border-[#C5A059]/15 space-y-1.5 text-[11px] sm:text-xs text-stone-600">
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  <div>
                    <span className="text-stone-500 block text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                      Shivling Size
                    </span>
                    <span className="font-bold text-[#1A1A1A] truncate block tabular-nums">
                      {dims.shivlingDimension}
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-500 block text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                      Weight
                    </span>
                    <span className="font-bold text-[#1A1A1A] truncate block tabular-nums">
                      {product.weight}
                    </span>
                  </div>
                </div>
                {hasSeparateJaladhari && (
                  <div className="pt-1 border-t border-[#C5A059]/15">
                    <span className="text-stone-500 text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                      Jaladhari:{' '}
                    </span>
                    <span className="font-semibold text-[#1A1A1A] tabular-nums">
                      {dims.jaladhariDimension}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {!hideTitle && (
            <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-3">
              {product.shortDescription}
            </p>
          )}
        </div>

        {/* Price & Action Buttons */}
        <div className="pt-2.5 sm:pt-3 border-t border-[#C5A059]/15 flex flex-col gap-2 sm:gap-2.5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
                <span className="text-sm sm:text-base font-serif font-bold text-[#1A1A1A]">
                  {formatPrice(pricing.sellingPrice)}
                </span>
                {pricing.mrp > pricing.sellingPrice && (
                  <span className="text-[11px] sm:text-xs text-stone-500 line-through font-medium">
                    {formatPrice(pricing.mrp)}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-700 block mt-0.5">
                Free Delivery
              </span>
            </div>

            <div className="text-right shrink-0">
              {pricing.stock !== undefined && pricing.stock !== null ? (
                pricing.stock > 5 ? (
                  <span className="text-[10px] sm:text-[11px] text-emerald-700 font-bold">
                    In Stock
                  </span>
                ) : pricing.stock > 0 ? (
                  <span className="text-[10px] sm:text-[11px] text-amber-800 font-bold tabular-nums">
                    Only {pricing.stock} left
                  </span>
                ) : (
                  <span className="text-[10px] sm:text-[11px] text-rose-700 font-bold">
                    Out of Stock
                  </span>
                )
              ) : (
                <span className="text-[10px] sm:text-[11px] text-emerald-700 font-bold">
                  Available
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 pt-0.5">
            <a
              href={getCanonicalUrl(`/products/${product.id}`)}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/products/${product.id}`);
              }}
              className="flex-1 py-2 px-2 text-[11px] sm:text-xs font-bold rounded-xl bg-[#F3EFE9] hover:bg-[#1A1A1A] text-[#1A1A1A] hover:text-white transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Details</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </a>

            {isInStock && (
              <button
                type="button"
                onClick={handleQuickAdd}
                aria-label={justAdded ? `Added ${product.name} to cart` : `Add ${product.name} to cart`}
                title="Add to Cart"
                className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center cursor-pointer border shrink-0 ${
                  justAdded
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white hover:bg-[#1A1A1A] text-[#1A1A1A] hover:text-[#C5A059] border-[#C5A059]/40'
                }`}
              >
                {justAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
              </button>
            )}

            <a
              href={whatsappUrl}
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2 px-2 text-[11px] sm:text-xs font-bold text-white bg-[#25D366] hover:bg-[#128C7E] rounded-xl transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
              title="WhatsApp par Order Karein"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-white shrink-0" />
              <span className="truncate">WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
