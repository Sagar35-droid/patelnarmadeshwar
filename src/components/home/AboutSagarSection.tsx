import React from 'react';
import { MapPin, Sparkles, MessageCircle, PackageCheck, UserCheck, ArrowRight, Phone } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { getCanonicalUrl } from '../../config/seoConfig';
import { getGeneralWhatsAppLink, trackWhatsAppConversion } from '../../utils/whatsapp';

export const AboutFounderSection: React.FC = () => {
  const { navigate } = useRouter();
  const whatsappUrl = getGeneralWhatsAppLink('Namaste Keshrilal ji, mujhe Authentic Narmadeshwar Shivling ke baare mein jankari chahiye.');

  const infoCards = [
    {
      id: 'about-card-bakawan',
      icon: MapPin,
      title: 'Bakawan, Madhya Pradesh',
      titleHindi: 'बकावां, मध्य प्रदेश',
      text: 'Our artisan workshop operates directly from Village Bakawan, Tehsil Barwaha, District Khargone (451113), the historic centre of Narmadeshwar Shivling craft.'
    },
    {
      id: 'about-card-natural-stone',
      icon: Sparkles,
      title: 'Genuine River Quartzite',
      titleHindi: 'प्राकृतिक नदी पाषाण',
      text: 'Every Shivling is a solid, un-cast river stone naturally smoothed by Maa Narmada water flow with authentic Janeyu, Tilak, and mineral patterns.'
    },
    {
      id: 'about-card-wooden-packaging',
      icon: PackageCheck,
      title: 'Free Delivery & Wooden Crates',
      titleHindi: 'निशुल्क डिलीवरी व काष्ठ बॉक्स पैकिंग',
      text: 'Free Delivery in reinforced wooden crates with thick foam cushioning and cotton cloth so heavy stone sets reach devotees undamaged.'
    },
    {
      id: 'about-card-direct-guidance',
      icon: MessageCircle,
      title: 'Personal WhatsApp Consultation',
      titleHindi: 'व्हाट्सएप पर प्रत्यक्ष मार्गदर्शन',
      text: 'Discuss payment options (UPI, bank transfer, or supported PIN-code delivery), watch a live video of your exact stone, and confirm delivery before dispatch.'
    }
  ];

  return (
    <section id="about-authentic-narmadeshwar" className="py-16 sm:py-20 bg-white border-t border-[#C5A059]/20 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B6508]">
            संस्थापक परिचय एवं परंपरा · Meet the Founder
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#1A1A1A] tracking-tight text-balance">
            About the Founder &amp; Bakawan Heritage
          </h2>
          <p className="text-[#8B6508] text-base sm:text-lg font-serif font-semibold">
            {BUSINESS_CONFIG.ownerName} — {BUSINESS_CONFIG.name}, बकावां (मध्य प्रदेश)
          </p>
        </div>

        {/* Founder Identity Card + Narrative */}
        <div className="max-w-4xl mx-auto space-y-6 text-stone-700 text-sm sm:text-base leading-relaxed">
          <div className="bg-[#1A1A1A] text-white border border-[#C5A059]/45 rounded-2xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/45 text-[#C5A059] flex items-center justify-center shrink-0">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#C5A059] font-bold">
                  {BUSINESS_CONFIG.ownerRole}
                </p>
                <h3 className="text-lg sm:text-xl font-serif font-bold text-white">
                  {BUSINESS_CONFIG.ownerName}
                </h3>
                <p className="text-xs text-stone-300 mt-0.5">
                  {BUSINESS_CONFIG.name} · Village Bakawan, Barwaha, Khargone (MP 451113)
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              <a
                href={`tel:${BUSINESS_CONFIG.phoneNumber}`}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#1A1A1A] bg-[#C5A059] hover:bg-[#d4b06a] px-4 py-2 rounded-xl transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{BUSINESS_CONFIG.phoneDisplay}</span>
              </a>
              <span className="text-[11px] text-stone-400">
                Direct Owner Support · English &amp; Hindi
              </span>
            </div>
          </div>

          <p>
            <strong>Authentic Narmadeshwar</strong> was founded by <strong>{BUSINESS_CONFIG.ownerName}</strong> in <strong>Bakawan</strong>, along the sacred Narmada River basin in Khargone district, Madhya Pradesh, India. Every{' '}
            <a
              href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/what-is-narmadeshwar-shivling');
              }}
              className="text-[#8B6508] font-semibold underline underline-offset-4 hover:text-[#5C4205]"
            >
              Narmadeshwar Shivling from Bakawan
            </a>{' '}
            offered through our workshop is collected from natural riverbed stone formations and carefully hand-finished by experienced local craftsmen.
          </p>
          <p>
            Rather than relying on automated checkouts or hidden markups, devotees speak directly with {BUSINESS_CONFIG.ownerName} on WhatsApp ({BUSINESS_CONFIG.whatsappDisplay}). We share live photographs and video previews of the exact piece in stock, verify your mandir space dimensions alongside Jaladhari sizing, and agree personally on convenient payment options and courier timelines before dispatch.
          </p>
        </div>

        {/* 4 Pillar Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-2">
          {infoCards.map((card) => {
            const IconComponent = card.icon;
            return (
              <div
                key={card.id}
                id={card.id}
                className="bg-[#FCFAF7] rounded-2xl p-5 sm:p-6 border border-[#C5A059]/25 flex flex-col justify-between transition-colors hover:border-[#C5A059]"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#F3EFE9] border border-[#C5A059]/30 flex items-center justify-center text-[#8B6508] mb-4">
                    <IconComponent className="w-5 h-5 text-[#8B6508]" />
                  </div>
                  <h3 className="text-base font-serif font-bold text-[#1A1A1A] mb-1 leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#8B6508] font-medium mb-2">
                    {card.titleHindi}
                  </p>
                  <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                    {card.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* WhatsApp Callout & About Page CTA */}
        <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <a
            href={whatsappUrl}
            onClick={() => trackWhatsAppConversion()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs sm:text-sm shadow-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Speak with {BUSINESS_CONFIG.ownerName} on WhatsApp</span>
          </a>
          <a
            href={getCanonicalUrl('/about')}
            onClick={(e) => {
              e.preventDefault();
              navigate('/about');
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1A1A1A] hover:bg-black text-white font-bold text-xs sm:text-sm shadow-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Read Full Bakawan Heritage</span>
            <ArrowRight className="w-4 h-4 text-[#C5A059]" />
          </a>
        </div>
      </div>
    </section>
  );
};

// Backward-compatible named export
export const AboutSagarSection = AboutFounderSection;
