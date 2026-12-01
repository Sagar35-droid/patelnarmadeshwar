import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { getGeneralWhatsAppLink, trackWhatsAppConversion } from '../../utils/whatsapp';
import { MessageCircle, ArrowRight, ShieldCheck, Gem, PackageCheck, Globe2 } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { navigate } = useRouter();
  const [heroImgError, setHeroImgError] = useState(false);
  const whatsappUrl = getGeneralWhatsAppLink('Namaste! Mujhe Original Narmadeshwar Shivling ke baare mein jankari chahiye.');

  const trustHighlights = [
    {
      icon: Gem,
      title: 'Natural Narmada River Stone',
      hindi: 'प्राकृतिक नर्मदा नदी पाषाण',
      desc: 'Naturally formed river stones sourced directly from the sacred Narmada River'
    },
    {
      icon: ShieldCheck,
      title: 'Carefully Selected Products',
      hindi: 'सावधानीपूर्वक चयनित उत्पाद',
      desc: 'Individually inspected for natural shape, balanced proportions & markings'
    },
    {
      icon: PackageCheck,
      title: 'Secure Wooden Box Packaging',
      hindi: 'सुरक्षित काष्ठ बॉक्स पैकेजिंग',
      desc: 'Multi-layer protective foam & cloth cushioning inside sturdy wooden crates'
    },
    {
      icon: Globe2,
      title: 'Free Delivery Across India & Worldwide',
      hindi: 'भारत एवं विश्वव्यापी निशुल्क डिलीवरी',
      desc: 'Free Delivery with reliable doorstep dispatch across India & supported global destinations'
    }
  ];

  return (
    <section className="relative overflow-hidden bg-[#FCFAF7] pt-8 pb-14 sm:pt-12 sm:pb-18 border-b border-[#C5A059]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Provenance Metadata Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-8 border-b border-[#C5A059]/20 text-xs text-stone-600">
          <p className="font-semibold text-[#1A1A1A] tracking-wide">
            Origin: Village Bakawan, Tehsil Barwaha, Madhya Pradesh · Pin 451113
          </p>
          <p className="font-serif font-semibold text-[#8B6508] tracking-wide">
            {BUSINESS_CONFIG.name} · Founder: {BUSINESS_CONFIG.ownerName} ·{' '}
            <a href={`tel:${BUSINESS_CONFIG.phoneNumber}`} className="hover:underline tabular-nums">
              {BUSINESS_CONFIG.phoneDisplay}
            </a>
          </p>
        </div>

        {/* 12-Column Editorial Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Content */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5 text-left">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B6508]">
              हर हर महादेव · बकावां मूल प्रामाणिक संग्रह
            </p>

            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#1A1A1A] leading-[1.14] tracking-tight text-balance max-w-2xl">
              Original &amp; Natural Narmadeshwar Shivling from the Narmada River
            </h1>

            <p className="text-base sm:text-xl font-serif text-[#8B6508] font-medium max-w-2xl leading-relaxed">
              Authentic Natural Narmada River Stone Shivling &amp; Narmadeshwar Shivling with Jaladhari sets, carefully selected by Keshrilal Patel in Bakawan, Madhya Pradesh.
            </p>

            <p className="text-stone-600 text-xs sm:text-sm max-w-2xl leading-relaxed">
              माँ नर्मदा के पावन प्रवाह से प्राप्त बकावां (बकावा) के असली व प्राकृतिक नर्मदेश्वर शिवलिंग, जिन पर प्राकृतिक जनेऊ एवं तिलक रेखाएं सुशोभित हैं। प्रत्येक शिवलिंग का सटीक आकार, ग्राम में वजन और जलाधारी माप स्पष्ट रूप से अंकित है।
            </p>

            {/* Primary CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="bg-[#1A1A1A] text-white px-7 py-4 rounded-xl font-bold shadow-md hover:bg-black transition-all flex items-center justify-center gap-2 cursor-pointer border border-[#C5A059]/45 group whitespace-nowrap shrink-0"
              >
                <span>Shop Shivlings</span>
                <ArrowRight className="w-4 h-4 text-[#C5A059] group-hover:translate-x-0.5 transition-transform" />
              </button>

              <a
                href={whatsappUrl}
                onClick={() => trackWhatsAppConversion()}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] text-white hover:bg-[#128C7E] px-7 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-5 h-5 fill-white shrink-0" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>

            <p className="text-xs text-stone-600 pt-1">
              38 inspected pieces ready · Live video preview before dispatch · Payment options discussed directly via WhatsApp
            </p>
          </div>

          {/* Right Framed Showcase Visual */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[390px] rounded-2xl overflow-hidden bg-[#1A1A1A] border border-[#C5A059]/45 shadow-lg">
              {!heroImgError ? (
                <img
                  src="/images/showcase/hero-shivling.jpg"
                  alt="Original and Natural Narmadeshwar Shivling with stone Jaladhari from Bakawan, Madhya Pradesh"
                  width={800}
                  height={600}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover block"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#242424] to-[#111111]">
                  <Gem className="w-10 h-10 text-[#C5A059] mb-3" />
                  <p className="font-serif text-lg font-bold text-[#F3EFE9]">
                    Authentic Narmadeshwar Shivling
                  </p>
                  <p className="text-xs text-stone-400 mt-1">
                    Bakawan, Barwaha, Madhya Pradesh
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#C5A059] font-bold">
                  Bakawan Artisan Selection
                </p>
                <p className="font-serif text-sm sm:text-base font-semibold text-white mt-0.5">
                  Natural Narmada Quartzite with Stone Jaladhari
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4 Verified Trust Highlights Row */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
          {trustHighlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white p-5 rounded-2xl border border-[#C5A059]/25 hover:border-[#C5A059] transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F3EFE9] border border-[#C5A059]/30 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-[#8B6508]" />
                </div>
                <p className="font-serif font-bold text-sm text-[#1A1A1A] leading-snug">
                  {item.title}
                </p>
                <p className="text-[11px] text-[#8B6508] font-medium mt-0.5 mb-1.5">
                  {item.hindi}
                </p>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
