import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { useCart } from '../../context/CartContext';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { getCanonicalUrl } from '../../config/seoConfig';
import { trackWhatsAppConversion } from '../../utils/whatsapp';
import { Menu, X, Phone, MapPin, MessageCircle, ShoppingBag } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentPath, navigate } = useRouter();
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Products', path: '/products' },
    { name: 'Guides', path: '/blog' },
    { name: 'Enquiry', path: '/enquiry' },
    { name: 'Contact', path: '/contact' },
  ];

  const handleNavClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#C5A059]/25 shadow-xs">
      {/* Top Announcement Bar */}
      <div className="bg-[#1A1A1A] text-[#F3EFE9] text-[11px] py-1.5 px-4 font-medium border-b border-[#C5A059]/30">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="tracking-wide text-[#F3EFE9] truncate">
              {BUSINESS_CONFIG.announcementText}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-5 text-[#F3EFE9] shrink-0">
            <span className="flex items-center gap-1.5 text-stone-300 whitespace-nowrap">
              <MapPin className="w-3 h-3 text-[#C5A059]" /> Bakawan, MP
            </span>
            <a
              href={`tel:${BUSINESS_CONFIG.phoneNumber}`}
              className="flex items-center gap-1.5 text-[#C5A059] hover:text-white transition-colors whitespace-nowrap font-semibold tabular-nums"
            >
              <Phone className="w-3 h-3 text-[#C5A059]" /> {BUSINESS_CONFIG.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-20">
          {/* Logo & Brand Name */}
          <a
            href={getCanonicalUrl('/')}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
            aria-label={`${BUSINESS_CONFIG.name} Home`}
          >
            <div className="bg-black rounded-xl border border-[#C5A059]/60 p-1 shadow-sm group-hover:border-[#C5A059] transition-colors shrink-0">
              <picture>
                <source srcSet="/assets/logo-authentic-narmadeshwar.webp" type="image/webp" />
                <img
                  src="/assets/aistudio/Authentic_Narmadeshwar_Shivling_Emblem_db3ef52f.png"
                  alt="Authentic Narmadeshwar Natural Narmada Shivling Logo"
                  width={84}
                  height={56}
                  fetchPriority="high"
                  decoding="async"
                  className="h-12 sm:h-14 w-auto object-contain block"
                />
              </picture>
            </div>
            <div className="hidden sm:block md:hidden lg:block">
              <span className="text-lg xl:text-xl font-serif font-bold tracking-tight text-[#1A1A1A] block group-hover:text-[#8B6508] transition-colors leading-none whitespace-nowrap">
                {BUSINESS_CONFIG.name}
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium uppercase tracking-widest">
            {navLinks.map((link) => {
              const isActive =
                link.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(link.path);

              return (
                <a
                  key={link.path}
                  href={getCanonicalUrl(link.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.path);
                  }}
                  className={`py-1 text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#8B6508] border-b-2 border-[#C5A059]'
                      : 'text-[#2D2D2D] hover:text-[#8B6508]'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Right Action Buttons (Cart + WhatsApp Order) */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <a
              href={getCanonicalUrl('/cart')}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/cart');
              }}
              aria-label={`Shopping Cart (${totalItems} items)`}
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C5A059]/45 bg-[#FCFAF7] hover:bg-[#F3EFE9] text-[#1A1A1A] transition-colors text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-[#8B6508]" />
              <span>Cart</span>
              {totalItems > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#1A1A1A] text-[#C5A059] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              )}
            </a>

            <a
              href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent('Namaste, mujhe Authentic Narmadeshwar Shivling order karna hai.')}`}
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white transition-colors text-xs font-bold shadow-xs whitespace-nowrap shrink-0"
              title="Chat & Order on WhatsApp"
            >
              <MessageCircle className="w-4 h-4 fill-white shrink-0" />
              <span>WhatsApp Order</span>
            </a>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            <a
              href={getCanonicalUrl('/cart')}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/cart');
              }}
              aria-label={`Shopping Cart (${totalItems} items)`}
              className="relative p-2.5 text-[#1A1A1A] bg-[#F3EFE9] hover:bg-[#C5A059]/20 rounded-xl border border-[#C5A059]/30 flex items-center justify-center"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 text-[#8B6508]" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1A1A1A] text-[#C5A059] text-[10px] font-bold flex items-center justify-center border border-white tabular-nums">
                  {totalItems}
                </span>
              )}
            </a>

            <a
              href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent('Namaste, mujhe Authentic Narmadeshwar Shivling order karna hai.')}`}
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 text-white bg-[#25D366] hover:bg-[#128C7E] rounded-xl shadow-xs flex items-center justify-center"
              title="Order on WhatsApp"
              aria-label="Order on WhatsApp"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
            </a>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 text-[#1A1A1A] hover:bg-[#F3EFE9] rounded-xl transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FCFAF7] border-b border-[#C5A059]/25 px-4 pt-2 pb-6 space-y-2 shadow-xl">
          {navLinks.map((link) => {
            const isActive =
              link.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(link.path);

            return (
              <a
                key={link.path}
                href={getCanonicalUrl(link.path)}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.path);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-between ${
                  isActive
                    ? 'bg-[#1A1A1A] text-[#C5A059] border border-[#C5A059]/40'
                    : 'text-[#2D2D2D] hover:bg-[#F3EFE9]'
                }`}
              >
                <span>{link.name}</span>
                {isActive && <span className="text-[#C5A059] text-[10px]">Current</span>}
              </a>
            );
          })}
          <a
            href={getCanonicalUrl('/cart')}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/cart');
            }}
            className="w-full text-left px-4 py-3 rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-between text-[#2D2D2D] hover:bg-[#F3EFE9]"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#8B6508]" />
              Shopping Cart
            </span>
            <span className="text-[#8B6508] font-bold tabular-nums">({totalItems})</span>
          </a>
        </div>
      )}
    </header>
  );
};
