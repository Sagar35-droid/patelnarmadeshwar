import React from 'react';
import { useRouter } from '../../context/RouterContext';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { getCanonicalUrl } from '../../config/seoConfig';
import { getGeneralWhatsAppLink, trackWhatsAppConversion } from '../../utils/whatsapp';
import { MessageCircle, Phone, Mail, MapPin, Clock, ShieldCheck, HeartHandshake } from 'lucide-react';

export const Footer: React.FC = () => {
  const { navigate } = useRouter();
  const whatsappUrl = getGeneralWhatsAppLink();

  return (
    <footer className="bg-[#1A1A1A] text-[#F3EFE9] pt-16 pb-8 border-t-2 border-[#C5A059]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-12 border-b border-stone-800">
          
          {/* Column 1: Brand Info */}
          <div className="space-y-4">
            <a
              href={getCanonicalUrl('/')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-block bg-black rounded-xl border border-[#C5A059]/45 p-2 shadow-md hover:border-[#C5A059] transition-colors"
              aria-label={`${BUSINESS_CONFIG.name} Home`}
            >
              <picture>
                <source srcSet="/assets/logo-authentic-narmadeshwar.webp" type="image/webp" />
                <img
                  src="/assets/aistudio/Authentic_Narmadeshwar_Shivling_Emblem_db3ef52f.png"
                  alt="Authentic Narmadeshwar Natural Narmada Shivling Logo"
                  width={192}
                  height={128}
                  loading="lazy"
                  decoding="async"
                  className="w-44 sm:w-48 h-auto object-contain block"
                />
              </picture>
            </a>

            <p className="text-xs text-stone-400 leading-relaxed">
              {BUSINESS_CONFIG.taglineHindi}
            </p>
            <p className="text-xs text-stone-400 leading-relaxed">
              बकावां (मध्य प्रदेश) स्थित नर्मदा नदी के पावन तट से प्राप्त प्रामाणिक, प्राकृतिक नर्मदेश्वर शिवलिंग के प्रमुख विक्रेता।
            </p>

            <div className="bg-[#242424] border border-[#C5A059]/25 rounded-xl p-3.5 space-y-1.5 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5A059]">
                Owner Information
              </p>
              <p className="text-stone-200">
                <span className="text-stone-400">Owner:</span>{' '}
                <strong className="text-white">{BUSINESS_CONFIG.ownerName}</strong>
              </p>
              <p className="text-stone-200">
                <span className="text-stone-400">Business:</span>{' '}
                <span>{BUSINESS_CONFIG.name}</span>
              </p>
              <p className="text-stone-200">
                <span className="text-stone-400">Location:</span>{' '}
                <span>Bakawan, Madhya Pradesh, India</span>
              </p>
              <p className="text-stone-200">
                <span className="text-stone-400">Phone:</span>{' '}
                <a
                  href="tel:+919301531448"
                  className="text-[#C5A059] font-semibold hover:underline"
                >
                  +91 9301531448
                </a>
              </p>
              <p className="text-stone-200">
                <span className="text-stone-400">WhatsApp:</span>{' '}
                <a
                  href="https://wa.me/919301531448"
                  onClick={() => trackWhatsAppConversion()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#25D366] font-semibold hover:underline"
                >
                  wa.me/919301531448
                </a>
              </p>
            </div>

            <div className="pt-1">
              <a
                href={whatsappUrl}
                onClick={() => trackWhatsAppConversion()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-md transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp पर संपर्क करें</span>
              </a>
            </div>
          </div>

          {/* Column 2: Explore & Customer Care */}
          <div>
            <p className="text-xs font-bold text-[#C5A059] uppercase tracking-widest mb-4 border-b border-[#C5A059]/20 pb-2">
              Explore & Support
            </p>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href={getCanonicalUrl('/')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Home (मुख्य पृष्ठ)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/about')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/about');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  About Narmadeshwar Shivling (जानकारी)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/products')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/products');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Products Collection (शिवलिंग संग्रह)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/customer-reviews')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/customer-reviews');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 font-semibold block"
                >
                  Customer Reviews &amp; Videos
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/blog')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/blog');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 font-semibold block"
                >
                  Sacred Guides & Blog (ज्ञान व गाइड)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/enquiry')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/enquiry');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Product Enquiry (पूछताछ)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/faq')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/faq');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 font-semibold block"
                >
                  Frequently Asked Questions (FAQ)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/contact')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contact');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Contact Us (संपर्क करें)
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Transparent Policies */}
          <div>
            <p className="text-xs font-bold text-[#C5A059] uppercase tracking-widest mb-4 border-b border-[#C5A059]/20 pb-2">
              Policies / नीतियां
            </p>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href={getCanonicalUrl('/shipping-policy')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/shipping-policy');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Shipping Policy (शिपिंग नीति)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/return-policy')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/return-policy');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Return & Replacement Policy (वापसी नीति)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/cancellation-policy')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/cancellation-policy');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Cancellation Policy (रद्दीकरण नीति)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/privacy-policy')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/privacy-policy');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Privacy Policy (गोपनीयता नीति)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/terms-and-conditions')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/terms-and-conditions');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Terms & Conditions (नियम एवं शर्तें)
                </a>
              </li>
              <li>
                <a
                  href={getCanonicalUrl('/disclaimer')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/disclaimer');
                  }}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-stone-300 block"
                >
                  Disclaimer (अस्वीकरण)
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Details */}
          <div>
            <p className="text-xs font-bold text-[#C5A059] uppercase tracking-widest mb-4 border-b border-[#C5A059]/20 pb-2">
              Contact & Address / संपर्क
            </p>
            <ul className="space-y-3 text-xs text-stone-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                <span>
                  Village {BUSINESS_CONFIG.address.village || 'Bakawan'}, Tehsil {BUSINESS_CONFIG.address.tehsil || 'Barwaha'}, District {BUSINESS_CONFIG.address.district || 'Khargone'}, {BUSINESS_CONFIG.address.state} - {BUSINESS_CONFIG.address.pincode}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C5A059] shrink-0" />
                <a href={`tel:${BUSINESS_CONFIG.phoneNumber}`} className="hover:text-white">
                  {BUSINESS_CONFIG.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <a href={whatsappUrl} onClick={() => trackWhatsAppConversion()} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  {BUSINESS_CONFIG.whatsappDisplay} (WhatsApp)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span>{BUSINESS_CONFIG.email}</span>
              </li>
              <li className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-medium text-stone-200">{BUSINESS_CONFIG.businessHours.days}</span>
                  <span className="text-stone-400">{BUSINESS_CONFIG.businessHours.hours}</span>
                </div>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar & Copyright matching HTML Design */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs tracking-wider text-stone-400 gap-4">
          <div className="flex flex-wrap gap-4 items-center">
            <span>© 2026 {BUSINESS_CONFIG.name.toUpperCase()}</span>
            <span className="w-1 h-1 bg-[#C5A059] rounded-full hidden sm:inline-block"></span>
            <span>BAKAWAN, MADHYA PRADESH</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-[#C5A059] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" /> FREE DELIVERY
            </span>
            <span className="w-1 h-1 bg-[#C5A059] rounded-full"></span>
            <span>100% NATURAL</span>
            <span className="w-1 h-1 bg-[#C5A059] rounded-full"></span>
            <span className="text-[#C5A059] font-medium tracking-normal">Serving Devotees with Natural Narmadeshwar Shivling</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
