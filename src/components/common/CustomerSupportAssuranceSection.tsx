import React from 'react';
import { MessageCircle, PackageCheck, Phone, ShieldCheck, Video } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { trackWhatsAppConversion } from '../../utils/whatsapp';

interface CustomerSupportAssuranceSectionProps {
  variant?: 'ivory' | 'dark';
  className?: string;
}

const WHATSAPP_SUPPORT_URL = 'https://wa.me/919301531448';

export const CustomerSupportAssuranceSection: React.FC<CustomerSupportAssuranceSectionProps> = ({
  variant = 'ivory',
  className = '',
}) => {
  const isDark = variant === 'dark';

  const assurancePoints = [
    {
      icon: PackageCheck,
      title: 'सुरक्षित काष्ठ बॉक्स पैकिंग · Safe Wooden Box Packing',
      detail:
        'हर नर्मदेश्वर शिवलिंग को मजबूत लकड़ी के बॉक्स और मल्टी-लेयर फोम कुशनिंग में पैक कर भेजा जाता है।',
    },
    {
      icon: ShieldCheck,
      title: '24 घंटे में पारगमन सहायता · 24-Hour Transit Support',
      detail:
        'डिलीवरी के 24 घंटे के भीतर अनबॉक्सिंग वीडियो व स्पष्ट फोटो साझा करने पर पारगमन क्षति में त्वरित समाधान प्रदान किया जाता है।',
    },
    {
      icon: Video,
      title: 'स्थापना एवं सेवा मार्गदर्शन · Setup & Puja Guidance',
      detail:
        'जलाधारी स्थापना, दिशा व दैनिक पूजा देखरेख के लिए प्रेषण के बाद भी व्हाट्सएप पर सीधी सहायता उपलब्ध है।',
    },
  ];

  return (
    <section
      id="customer-support-assurance"
      aria-labelledby="customer-support-assurance-heading"
      className={`${
        isDark
          ? 'bg-[#151515] text-white border-t border-[#C5A059]/30 py-12 sm:py-16'
          : 'bg-[#FCFAF7] text-[#1A1A1A] border-b border-[#C5A059]/25 py-14 sm:py-20'
      } ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Editorial Heading, Hindi Customer Support Copy & Primary WhatsApp CTA */}
          <div className="lg:col-span-7 space-y-5">
            <p
              className={`text-[11px] font-bold uppercase tracking-[0.18em] ${
                isDark ? 'text-[#C5A059]' : 'text-[#8B6508]'
              }`}
            >
              Bakawan Craftsmanship Guarantee · बिक्री पश्चात सेवा एवं भरोसा
            </p>

            <h2
              id="customer-support-assurance-heading"
              className={`text-2xl sm:text-4xl font-serif font-bold tracking-tight text-balance ${
                isDark ? 'text-white' : 'text-[#1A1A1A]'
              }`}
            >
              Customer Support &amp; After-Sales Assurance
            </h2>

            <div
              lang="hi"
              className={`space-y-3 py-4 border-y text-sm sm:text-base leading-relaxed ${
                isDark
                  ? 'border-[#C5A059]/25 text-stone-200'
                  : 'border-[#C5A059]/30 text-[#2D2D2D]'
              }`}
            >
              <p className="font-medium">
                हमारा संबंध केवल शिवलिंग भेजने तक सीमित नहीं है — ऑर्डर की पुष्टि से लेकर आपके गृह मंदिर में सुरक्षित स्थापना तक हम सदैव आपके साथ हैं। यदि डिलीवरी के दौरान किसी भी प्रकार की सहायता, पैकिंग संबंधी जानकारी, जलाधारी सेटअप या पूजा-देखरेख से जुड़ा कोई भी प्रश्न हो, तो आप सीधे संस्थापक{' '}
                <strong className={isDark ? 'text-[#C5A059]' : 'text-[#1A1A1A]'}>
                  {BUSINESS_CONFIG.ownerName}
                </strong>{' '}
                व बकावां टीम से व्हाट्सएप पर संपर्क कर सकते हैं।
              </p>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                कृपया पार्सल खोलते समय निरंतर अनबॉक्सिंग वीडियो अवश्य बनाएं। पारगमन में किसी भी क्षति या गलत उत्पाद की स्थिति में डिलीवरी के 24 घंटे के भीतर संपर्क करने पर त्वरित समाधान एवं प्रतिस्थापन सहायता प्रदान की जाती है।
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <a
                href={WHATSAPP_SUPPORT_URL}
                onClick={() => trackWhatsAppConversion()}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 py-3.5 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-sm sm:text-base shadow-md transition-colors inline-flex items-center justify-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>WhatsApp पर सहायता प्राप्त करें</span>
              </a>

              <a
                href={`tel:${BUSINESS_CONFIG.phoneNumber}`}
                className={`min-h-[48px] px-5 py-3 rounded-xl border font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059] ${
                  isDark
                    ? 'border-[#C5A059]/45 text-stone-200 hover:bg-[#1E1E1E] hover:text-white'
                    : 'border-[#1A1A1A]/20 text-[#1A1A1A] hover:bg-[#F3EFE9]'
                }`}
              >
                <Phone className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#C5A059]' : 'text-[#8B6508]'}`} />
                <span className="tabular-nums">{BUSINESS_CONFIG.phoneDisplay}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Single-Elevation Black & Gold Assurance Panel */}
          <div
            className={`lg:col-span-5 rounded-2xl border p-6 sm:p-7 divide-y ${
              isDark
                ? 'bg-[#1A1A1A] text-white border-[#C5A059]/40 divide-[#C5A059]/20'
                : 'bg-[#1A1A1A] text-white border-[#C5A059]/50 divide-[#C5A059]/20 shadow-lg'
            }`}
          >
            {assurancePoints.map((point) => {
              const Icon = point.icon;
              return (
                <div key={point.title} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#C5A059]/15 border border-[#C5A059]/35 flex items-center justify-center text-[#C5A059] shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-serif font-bold text-[#FCFAF7]">
                      {point.title}
                    </h3>
                    <p lang="hi" className="text-xs sm:text-[13px] text-stone-300 leading-relaxed">
                      {point.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
