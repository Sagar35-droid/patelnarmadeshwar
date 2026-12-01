import React, { useState, useEffect } from 'react';
import { useRouter } from '../context/RouterContext';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { updatePageSEO } from '../utils/seo';
import { getPricingDetails, formatPrice } from '../utils/pricing';
import { parseProductDimensions } from '../utils/productCategories';
import { getProductWhatsAppLink, getProductWhatsAppOrderLink, trackWhatsAppConversion } from '../utils/whatsapp';
import {
  MessageCircle,
  ChevronRight,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  AlertCircle,
  PhoneCall,
  ShoppingBag,
  Zap,
  ZoomIn,
  X,
  Check,
  Info,
  RotateCcw,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/businessConfig';
import { getCanonicalUrl } from '../config/seoConfig';
import { CustomerReviewsSection } from '../components/common/CustomerReviewsSection';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { AuthorTrustCard } from '../components/common/AuthorTrustCard';
import { ProductCard } from '../components/common/ProductCard';

interface ProductDetailPageProps {
  productId: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId }) => {
  const { navigate } = useRouter();
  const { products, getProductById } = useProducts();
  const { addItem } = useCart();

  const product = getProductById(productId);
  const [selectedImage, setSelectedImage] = useState<string>(product?.mainImage || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedToCart, setAddedToCart] = useState<boolean>(false);
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);

  const pricing = product
    ? getPricingDetails(product)
    : { mrp: 2499, sellingPrice: 1699, discountPercentage: 32, stock: 10, inStock: true };
  const isInStock = pricing.inStock && pricing.stock > 0;
  const productType = product?.name.toLowerCase().includes('nandi')
    ? 'Natural Stone Nandi Ji'
    : product?.name.toLowerCase().includes('murti')
    ? 'Narmada Stone Murti'
    : 'Natural Narmadeshwar Shivling';

  useEffect(() => {
    if (!product) {
      updatePageSEO({
        title: 'Product Not Found | Authentic Narmadeshwar',
        description:
          'The requested Narmadeshwar Shivling piece was not found. Browse our complete collection of natural Narmada River stone Shivlings from Bakawan, Madhya Pradesh.',
        canonicalPath: '/404',
        noindex: true,
      });
      return;
    }

    setSelectedImage(product.mainImage);
    setQuantity(1);
    setAddedToCart(false);

    const isProduct11 = product.id === 'product-11';
    const itemNum = product.id.replace('product-', '');
    const pieceLabel = `#${itemNum}`;
    const dims = parseProductDimensions(product);

    const cleanTitle = isProduct11
      ? '4 Inch Akhand Narmadeshwar Shivling | Natural Narmada Stone'
      : product.seoTitle || `${product.name} (${pieceLabel}, ${product.weight}) | Authentic Narmadeshwar`;
    const cleanDesc = isProduct11
      ? 'Buy 4 Inch Akhand Narmadeshwar Shivling, a 2 kg natural Narmada River stone Shivling from Bakawan, Madhya Pradesh. Single-piece integrated stone design from Authentic Narmadeshwar.'
      : product.seoDescription ||
        (dims.jaladhariDimension.startsWith('Not Included')
          ? `Natural Narmada Stone ${product.name} (${pieceLabel}): Size ${dims.shivlingDimension}, Weight ${product.weight}, ₹${pricing.sellingPrice}. Handcrafted in Bakawan, MP.`
          : dims.jaladhariDimension.includes('Akhand')
          ? `Original Bakawan Shivling ${pieceLabel}: ${dims.shivlingDimension} with single-piece stone Jaladhari, ${product.weight}, ₹${pricing.sellingPrice}. Natural Narmada stone.`
          : `Original Bakawan Shivling ${pieceLabel}: ${dims.shivlingDimension}, Jaladhari: ${dims.jaladhariDimension}, Weight ${product.weight}, ₹${pricing.sellingPrice}. Natural Narmada stone.`);

    const productImageAlt = isProduct11
      ? '4 Inch Akhand Narmadeshwar Shivling made from natural Narmada River stone from Bakawan, Madhya Pradesh.'
      : product.imageAlt ||
        `${product.name} (${pieceLabel}) - ${productType} (Shivling: ${dims.shivlingDimension}; Jaladhari: ${dims.jaladhariDimension}; Weight: ${product.weight}) from Bakawan, MP`;

    updatePageSEO({
      title: cleanTitle,
      description: cleanDesc,
      keywords: [
        ...(isProduct11
          ? [
              'Akhand Narmadeshwar Shivling',
              'Natural Narmada Stone Shivling',
              '4 Inch Akhand Shivling',
              'Bakawan Madhya Pradesh',
            ]
          : []),
        product.h1Title || product.name,
        product.name,
        `${product.name} ${pieceLabel}`,
        product.nameHindi,
        product.markingType,
        'Original Narmadeshwar Shivling',
        'Natural Narmada Shivling',
        'Bakawan Shivling',
        'बकावा शिवलिंग',
        'Narmadeshwar Shivling Jaladhari',
        'Narmadeshwar Shivling',
        'Shivling with Jaladhari',
        'Narmada stone Shivling',
        'Akhand Shivling',
        'Shivling for home temple',
        'Narmadeshwar Shivling price',
        'शिवलिंग',
        'नर्मदेश्वर शिवलिंग',
        'नर्मदा शिवलिंग',
      ],
      canonicalPath: `/products/${product.id}`,
      ogImage: product.mainImage,
      imageAlt: productImageAlt,
      ogType: 'product',
      webPageType: 'ItemPage',
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Products Collection', url: '/products' },
        { name: `${product.name} (${pieceLabel})`, url: `/products/${product.id}` },
      ],
      productData: {
        id: product.id,
        name: isProduct11
          ? '4 Inch Akhand Narmadeshwar Shivling – Natural Narmada Stone'
          : product.h1Title || `${product.name} (${pieceLabel})`,
        description: cleanDesc,
        image: product.mainImage,
        images: product.galleryImages,
        sku: product.id.toUpperCase(),
        price: pricing.sellingPrice,
        mrp: pricing.mrp,
        inStock: isInStock,
        category: product.category || 'Natural Narmadeshwar Shivling',
        size: product.size,
        shivlingDimension: dims.shivlingDimension,
        jaladhariDimension: dims.jaladhariDimension,
        weight: product.weight,
      },
    });
  }, [product, productType, pricing.sellingPrice, pricing.mrp, isInStock]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  if (!product) {
    return (
      <main className="py-24 text-center space-y-4 bg-[#FCFAF7] min-h-[60vh] flex flex-col items-center justify-center px-4">
        <h1 className="text-2xl font-serif font-bold text-[#1A1A1A]">
          Product Not Found / उत्पाद उपलब्ध नहीं है
        </h1>
        <p className="text-sm text-stone-600 max-w-md">
          Aap jis shivling ko dekh rahe hain, woh upalabdha nahi hai ya link sahi nahi hai. Kripya hamari poori collection dekhein.
        </p>
        <button
          onClick={() => navigate('/products')}
          className="px-6 py-3 bg-[#1A1A1A] hover:bg-[#8B6508] text-white font-bold rounded-xl transition-all cursor-pointer shadow-md text-sm"
        >
          View Products Collection / सभी शिवलिंग देखें
        </button>
      </main>
    );
  }

  const pieceNumber = product.id.replace('product-', '');
  const handleAddToCart = () => {
    if (!isInStock) return;
    addItem(product, quantity);
    setAddedToCart(true);
  };

  const handleBuyNow = () => {
    if (!isInStock) return;
    navigate(`/checkout?buyNow=${product.id}&qty=${quantity}`);
  };

  return (
    <main className="min-h-screen bg-[#FCFAF7] pb-16 sm:pb-20">
      <Breadcrumbs
        items={[
          { label: 'Products Collection', path: '/products' },
          { label: `${product.name} (#${pieceNumber})`, isCurrent: true },
        ]}
      />

      {/* Main Product Showcase Section */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        <div className="bg-white p-4 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl border border-[#C5A059]/30 shadow-md grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-start">
          {/* Left Column: Product Gallery + Zoom Modal Trigger */}
          <div className="w-full min-w-0 flex flex-col space-y-4">
            <div className="w-full aspect-square max-w-full bg-[#F3EFE9] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#C5A059]/20 shadow-inner p-3 sm:p-6 lg:p-8 flex items-center justify-center relative group">
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="w-full h-full flex items-center justify-center cursor-zoom-in"
                aria-label={`Zoom image of ${product.name}`}
              >
                <img
                  src={selectedImage}
                  alt={
                    product.id === 'product-11'
                      ? '4 Inch Akhand Narmadeshwar Shivling made from natural Narmada River stone from Bakawan, Madhya Pradesh.'
                      : product.imageAlt ||
                        `${product.name} (#${pieceNumber}) - ${productType} (${product.size}, ${product.weight}) from Bakawan, Madhya Pradesh`
                  }
                  width={600}
                  height={600}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full w-auto h-auto object-contain block mx-auto transition-transform duration-300 group-hover:scale-105"
                />
              </button>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Open full-size image preview"
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white/95 border border-[#C5A059]/30 text-[#1A1A1A] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Zoom</span>
              </button>
            </div>

            {product.galleryImages && product.galleryImages.length > 1 && (
              <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-2">
                {product.galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`relative w-14 h-14 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer p-1 bg-[#F3EFE9] ${
                      selectedImage === img
                        ? 'border-[#C5A059] ring-2 ring-[#C5A059]/40 shadow-sm'
                        : 'border-stone-200 hover:border-[#C5A059] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={
                        product.id === 'product-11'
                          ? '4 Inch Akhand Narmadeshwar Shivling made from natural Narmada River stone from Bakawan, Madhya Pradesh.'
                          : `${product.name} - ${productType} view ${idx + 1}, ${product.size}, ${product.weight}`
                      }
                      width={80}
                      height={80}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Natural Variation Callout below gallery */}
            <div className="p-3.5 rounded-2xl bg-[#FCFAF7] border border-[#C5A059]/25 text-xs text-stone-600 leading-relaxed flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#8B6508] shrink-0 mt-0.5" />
              <span>
                Product images represent the actual natural stone wherever applicable. Natural variations are expected.
              </span>
            </div>
          </div>

          {/* Right Column: Details, Specs, Cart/Buy Now & WhatsApp Ordering */}
          <div className="w-full min-w-0 flex flex-col space-y-4 sm:space-y-5">
            {/* Product Title (H1) */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B6508] tabular-nums">
                Natural Narmada River Stone · Piece #{pieceNumber}
              </p>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-[#1A1A1A] leading-snug">
                {product.id === 'product-11' ? product.name : product.h1Title || product.name}
              </h1>
              {product.nameHindi && (
                <p className="text-sm font-medium text-stone-600 font-serif">{product.nameHindi}</p>
              )}
              {(() => {
                const dims = parseProductDimensions(product);
                return (
                  <p className="text-xs text-stone-600 pt-0.5 tabular-nums">
                    <span className="font-semibold text-[#1A1A1A]">Shivling:</span> {dims.shivlingDimension}
                    {' · '}
                    <span className="font-semibold text-[#1A1A1A]">Jaladhari:</span> {dims.jaladhariDimension}
                    {' · '}
                    <span className="font-semibold text-[#1A1A1A]">Weight:</span> {product.weight}
                  </p>
                );
              })()}
            </div>

            {/* Price, Discount & Stock Status */}
            <div className="bg-[#F3EFE9] p-4 sm:p-5 rounded-2xl border border-[#C5A059]/30 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div>
                <span className="text-[10px] uppercase text-stone-600 font-bold block tracking-wider">
                  Sacred Offering Price / मूल्य
                </span>
                <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                  {pricing.mrp > pricing.sellingPrice && (
                    <span className="text-xs sm:text-base text-stone-500 line-through font-semibold">
                      {formatPrice(pricing.mrp)}
                    </span>
                  )}
                  {pricing.discountPercentage > 0 && (
                    <span className="text-[11px] sm:text-xs text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-300">
                      {pricing.discountPercentage}% OFF
                    </span>
                  )}
                  <span className="text-xl sm:text-3xl font-serif font-bold text-[#1A1A1A]">
                    {formatPrice(pricing.sellingPrice)}
                  </span>
                </div>
                <p className="text-xs font-bold text-emerald-700 mt-1">
                  Free Delivery (Cushioned Wooden Box Packing)
                </p>
              </div>

              <div>
                {pricing.stock > 5 ? (
                  <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1.5 rounded-full border border-emerald-300 block text-center">
                    In Stock ({pricing.stock} available)
                  </span>
                ) : pricing.stock > 0 ? (
                  <span className="text-xs bg-amber-100 text-amber-900 font-bold px-3 py-1.5 rounded-full border border-amber-300 block text-center">
                    Only {pricing.stock} left!
                  </span>
                ) : (
                  <span className="text-xs bg-rose-100 text-rose-800 font-bold px-3 py-1.5 rounded-full border border-rose-300 block text-center">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            {/* Ordering Controls (Quantity, Add to Cart, Buy Now, WhatsApp) */}
            <div className="bg-white p-4 sm:p-6 rounded-2xl border-2 border-[#C5A059]/35 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-stone-700">Quantity / मात्रा:</span>
                <div className="flex items-center border border-stone-300 rounded-xl bg-[#FCFAF7] overflow-hidden">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-stone-700 hover:bg-stone-200 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-xs sm:text-sm font-bold text-stone-900">{quantity}</span>
                  <button
                    type="button"
                    disabled={quantity >= pricing.stock}
                    onClick={() => setQuantity((q) => Math.min(pricing.stock, q + 1))}
                    className="p-2 text-stone-700 hover:bg-stone-200 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isInStock ? (
                <div className="space-y-2.5">
                  {/* Add to Cart + Buy Now */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer border ${
                        addedToCart
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[#F3EFE9] hover:bg-[#1A1A1A] text-[#1A1A1A] hover:text-white border-[#C5A059]'
                      }`}
                    >
                      {addedToCart ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="py-3.5 px-4 rounded-xl bg-[#1A1A1A] hover:bg-black text-[#C5A059] border border-[#C5A059]/60 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Buy Now</span>
                    </button>
                  </div>

                  {addedToCart && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900">
                      <span className="font-medium">Added {quantity} piece(s) to cart.</span>
                      <a
                        href={getCanonicalUrl('/cart')}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/cart');
                        }}
                        className="font-bold underline hover:text-emerald-700"
                      >
                        View Cart →
                      </a>
                    </div>
                  )}

                  {/* Primary "WhatsApp par Order Karein" Action */}
                  <a
                    href={
                      quantity > 1
                        ? getProductWhatsAppOrderLink(product, quantity)
                        : getProductWhatsAppLink(product)
                    }
                    onClick={() => trackWhatsAppConversion()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-4 px-6 rounded-xl bg-[#25D366] hover:bg-[#128C7E] active:bg-[#075E54] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-3 cursor-pointer"
                    id="btn-whatsapp-order"
                  >
                    <MessageCircle className="w-5 h-5 fill-white shrink-0" />
                    <span>WhatsApp par Order Karein</span>
                  </a>
                </div>
              ) : (
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-center flex items-center justify-center gap-2 text-rose-700 text-xs font-bold">
                  <AlertCircle className="w-4 h-4" />
                  <span>
                    यह शिवलिंग वर्तमान में स्टॉक में नहीं है। आप फिर भी WhatsApp पर पूछताछ कर सकते हैं।
                  </span>
                </div>
              )}

              {/* Call support */}
              <div className="flex items-center justify-center gap-2 pt-1 text-xs text-stone-600">
                <PhoneCall className="w-3.5 h-3.5 text-[#8B6508]" />
                <span>कॉल द्वारा भी ऑर्डर कर सकते हैं: </span>
                <a
                  href={`tel:${BUSINESS_CONFIG.phoneNumber}`}
                  className="font-bold text-[#1A1A1A] hover:text-[#8B6508] underline"
                >
                  {BUSINESS_CONFIG.phoneDisplay}
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-stone-600 pt-2 border-t border-stone-100">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8B6508]" /> Direct from Bakawan
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold text-emerald-700">
                  <Truck className="w-3.5 h-3.5 text-emerald-700" /> Free Delivery · Cushioned Wooden Box Packing
                </span>
              </div>
            </div>

            {/* Structured Product Specifications Table */}
            <div className="bg-[#FCFAF7] rounded-2xl border border-[#C5A059]/30 overflow-hidden">
              <div className="px-4 py-3 bg-[#F3EFE9] border-b border-[#C5A059]/25">
                <h2 className="text-sm sm:text-base font-serif font-bold text-[#1A1A1A]">
                  Product Specifications
                </h2>
              </div>
              <dl className="divide-y divide-[#C5A059]/15 text-xs sm:text-sm">
                {(() => {
                  const dims = parseProductDimensions(product);
                  return (
                    <>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Piece ID</dt>
                        <dd className="col-span-2 font-bold text-[#1A1A1A] tabular-nums">
                          #{pieceNumber} ({product.id.toUpperCase()})
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Category</dt>
                        <dd className="col-span-2 font-bold text-[#1A1A1A]">{productType}</dd>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Shivling Size</dt>
                        <dd className="col-span-2 font-bold text-[#1A1A1A] tabular-nums">
                          {dims.shivlingDimension}
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Jaladhari Dimensions</dt>
                        <dd className="col-span-2 font-bold text-[#1A1A1A] tabular-nums">
                          {dims.jaladhariDimension}
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Measured Weight</dt>
                        <dd className="col-span-2 font-bold text-[#1A1A1A] tabular-nums">
                          {product.weight}
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Stone &amp; Pattern</dt>
                        <dd className="col-span-2 font-bold text-[#1A1A1A]">{product.markingType}</dd>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Packaging</dt>
                        <dd className="col-span-2 font-bold text-[#1A1A1A]">
                          Cushioned Wooden Box with Protective Foam &amp; Cloth
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Delivery</dt>
                        <dd className="col-span-2 font-bold text-emerald-700">
                          Free Delivery (Across India &amp; Worldwide)
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                        <dt className="text-stone-600 font-medium">Origin</dt>
                        <dd className="col-span-2 font-bold text-[#1A1A1A]">
                          Narmada River, Bakawan, Barwaha, MP (451113), India
                        </dd>
                      </div>
                      {product.recommendedFor && (
                        <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                          <dt className="text-stone-600 font-medium">Recommended For</dt>
                          <dd className="col-span-2 font-semibold text-[#1A1A1A]">
                            {product.recommendedFor}
                          </dd>
                        </div>
                      )}
                    </>
                  );
                })()}
              </dl>
            </div>

            {/* Product Description & Natural Characteristics */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 space-y-3">
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#1A1A1A]">
                Product Details &amp; Natural Characteristics
              </h2>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                {product.shortDescription}
              </p>
              {product.fullDescription && (
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  {product.fullDescription}
                </p>
              )}
              {product.naturalCharacteristics && product.naturalCharacteristics.length > 0 && (
                <ul className="space-y-1.5 pt-1 text-xs text-stone-700">
                  {product.naturalCharacteristics.map((trait, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#8B6508] shrink-0 mt-0.5" />
                      <span>{trait}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Natural Stone Variation Required Disclosure + Contextual Guide Link */}
            <div className="bg-amber-50/70 p-4 rounded-2xl border border-[#C5A059]/30 space-y-2 text-xs text-stone-700 leading-relaxed">
              <p className="font-bold text-[#1A1A1A]">Natural Stone Variation Disclosure</p>
              <p>
                Every Narmadeshwar Shivling is naturally formed in the Narmada River. Each stone has its own unique shape, colour tone, natural markings, surface texture, and appearance — no two natural pieces are exactly identical. You can request live photos or video of the exact piece on WhatsApp before dispatch.
              </p>
              {productType === 'Natural Narmadeshwar Shivling' && (
                <p className="pt-1 border-t border-[#C5A059]/20">
                  {product.recommendedBlogSlug ? (
                    <>
                      Helpful reading:{' '}
                      <a
                        href={getCanonicalUrl(`/blog/${product.recommendedBlogSlug}`)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/blog/${product.recommendedBlogSlug}`);
                        }}
                        className="text-[#8B6508] font-bold underline underline-offset-2 hover:text-[#5C4205]"
                      >
                        {product.recommendedBlogTitle || 'Natural Narmadeshwar Shivling Guide'}
                      </a>{' '}
                      or read our{' '}
                      <a
                        href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/blog/what-is-narmadeshwar-shivling');
                        }}
                        className="text-[#8B6508] font-bold underline underline-offset-2 hover:text-[#5C4205]"
                      >
                        Original Narmadeshwar Shivling Guide
                      </a>{' '}
                      at{' '}
                      <a
                        href={getCanonicalUrl('/')}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/');
                        }}
                        className="text-[#8B6508] font-bold underline underline-offset-2 hover:text-[#5C4205]"
                      >
                        Authentic Narmadeshwar
                      </a>
                      .
                    </>
                  ) : (
                    <>
                      New to natural river stones? Read our complete guide on{' '}
                      <a
                        href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/blog/what-is-narmadeshwar-shivling');
                        }}
                        className="text-[#8B6508] font-bold underline underline-offset-2 hover:text-[#5C4205]"
                      >
                        Original Narmadeshwar Shivling
                      </a>{' '}
                      formation, sizing, and daily care at{' '}
                      <a
                        href={getCanonicalUrl('/')}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/');
                        }}
                        className="text-[#8B6508] font-bold underline underline-offset-2 hover:text-[#5C4205]"
                      >
                        Authentic Narmadeshwar
                      </a>
                      .
                    </>
                  )}
                </p>
              )}
            </div>

            {/* WhatsApp Ordering & Policy Links */}
            <div className="bg-[#F3EFE9] p-4 sm:p-5 rounded-2xl border border-[#C5A059]/30 space-y-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-serif font-bold text-[#1A1A1A]">
                <Truck className="w-4 h-4 text-[#8B6508]" />
                <span>WhatsApp Ordering, Shipping &amp; Replacement Policies</span>
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">
                Orders include Free Delivery in multi-layer cushioned wooden crates and are completed personally via WhatsApp (+91 9301531448) with owner Keshrilal Patel, who discusses payment options and delivery details before confirming dispatch. Report transit damage with unboxing video within 24 hours of delivery.
              </p>
              <div className="flex flex-wrap gap-3 text-xs font-bold text-[#8B6508]">
                <a
                  href={getCanonicalUrl('/shipping-policy')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/shipping-policy');
                  }}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <Truck className="w-3.5 h-3.5" /> Shipping Policy
                </a>
                <a
                  href={getCanonicalUrl('/return-policy')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/return-policy');
                  }}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Return &amp; Replacement
                </a>
                <a
                  href={getCanonicalUrl('/cancellation-policy')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/cancellation-policy');
                  }}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Cancellation Policy
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Articles & Devotional Guides */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6 border-b border-stone-100 pb-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#8B6508] tracking-wider">
                Related Articles • Devotional Learning
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                Related Articles for Natural Narmadeshwar Shivling
              </h2>
            </div>
            <a
              href={getCanonicalUrl('/blog')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog');
              }}
              className="text-xs font-bold text-[#8B6508] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>View All Guides</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/what-is-narmadeshwar-shivling');
              }}
              className="p-4 rounded-xl bg-[#FDFCF9] border border-stone-200 hover:border-[#C5A059] hover:shadow-xs transition-all cursor-pointer group block"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] transition-colors mb-1">
                Original Narmadeshwar Shivling Guide →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Complete guide to Natural Narmada Shivling formation in Bakawan, mineral traits, and care.
              </p>
            </a>

            <a
              href={getCanonicalUrl('/blog/narmadeshwar-shivling-puja-vidhi-at-home')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/narmadeshwar-shivling-puja-vidhi-at-home');
              }}
              className="p-4 rounded-xl bg-[#FDFCF9] border border-stone-200 hover:border-[#C5A059] hover:shadow-xs transition-all cursor-pointer group block"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] transition-colors mb-1">
                Daily Puja Vidhi at Home →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Learn step-by-step Abhishek sequence, auspicious mantras, and correct Jaladhari direction.
              </p>
            </a>

            <a
              href={getCanonicalUrl('/blog/how-to-identify-original-narmadeshwar-shivling')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/how-to-identify-original-narmadeshwar-shivling');
              }}
              className="p-4 rounded-xl bg-[#FDFCF9] border border-stone-200 hover:border-[#C5A059] hover:shadow-xs transition-all cursor-pointer group block"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] transition-colors mb-1">
                How to Identify Original Stones →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                7 things to check: photos, weight, dimensions, Jaladhari fit &amp; seller transparency.
              </p>
            </a>

            <a
              href={getCanonicalUrl('/blog/narmadeshwar-shivling-size-for-home')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/narmadeshwar-shivling-size-for-home');
              }}
              className="p-4 rounded-xl bg-[#FDFCF9] border border-stone-200 hover:border-[#C5A059] hover:shadow-xs transition-all cursor-pointer group block"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] transition-colors mb-1">
                Narmadeshwar Shivling from Bakawan Sizes →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Understanding home mandir dimensions, Jaladhari proportions, and daily care.
              </p>
            </a>
          </div>

          <div className="mt-6 pt-6 border-t border-stone-100">
            <AuthorTrustCard />
          </div>
        </div>
      </section>

      {/* Related Products Internal Linking Section */}
      {(() => {
        const sameCategory = products.filter(
          (p) => p.id !== product.id && p.category === product.category
        );
        const fallbackOthers = products.filter(
          (p) => p.id !== product.id && p.category !== product.category
        );
        const relatedProducts = [...sameCategory, ...fallbackOthers].slice(0, 4);
        if (relatedProducts.length === 0) return null;
        return (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#8B6508] tracking-wider">
                  Explore More Natural Stones
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                  Related Narmadeshwar Shivlings
                </h2>
              </div>
              <a
                href={getCanonicalUrl('/products')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/products');
                }}
                className="text-xs font-bold text-[#8B6508] hover:underline flex items-center gap-1 shrink-0"
              >
                <span>View All 38 Products</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} hideTitle={false} />
              ))}
            </div>
          </section>
        );
      })()}

      {/* Customer Reviews Section */}
      <CustomerReviewsSection />

      {/* Full-screen Image Zoom Lightbox Modal */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full-size view of ${product.name}`}
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#C5A059]/40"
          >
            <div className="px-4 py-3 bg-[#FCFAF7] border-b border-stone-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-serif font-bold text-sm sm:text-base text-[#1A1A1A] truncate">
                  {product.name} (#{pieceNumber})
                </p>
                <p className="text-xs text-stone-600">
                  {product.size} • {product.weight}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Close image zoom modal"
                className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#F3EFE9] p-4 sm:p-6 flex items-center justify-center max-h-[80vh]">
              <img
                src={selectedImage}
                alt={
                  product.id === 'product-11'
                    ? '4 Inch Akhand Narmadeshwar Shivling made from natural Narmada River stone from Bakawan, Madhya Pradesh.'
                    : product.imageAlt ||
                      `${product.name} (#${pieceNumber}) - ${productType} (${product.size}, ${product.weight}) from Bakawan`
                }
                width={600}
                height={600}
                className="max-h-[70vh] max-w-full w-auto h-auto object-contain rounded-lg"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
