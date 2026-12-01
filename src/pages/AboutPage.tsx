import React, { useEffect } from 'react';
import { updatePageSEO } from '../utils/seo';
import { HINDI_ABOUT_CONTENT } from '../data/hindiAboutContent';
import { useRouter } from '../context/RouterContext';
import { getGeneralWhatsAppLink, trackWhatsAppConversion } from '../utils/whatsapp';
import { BookOpen, Sparkles, CheckCircle2, MessageCircle, MapPin, Landmark, Compass, Video, UserCheck, Phone, ArrowRight } from 'lucide-react';
import { CustomerReviewsSection } from '../components/common/CustomerReviewsSection';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { AuthorTrustCard } from '../components/common/AuthorTrustCard';
import { BUSINESS_CONFIG } from '../config/businessConfig';
import { getCanonicalUrl } from '../config/seoConfig';
import bakawanRiverImg from '../assets/images/bakawan_narmada_river_1786401278415.jpg';
import omkareshwarImg from '../assets/images/omkareshwar_temple_1786396620992.jpg';

export const AboutPage: React.FC = () => {
  const { navigate } = useRouter();

  useEffect(() => {
    updatePageSEO({
      title: 'About Authentic Narmadeshwar | Bakawan Shivling & Heritage, MP',
      description: 'Discover the Bakawan Shivling heritage (बकावा शिवलिंग) along the Narmada River in Barwaha, Khargone, MP. Meet founder Keshrilal Patel and explore natural Shivling & Jaladhari sets.',
      keywords: [
        'Bakawan Shivling',
        'बकावा शिवलिंग',
        'बकावां नर्मदेश्वर शिवलिंग',
        'Original Narmadeshwar Shivling',
        'Natural Narmada Shivling',
        'Narmadeshwar Shivling Jaladhari',
        'Keshrilal Patel Authentic Narmadeshwar'
      ],
      canonicalPath: '/about',
      webPageType: 'AboutPage',
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'About Narmadeshwar Shivling', url: '/about' }
      ]
    });
  }, []);

  const whatsappUrl = getGeneralWhatsAppLink('Namaste! Mujhe Bakawan Narmadeshwar Shivling aur ghar baithe darshan ki jankari chahiye.');

  return (
    <main className="min-h-screen bg-[#FCFAF7] pb-20">
      <Breadcrumbs items={[{ label: 'About Narmadeshwar Shivling', isCurrent: true }]} />
      
      {/* Page Header */}
      <section className="bg-[#1A1A1A] text-white py-16 border-b-2 border-[#C5A059] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2D2D2D] border border-[#C5A059]/40 text-[#C5A059] text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-4 h-4 text-[#C5A059]" />
            <span>संपूर्ण प्रामाणिक जानकारी • बकावां, मध्य प्रदेश</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight text-white">
            बकावां एवं नर्मदेश्वर शिवलिंग की पूरी जानकारी
          </h1>
          <p className="text-[#F3EFE9] text-sm sm:text-base max-w-3xl mx-auto font-light leading-relaxed">
            माँ नर्मदा के पावन जल-प्रवाह से प्राप्त स्वयंभू पाषाण, बकावां की आध्यात्मिक परंपरा एवं प्रामाणिक नर्मदेश्वर शिवलिंग।
          </p>
        </div>
      </section>

      {/* Hero Photo Banner - Bakawan Sacred Narmada River Ghat */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white p-3 sm:p-4 rounded-3xl shadow-xl border border-[#C5A059]/30">
          <div className="relative rounded-2xl overflow-hidden aspect-[21/9] sm:aspect-[24/9] min-h-[220px] group">
            <img
              src={bakawanRiverImg}
              alt="Sacred Narmada River Ghat at Bakawan, Madhya Pradesh"
              width={1200}
              height={450}
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/90 via-black/20 to-transparent flex items-end p-4 sm:p-6 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                <span className="text-xs sm:text-sm font-bold flex items-center gap-1.5 bg-[#1A1A1A]/90 px-3.5 py-1.5 rounded-full border border-[#C5A059]/50 text-[#F3EFE9] shadow-md">
                  <MapPin className="w-4 h-4 text-[#C5A059]" /> बकावां, नर्मदा तट, मध्य प्रदेश
                </span>
                <span className="text-[11px] sm:text-xs text-stone-300 bg-black/60 px-3 py-1 rounded-full backdrop-blur-xs">
                  नर्मदा नदी से स्वयंभू नर्मदेश्वर शिवलिंग प्राप्ति का पावन केंद्र
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Welcome Banner Box */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="bg-[#1A1A1A] text-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/40 shadow-lg text-center space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#C5A059]">
            {HINDI_ABOUT_CONTENT.welcomeMessage.heading}
          </h2>
          <p className="text-stone-300 text-xs sm:text-sm max-w-3xl mx-auto leading-relaxed font-medium">
            {HINDI_ABOUT_CONTENT.welcomeMessage.text}
          </p>
        </div>
      </section>

      {/* Owner & Founder Section */}
      <section id="owner-information" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/30 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#1A1A1A] border border-[#C5A059]/50 text-[#C5A059] flex items-center justify-center shrink-0">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B6508] block">
                  Owner &amp; Founder • संस्थापक परिचय
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                  {BUSINESS_CONFIG.ownerName} — {BUSINESS_CONFIG.name}
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1 rounded-full bg-[#F3EFE9] border border-[#C5A059]/30 text-xs font-semibold text-[#1A1A1A]">
              <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
              Bakawan, Madhya Pradesh, India
            </span>
          </div>

          <div className="space-y-3 text-[#2D2D2D] text-xs sm:text-base leading-relaxed">
            <p>
              <strong>{BUSINESS_CONFIG.name}</strong> is founded and led by{' '}
              <strong>{BUSINESS_CONFIG.ownerName}</strong> in <strong>Village Bakawan, Tehsil Barwaha, District Khargone, Madhya Pradesh (451113)</strong>.
              Situated near Omkareshwar along the sacred Narmada River, Bakawan (popularly searched by devotees as <em>Bakawa Shivling</em> / <em>बकावा शिवलिंग</em>) is India&apos;s historic village dedicated to sourcing and hand-finishing genuine{' '}
              <a
                href={getCanonicalUrl('/products')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/products');
                }}
                className="text-[#8B6508] font-semibold underline underline-offset-4 hover:text-[#5C4205]"
              >
                Original Narmadeshwar Shivlings
              </a>{' '}
              from natural Narmada riverbed stones.
            </p>
            <p>
              Every stone is evaluated individually for natural river-stone density, embedded mineral markings (such as Janeyu, Tilak, and Surya lines), accurate gram/kilogram weight, and separate{' '}
              <a
                href={getCanonicalUrl('/products?category=shivling-jaladhari')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/products?category=shivling-jaladhari');
                }}
                className="text-[#8B6508] font-semibold underline underline-offset-4 hover:text-[#5C4205]"
              >
                Narmadeshwar Shivling Jaladhari
              </a>{' '}
              dimensions. Before cushioned wooden-box dispatch, devotees can inspect their exact chosen piece through live photos or video previews on WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="bg-[#FCFAF7] p-3.5 rounded-xl border border-[#C5A059]/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Owner / Founder</span>
              <span className="text-xs sm:text-sm font-bold text-[#1A1A1A]">{BUSINESS_CONFIG.ownerName}</span>
            </div>
            <div className="bg-[#FCFAF7] p-3.5 rounded-xl border border-[#C5A059]/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Business Name</span>
              <span className="text-xs sm:text-sm font-bold text-[#1A1A1A]">{BUSINESS_CONFIG.name}</span>
            </div>
            <div className="bg-[#FCFAF7] p-3.5 rounded-xl border border-[#C5A059]/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Location</span>
              <span className="text-xs sm:text-sm font-bold text-[#1A1A1A]">Bakawan, MP, India</span>
            </div>
            <div className="bg-[#FCFAF7] p-3.5 rounded-xl border border-[#C5A059]/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Direct Contact</span>
              <a
                href="tel:+919301531448"
                className="text-xs sm:text-sm font-bold text-[#8B6508] hover:underline inline-flex items-center gap-1"
              >
                <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>+91 9301531448</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="https://wa.me/919301531448"
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs shadow-xs transition-all inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Connect with {BUSINESS_CONFIG.ownerName} on WhatsApp</span>
            </a>
            <a
              href="tel:+919301531448"
              className="px-5 py-2.5 rounded-full bg-[#1A1A1A] hover:bg-black text-[#C5A059] border border-[#C5A059]/40 font-bold text-xs shadow-xs transition-all inline-flex items-center gap-2"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 9301531448</span>
            </a>
            <a
              href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/what-is-narmadeshwar-shivling');
              }}
              className="px-5 py-2.5 rounded-full bg-[#F3EFE9] hover:bg-[#EDE4D5] text-[#8B6508] border border-[#C5A059]/40 font-bold text-xs shadow-xs transition-all inline-flex items-center gap-2"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Original Narmadeshwar Shivling Guide</span>
            </a>
          </div>
        </div>
      </section>

      {/* Detailed Content & Omkareshwar Integration */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Section 1: बकावां गांव का ऐतिहासिक और आध्यात्मिक महत्व */}
        {HINDI_ABOUT_CONTENT.sections.slice(0, 1).map((sec) => (
          <div
            key={sec.id}
            id={sec.id}
            className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/20 shadow-sm space-y-4 hover:border-[#C5A059] transition-colors"
          >
            <div className="flex items-center gap-3 border-b border-[#C5A059]/15 pb-3">
              <div className="w-8 h-8 rounded-full bg-[#1A1A1A] text-[#C5A059] border border-[#C5A059]/30 font-bold flex items-center justify-center shrink-0 text-xs font-serif">
                1
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                {sec.title}
              </h2>
            </div>

            <div className="space-y-3 text-[#2D2D2D] text-xs sm:text-base leading-relaxed">
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>
          </div>
        ))}

        {/* Section 2: नर्मदा नदी का आध्यात्मिक महत्व */}
        {HINDI_ABOUT_CONTENT.sections.slice(1, 2).map((sec) => (
          <div
            key={sec.id}
            id={sec.id}
            className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/20 shadow-sm space-y-4 hover:border-[#C5A059] transition-colors"
          >
            <div className="flex items-center gap-3 border-b border-[#C5A059]/15 pb-3">
              <div className="w-8 h-8 rounded-full bg-[#1A1A1A] text-[#C5A059] border border-[#C5A059]/30 font-bold flex items-center justify-center shrink-0 text-xs font-serif">
                2
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                {sec.title}
              </h2>
            </div>

            <div className="space-y-3 text-[#2D2D2D] text-xs sm:text-base leading-relaxed">
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>
          </div>
        ))}

        {/* COMPLETE DEDICATED OMKARESHWAR SECTION (Moved from Home page to About Us) */}
        <div id="omkareshwar-section" className="bg-[#1A1A1A] text-stone-100 p-6 sm:p-10 rounded-3xl border-2 border-[#C5A059] shadow-2xl relative overflow-hidden space-y-8">
          
          {/* Subtle Decorative Background */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2D2D2D] border border-[#C5A059]/40 text-[#C5A059] text-xs font-bold uppercase tracking-wider">
              <Landmark className="w-4 h-4 text-[#C5A059]" />
              <span>पावन ओंकारेश्वर ज्योतिर्लिंग एवं नर्मदा तट</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white tracking-tight">
              ओंकारेश्वर और नर्मदेश्वर शिवलिंग का पावन संबंध
            </h2>
            <p className="text-[#C5A059] text-xs sm:text-sm font-medium">
              भगवान शिव के द्वादश ज्योतिर्लिंगों में से एक - ओंकारेश्वर की पवित्र भूमि
            </p>
          </div>

          {/* Content Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            
            {/* Image Column */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl p-2 bg-[#2D2D2D] border border-[#C5A059]/30 shadow-2xl overflow-hidden group">
                <img
                  src={omkareshwarImg}
                  alt="Omkareshwar Jyotirlinga Temple on Narmada River Ghat, Madhya Pradesh"
                  width={640}
                  height={336}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-72 sm:h-84 object-cover rounded-xl transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/90 via-transparent to-transparent flex items-end p-5">
                  <div className="flex items-center gap-2 text-[#F3EFE9] text-xs font-semibold bg-[#1A1A1A]/90 px-3.5 py-1.5 rounded-full border border-[#C5A059]/40 shadow-md">
                    <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Omkareshwar Jyotirlinga, Madhya Pradesh</span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-stone-400 mt-2 text-center italic">
                * पावन ओंकारेश्वर धाम एवं नर्मदा तट का प्रामाणिक दृश्य।
              </p>
            </div>

            {/* Text Details Column */}
            <div className="lg:col-span-6 space-y-4">
              <div className="space-y-3.5 text-stone-300 text-xs sm:text-sm leading-relaxed">
                <p>
                  <strong className="text-[#C5A059] font-semibold">ओंकारेश्वर: </strong> 
                  मध्य प्रदेश में पवित्र नर्मदा नदी के तट पर स्थित भगवान शिव का अत्यंत प्राचीन एवं प्रमुख तीर्थस्थल है। यह स्थान भगवान शिव के 12 पवित्र द्वादश ज्योतिर्लिंगों में से एक के रूप में संपूर्ण विश्व में विख्यात है।
                </p>

                <p>
                  <strong className="text-[#C5A059] font-semibold">नर्मदा और ओंकारेश्वर का संगम: </strong> 
                  नर्मदा नदी जब ओंकारेश्वर पहाड़ी के चारों ओर प्रवाहित होती है, तो उसका आकार प्राकृतिक रूप से 'ॐ' (ओम्) की आकृति जैसा निर्मित होता है। इसी कारण इस पावन क्षेत्र का नाम ओंकारेश्वर पड़ा।
                </p>

                <p>
                  <strong className="text-[#C5A059] font-semibold">नर्मदेश्वर शिवलिंग की महिमा: </strong> 
                  बकावां क्षेत्र में नर्मदा नदी से प्राप्त प्राकृतिक पत्थरों से स्वयंभू नर्मदेश्वर शिवलिंग तैयार किए जाते हैं। ओंकारेश्वर नर्मदा नदी के तट पर स्थित पावन ज्योतिर्लिंग धाम है। धार्मिक मान्यता में नर्मदा के प्रत्येक कण को शिव स्वरूप माना गया है — <em className="text-[#C5A059]">"नर्मदा का हर कंकर, शिव शंकर"</em>।
                </p>
              </div>

              {/* Sub-cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="bg-[#2D2D2D] p-3.5 rounded-xl border border-[#C5A059]/20">
                  <Compass className="w-4 h-4 text-[#C5A059] mb-1.5" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1">
                    प्राकृतिक स्वयंभू स्वरूप
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    नदी के निरंतर प्रवाह से निर्मित सहज प्राकृतिक गोलाकार पाषाण।
                  </p>
                </div>

                <div className="bg-[#2D2D2D] p-3.5 rounded-xl border border-[#C5A059]/20">
                  <Sparkles className="w-4 h-4 text-[#C5A059] mb-1.5" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1">
                    सांस्कृतिक धरोहर
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    सनातन धार्मिक परंपरा और अगाध आस्था का पावन प्रतीक।
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* Sections 3 through 6: Blessings, Pooja, Features, Artisans */}
        {HINDI_ABOUT_CONTENT.sections.slice(2, 6).map((sec, index) => (
          <div
            key={sec.id}
            id={sec.id}
            className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/20 shadow-sm space-y-4 hover:border-[#C5A059] transition-colors"
          >
            <div className="flex items-center gap-3 border-b border-[#C5A059]/15 pb-3">
              <div className="w-8 h-8 rounded-full bg-[#1A1A1A] text-[#C5A059] border border-[#C5A059]/30 font-bold flex items-center justify-center shrink-0 text-xs font-serif">
                {index + 3}
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                {sec.title}
              </h2>
            </div>

            <div className="space-y-3 text-[#2D2D2D] text-xs sm:text-base leading-relaxed">
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>

            {sec.bulletPoints && sec.bulletPoints.length > 0 && (
              <div className="bg-[#F3EFE9] p-4 sm:p-5 rounded-xl border border-[#C5A059]/30 mt-3">
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {sec.bulletPoints.map((bp, bpIdx) => (
                    <li key={bpIdx} className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                      <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                      <span>{bp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}

        {/* Travel Guide Box */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/30 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-[#C5A059]/20 pb-3">
            <Compass className="w-6 h-6 text-[#C5A059]" />
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
              {HINDI_ABOUT_CONTENT.travelGuide.title}
            </h2>
          </div>

          <div className="space-y-3 text-xs sm:text-sm text-[#2D2D2D] leading-relaxed">
            <p className="bg-[#F3EFE9] p-3.5 rounded-xl border border-[#C5A059]/20 font-medium">
              🚆 <strong>{HINDI_ABOUT_CONTENT.travelGuide.byTrain}</strong>
            </p>
            <p className="bg-[#F3EFE9] p-3.5 rounded-xl border border-[#C5A059]/20 font-medium">
              🚘 <strong>{HINDI_ABOUT_CONTENT.travelGuide.byRoad}</strong>
            </p>
          </div>

          <div className="pt-2">
            <h3 className="text-sm font-bold text-[#1A1A1A] mb-3">निकटवर्ती प्रसिद्ध स्थल (Nearby Sacred Places):</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HINDI_ABOUT_CONTENT.travelGuide.nearbyPlaces.map((place, idx) => (
                <div key={idx} className="p-3 bg-[#FCFAF7] rounded-xl border border-[#C5A059]/20">
                  <strong className="text-[#C5A059] block text-xs font-bold">{place.name}</strong>
                  <span className="text-[11px] text-stone-600">{place.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Remaining Sections: Travel Experience, Vision, Dharm Prachar */}
        {HINDI_ABOUT_CONTENT.sections.slice(6).map((sec, index) => (
          <div
            key={sec.id}
            id={sec.id}
            className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/20 shadow-sm space-y-4 hover:border-[#C5A059] transition-colors"
          >
            <div className="flex items-center gap-3 border-b border-[#C5A059]/15 pb-3">
              <div className="w-8 h-8 rounded-full bg-[#1A1A1A] text-[#C5A059] border border-[#C5A059]/30 font-bold flex items-center justify-center shrink-0 text-xs font-serif">
                {index + 7}
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                {sec.title}
              </h2>
            </div>

            <div className="space-y-3 text-[#2D2D2D] text-xs sm:text-base leading-relaxed">
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>
          </div>
        ))}

        {/* Home-Based Bakawan Experience Section */}
        <div className="bg-[#1A1A1A] text-white p-6 sm:p-10 rounded-3xl border-2 border-[#C5A059] shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2D2D2D] border border-[#C5A059]/40 text-[#C5A059] text-xs font-bold uppercase tracking-wider">
              <Video className="w-4 h-4 text-[#C5A059]" />
              <span>घर बैठे ऑनलाइन सेवा</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#C5A059]">
              {HINDI_ABOUT_CONTENT.homeExperience.title}
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 max-w-2xl mx-auto">
              {HINDI_ABOUT_CONTENT.homeExperience.subtitle}
            </p>
          </div>

          {/* Feature List Grid */}
          <div className="bg-[#2D2D2D] p-5 sm:p-6 rounded-2xl border border-[#C5A059]/30">
            <h3 className="text-sm font-bold text-[#C5A059] mb-4 uppercase tracking-wider">
              घर बैठे बकावां का अनुभव कैसे मिलेगा?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-stone-200">
              {HINDI_ABOUT_CONTENT.homeExperience.features.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2 bg-[#1A1A1A] p-3 rounded-xl border border-[#C5A059]/20">
                  <CheckCircle2 className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Steps & Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#2D2D2D] p-5 rounded-2xl border border-[#C5A059]/30 space-y-2">
              <h3 className="text-xs font-bold text-[#C5A059] uppercase tracking-wider">
                घर बैठे यह अनुभव कैसे प्राप्त करें?
              </h3>
              <ul className="space-y-2 text-xs text-stone-300">
                {HINDI_ABOUT_CONTENT.homeExperience.steps.map((st, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#C5A059] text-black font-bold flex items-center justify-center text-[10px] shrink-0">
                      {idx + 1}
                    </span>
                    <span>{st}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#2D2D2D] p-5 rounded-2xl border border-[#C5A059]/30 space-y-2">
              <h3 className="text-xs font-bold text-[#C5A059] uppercase tracking-wider">
                यह अनुभव आपको क्या देगा?
              </h3>
              <ul className="space-y-2 text-xs text-stone-300">
                {HINDI_ABOUT_CONTENT.homeExperience.benefits.map((ben, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                    <span>{ben}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Final Message */}
          <div className="p-4 bg-[#C5A059]/10 rounded-2xl border border-[#C5A059]/40 text-center">
            <p className="text-xs sm:text-sm font-serif italic text-[#C5A059]">
              "{HINDI_ABOUT_CONTENT.homeExperience.finalMessage}"
            </p>
          </div>

          {/* WhatsApp CTA */}
          <div className="text-center pt-2">
            <a
              href={whatsappUrl}
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 rounded-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs sm:text-sm shadow-xl transition-all inline-flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>घर बैठे बकावां दर्शन हेतु WhatsApp करें</span>
            </a>
          </div>

        </div>

        {/* Explore Categories & Popular Natural Pieces (Internal SEO Links) */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/30 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C5A059]/20 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B6508] block">
                Direct from Bakawan · बकावा शिवलिंग संग्रह
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A]">
                Explore Natural Narmadeshwar Shivling Categories &amp; Sizes
              </h2>
            </div>
            <a
              href={getCanonicalUrl('/products')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/products');
              }}
              className="text-xs font-bold text-[#8B6508] hover:underline inline-flex items-center gap-1"
            >
              <span>View All 38 Pieces</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                path: '/products?category=shivling-jaladhari',
                title: 'Shivling with Stone Jaladhari',
                desc: 'Paired 1.5" to 2 ft natural Narmada Shivlings with hand-fitted stone Jaladharis.'
              },
              {
                path: '/products?category=akhand-shivling',
                title: 'Akhand Narmadeshwar Shivling',
                desc: 'Single-piece continuous Narmada stone Shivling & Jaladhari without any joints.'
              },
              {
                path: '/products?category=brass-puja-sets',
                title: 'Brass Jaladhari & Puja Sets',
                desc: 'Natural Narmada Shivling sets paired with handcrafted solid brass Jaladhari.'
              },
              {
                path: '/products?category=nandi-murti',
                title: 'Nandi Ji & Stone Murtis',
                desc: 'Hand-sculpted Bakawan Narmada river stone Nandi Ji & sacred deity sculptures.'
              }
            ].map((cat) => (
              <a
                key={cat.path}
                href={getCanonicalUrl(cat.path)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(cat.path);
                }}
                className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
              >
                <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                  {cat.title} →
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">{cat.desc}</p>
              </a>
            ))}
          </div>

          <div className="pt-2 border-t border-[#C5A059]/15 flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-bold text-[#1A1A1A] mr-1">Popular Bakawan Pieces:</span>
            {[
              { path: '/products/product-1', label: '1.5" Shivling + 3" Jaladhari (#1)' },
              { path: '/products/product-3', label: '2" Shivling + 4" Jaladhari (#3)' },
              { path: '/products/product-6', label: '4" Akhand Shivling (#6)' },
              { path: '/products/product-13', label: '4" Shivling + 8" Jaladhari (#13)' },
              { path: '/products/product-35', label: '3" Brass Jaladhari Set (#35)' },
              { path: '/products?size=compact-home', label: 'Home Mandir Sizes' },
              { path: '/products?size=temple-ashram', label: 'Temple & Ashram Sizes' }
            ].map((lnk) => (
              <a
                key={lnk.path}
                href={getCanonicalUrl(lnk.path)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(lnk.path);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#F3EFE9] hover:bg-[#1A1A1A] text-[#1A1A1A] hover:text-[#C5A059] border border-[#C5A059]/25 font-semibold transition-colors"
              >
                {lnk.label}
              </a>
            ))}
          </div>
        </section>

        {/* Related Articles */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5A059]/30 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C5A059]/20 pb-3">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1A1A1A] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#C5A059]" />
              <span>Related Articles &amp; Hindi Guides</span>
            </h2>
            <a
              href={getCanonicalUrl('/blog')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog');
              }}
              className="text-xs font-bold text-[#8B6508] hover:underline inline-flex items-center gap-1"
            >
              <span>All Guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/what-is-narmadeshwar-shivling');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                What Is an Original Narmadeshwar Shivling? →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Complete guide to Natural Narmada Shivling formation, sizing, Jaladhari pairing, and care.
              </p>
            </a>
            <a
              href={getCanonicalUrl('/hi/blog/asli-narmadeshwar-shivling-ki-pahchan-kaise-kare')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/hi/blog/asli-narmadeshwar-shivling-ki-pahchan-kaise-kare');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                असली नर्मदेश्वर शिवलिंग की पहचान कैसे करें? →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                बकावां नर्मदा पाषाण का वजन, शीतल स्पर्श, जनेऊ-तिलक व असली बनाम कृत्रिम जांच के नियम।
              </p>
            </a>
            <a
              href={getCanonicalUrl('/hi/blog/ghar-ke-liye-kaun-sa-narmadeshwar-shivling-sahi-hai')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/hi/blog/ghar-ke-liye-kaun-sa-narmadeshwar-shivling-sahi-hai');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                घर के लिए कौन सा नर्मदेश्वर शिवलिंग सही है? →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                घर के मंदिर हेतु अंगुष्ठ प्रमाण आकार (1.5 से 4 इंच), अखंड एवं पीतल जलाधारी चयन गाइड।
              </p>
            </a>
            <a
              href={getCanonicalUrl('/hi/blog/shivling-ki-jaladhari-kis-disha-mein-rakhen')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/hi/blog/shivling-ki-jaladhari-kis-disha-mein-rakhen');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                शिवलिंग की जलाधारी किस दिशा में रखें? →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                उत्तर व पूर्व सोम सूत्र वास्तु नियम, पूजा करते समय मुख की दिशा और जलाधारी अनुपात।
              </p>
            </a>
            <a
              href={getCanonicalUrl('/blog/narmada-river-shivling-bakawan-history')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/narmada-river-shivling-bakawan-history');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                Narmadeshwar Shivling from Bakawan Heritage →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Explore Bakawan village craftsmanship along the Narmada River near Omkareshwar.
              </p>
            </a>
            <a
              href={getCanonicalUrl('/hi/blog/narmada-nadi-ka-shivling-bakawan-mahatva')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/hi/blog/narmada-nadi-ka-shivling-bakawan-mahatva');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                नर्मदा नदी का शिवलिंग व बकावां परंपरा →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                असली नर्मदा शिवलिंग की नदी उत्पत्ति, बकावां परंपरा और घर में पूजा-देखभाल की संपूर्ण जानकारी।
              </p>
            </a>
            <a
              href={getCanonicalUrl('/blog/how-to-identify-original-narmadeshwar-shivling')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog/how-to-identify-original-narmadeshwar-shivling');
              }}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#C5A059]/25 hover:border-[#C5A059] transition-all block group"
            >
              <h3 className="text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] mb-1">
                How to Identify an Original Narmadeshwar Shivling →
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                7 practical buyer checks covering photos, dimensions, weight, and Authentic Narmadeshwar transparency.
              </p>
            </a>
          </div>
        </section>

        <div className="pt-6">
          <AuthorTrustCard />
        </div>

      </section>

      {/* Genuine Devotee Experiences */}
      <CustomerReviewsSection className="mt-14" />

    </main>
  );
};
