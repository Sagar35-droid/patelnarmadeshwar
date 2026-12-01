import React from 'react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { useRouter } from '../../context/RouterContext';
import { getCanonicalUrl } from '../../config/seoConfig';
import { getGeneralWhatsAppLink, trackWhatsAppConversion } from '../../utils/whatsapp';
import { ShieldCheck, MapPin, Phone, MessageCircle, Sparkles } from 'lucide-react';

interface AuthorTrustCardProps {
  category?: string;
  className?: string;
  variant?: 'light' | 'dark';
}

export const AuthorTrustCard: React.FC<AuthorTrustCardProps> = ({
  category,
  className = '',
  variant = 'light'
}) => {
  const { navigate } = useRouter();
  const isDark = variant === 'dark';
  const whatsappUrl = getGeneralWhatsAppLink(
    'Namaste! Mujhe Authentic Narmadeshwar Shivling ki authentic jankari aur guidance chahiye.'
  );

  return (
    <div
      className={`${
        isDark
          ? 'bg-[#242424] border border-[#C5A059]/30 text-[#EAE4D7]'
          : 'bg-[#FCFAF7] border-2 border-[#C5A059]/30'
      } rounded-2xl p-5 sm:p-7 shadow-sm ${className}`}
    >
      <div
        className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-4 border-b ${
          isDark ? 'border-[#C5A059]/20' : 'border-[#C5A059]/20'
        }`}
      >
        <div
          className={`w-14 h-14 rounded-2xl ${
            isDark
              ? 'bg-black border border-[#C5A059]/60'
              : 'bg-black border-2 border-[#C5A059]'
          } flex items-center justify-center overflow-hidden p-1 shadow-md shrink-0`}
        >
          <img
            src="/favicon-192x192.png"
            alt="Authentic Narmadeshwar Natural Narmada Shivling Logo"
            width={56}
            height={56}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3
              className={`text-base sm:text-lg font-serif font-bold ${
                isDark ? 'text-[#F5F2EB]' : 'text-[#1A1A1A]'
              }`}
            >
              {BUSINESS_CONFIG.name}
            </h3>
            {isDark ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C5A059]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                {BUSINESS_CONFIG.ownerRole || 'Founder & Owner'}: {BUSINESS_CONFIG.ownerName}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-[#C5A059]/15 text-[#8C6B2D] px-2.5 py-0.5 rounded-full border border-[#C5A059]/40">
                <ShieldCheck className="w-3 h-3 text-[#C5A059]" />{' '}
                {BUSINESS_CONFIG.ownerRole || 'Founder & Owner'}: {BUSINESS_CONFIG.ownerName}
              </span>
            )}
          </div>
          <p
            className={`text-xs flex items-center gap-1.5 pt-0.5 flex-wrap ${
              isDark ? 'text-stone-300' : 'text-stone-600'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
            <span>
              Village {BUSINESS_CONFIG.address.village || 'Bakawan'}, Tehsil{' '}
              {BUSINESS_CONFIG.address.tehsil || 'Barwaha'}, Khargone, Madhya Pradesh, India
            </span>
          </p>
        </div>
      </div>

      <div
        className={`py-4 space-y-2.5 text-xs leading-relaxed ${
          isDark ? 'text-[#EAE4D7]' : 'text-stone-700'
        }`}
      >
        <p>
          यह मार्गदर्शिका <strong className={isDark ? 'text-[#F5F2EB]' : ''}>{BUSINESS_CONFIG.name}</strong> (
          {BUSINESS_CONFIG.ownerName}) द्वारा बकावां, मध्य प्रदेश से प्रकाशित की गई है। हम पवित्र नर्मदा नदी से प्राप्त प्राकृतिक स्वयंभू शिवलिंगों की पारदर्शी और पारंपरिक जानकारी साझा करने हेतु समर्पित हैं।
        </p>
        <p className={isDark ? 'text-stone-300' : 'text-stone-600'}>
          {category ? `Published under ${category} with ` : 'Published with '}transparent heritage
          details, natural stone characteristics (Janeyu, Tilak, Surya Rekha), and traditional puja guidance.
        </p>
      </div>

      <div className="pt-3 border-t border-[#C5A059]/15 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div
          className={`flex items-center gap-4 font-medium ${
            isDark ? 'text-stone-300' : 'text-stone-600'
          }`}
        >
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" /> Natural Narmada River Stone
          </span>
          <span>•</span>
          <a
            href={`tel:${BUSINESS_CONFIG.phoneNumber}`}
            className={`flex items-center gap-1 ${
              isDark ? 'hover:text-[#C5A059]' : 'hover:text-[#8B6508]'
            }`}
          >
            <Phone className="w-3.5 h-3.5 text-[#C5A059]" /> {BUSINESS_CONFIG.phoneDisplay}
          </a>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={whatsappUrl}
            onClick={() => trackWhatsAppConversion()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-lg text-xs transition-all shadow-xs"
          >
            <MessageCircle className="w-3.5 h-3.5 fill-white" />
            <span>Ask Us Directly</span>
          </a>
          <a
            href={getCanonicalUrl('/about')}
            onClick={(e) => {
              e.preventDefault();
              navigate('/about');
            }}
            className={`inline-flex items-center gap-1 px-3.5 py-1.5 font-bold rounded-lg text-xs transition-all cursor-pointer shadow-xs ${
              isDark
                ? 'bg-[#1A1A1A] hover:bg-[#C5A059] text-[#F5F2EB] hover:text-[#1A1A1A] border border-[#C5A059]/40'
                : 'bg-[#1A1A1A] hover:bg-black text-white'
            }`}
          >
            <span>About Bakawan</span>
          </a>
        </div>
      </div>
    </div>
  );
};
