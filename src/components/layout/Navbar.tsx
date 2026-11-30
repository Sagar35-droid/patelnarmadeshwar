import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { useCart } from '../../context/CartContext';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { trackWhatsAppConversion } from '../../utils/whatsapp';
import { Menu, X, Sparkles, Phone, MapPin, MessageCircle, ShoppingBag } from 'lucide-react';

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
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#C5A059]/20 shadow-xs">
      {/* Top Announcement Bar */}
      <div className="bg-blue-600 text-white text-[11px] py-1.5 px-4 font-medium border-b border-blue-700/30">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-white animate-pulse" />
            <span className="tracking-wide text-white">{BUSINESS_CONFIG.announcementText}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-white">
            <span className="flex items-center gap-1 text-white">
              <MapPin className="w-3 h-3 text-white" /> Bakawan, MP
            </span>
            <a href={`tel:${BUSINESS_CONFIG.phoneNumber}`} className="flex items-center gap-1 text-white hover:underline">
              <Phone className="w-3 h-3 text-white" /> {BUSINESS_CONFIG.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand Name */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
            aria-label={`${BUSINESS_CONFIG.name} Home`}
          >
            <div className="bg-black rounded-xl border border-[#C5A059]/60 p-1 shadow-sm group-hover:border-[#C5A059] transition-all shrink-0">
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
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium uppercase tracking-widest md:ml-6">
            {navLinks.map((link) => {
              const isActive =
                link.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(link.path);

              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.path);
                  }}
                  className={`py-1 text-xs font-semibold transition-all duration-200 cursor-pointer ${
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
          <div className="hidden md:flex items-center gap-2.5">
            <a
              href="/cart"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/cart');
              }}
              aria-label={`Shopping Cart (${totalItems} items)`}
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#C5A059]/40 bg-[#FCFAF7] hover:bg-[#F3EFE9] text-[#1A1A1A] transition-colors text-xs font-bold cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#8B6508]" />
              <span>Cart</span>
              {totalItems > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#1A1A1A] text-[#C5A059] text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </a>

            <a
              href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent('Namaste, mujhe Authentic Narmadeshwar Shivling order karna hai.')}`}
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#128C7E] text-white transition-all text-xs font-bold shadow-xs"
              title="Chat & Order on WhatsApp"
            >
              <MessageCircle className="w-4 h-4 fill-white shrink-0" />
              <span>WhatsApp Order</span>
            </a>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            <a
              href="/cart"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/cart');
              }}
              aria-label={`Shopping Cart (${totalItems} items)`}
              className="relative p-2 text-[#1A1A1A] bg-[#F3EFE9] hover:bg-[#C5A059]/20 rounded-full border border-[#C5A059]/30 flex items-center justify-center"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 text-[#8B6508]" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1A1A1A] text-[#C5A059] text-[10px] font-bold flex items-center justify-center border border-white">
                  {totalItems}
                </span>
              )}
            </a>

            <a
              href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent('Namaste, mujhe Authentic Narmadeshwar Shivling order karna hai.')}`}
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-white bg-[#25D366] hover:bg-[#128C7E] rounded-full shadow-xs flex items-center justify-center"
              title="Order on WhatsApp"
              aria-label="Order on WhatsApp"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
            </a>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#1A1A1A] hover:bg-[#F3EFE9] rounded-lg transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FCFAF7] border-b border-[#C5A059]/20 px-4 pt-2 pb-6 space-y-2 shadow-xl animate-fadeIn">
          {navLinks.map((link) => {
            const isActive =
              link.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(link.path);

            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.path);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-between block ${
                  isActive
                    ? 'bg-[#F3EFE9] text-[#8B6508] border-l-4 border-[#C5A059]'
                    : 'text-[#2D2D2D] hover:bg-[#F3EFE9]'
                }`}
              >
                <span>{link.name}</span>
                {isActive && <span className="text-[#8B6508] text-[10px]">Active</span>}
              </a>
            );
          })}
          <a
            href="/cart"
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
            <span className="text-[#8B6508] font-bold">({totalItems})</span>
          </a>
        </div>
      )}
    </header>
  );
};

