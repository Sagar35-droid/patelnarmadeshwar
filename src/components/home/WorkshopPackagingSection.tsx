import React, { useState } from 'react';
import { Hammer, PackageCheck, Waves, ShieldCheck } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { getCanonicalUrl } from '../../config/seoConfig';

interface ShowcaseCard {
  id: string;
  image: string;
  alt: string;
  kicker: string;
  title: string;
  titleHindi: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const WorkshopPackagingSection: React.FC = () => {
  const { navigate } = useRouter();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const showcaseItems: ShowcaseCard[] = [
    {
      id: 'river',
      image: '/images/showcase/bakawan-river.jpg',
      alt: 'Sacred Narmada River stone banks near Bakawan, Madhya Pradesh',
      kicker: 'Sacred Narmada Basin · Bakawan',
      title: 'Natural Narmada Stone Origin',
      titleHindi: 'माँ नर्मदा का पावन उद्गम क्षेत्र',
      description:
        'River-worn quartzite Shivlings are collected responsibly from Narmada currents near Bakawan, Tehsil Barwaha, District Khargone (M.P.).',
      icon: Waves,
    },
    {
      id: 'workshop',
      image: '/images/showcase/bakawan-workshop.jpg',
      alt: 'Artisan workbench in Bakawan with selected Narmada stone Shivlings and stone Jaladharis',
      kicker: 'Bakawan Craftsmanship · Quality Inspection',
      title: 'Workshop Selection & Jaladhari Fit',
      titleHindi: 'कार्यशाला में आकार व जलाधारी चयन',
      description:
        'Every stone is personally checked with calipers for proportions, weighed in grams, paired with matching stone or brass Jaladhari, and photographed prior to dispatch.',
      icon: Hammer,
    },
    {
      id: 'packaging',
      image: '/images/showcase/wooden-packaging.jpg',
      alt: 'Multi-layer foam cushioning inside reinforced pine wooden shipping box for Narmadeshwar Shivling',
      kicker: 'Multi-Layer Transit Protection',
      title: 'Cushioned Wooden Crate Packaging',
      titleHindi: 'मजबूत लकड़ी के बॉक्स में सुरक्षित पैकिंग',
      description:
        'Each Shivling and Jaladhari is wrapped in clean cloth and multi-layer foam inside a sturdy wooden box for safe courier transit across India and international destinations.',
      icon: PackageCheck,
    },
  ];

  return (
    <section id="workshop-packaging" className="py-16 sm:py-20 bg-white border-b border-[#C5A059]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B6508]">
              बकावां कार्यशाला एवं सुरक्षित पैकेजिंग · Craft &amp; Dispatch Care
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#1A1A1A] tracking-tight text-balance">
              From Narmada Riverbanks to Cushioned Wooden Crates
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
              Inside our family workshop in Bakawan, MP: careful stone selection, accurate Jaladhari pairing, reinforced wooden box packaging, and Free Delivery backed by transit-damage replacement support.
            </p>
          </div>

          <a
            href={getCanonicalUrl('/shipping-policy')}
            onClick={(e) => {
              e.preventDefault();
              navigate('/shipping-policy');
            }}
            className="text-xs sm:text-sm font-bold text-[#8B6508] hover:underline whitespace-nowrap shrink-0"
          >
            Read Shipping &amp; Packaging Policy →
          </a>
        </div>

        {/* 3 Documentary Photo Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {showcaseItems.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="bg-[#FCFAF7] rounded-2xl border border-[#C5A059]/25 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#1A1A1A] overflow-hidden relative">
                    {!failedImages[item.id] ? (
                      <img
                        src={item.image}
                        alt={item.alt}
                        width={480}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                        className="w-full h-full object-cover block"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#C5A059]">
                        <Icon className="w-8 h-8 mb-2" />
                        <span className="font-serif text-sm font-bold text-white">{item.title}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8B6508]">
                      {item.kicker}
                    </p>
                    <h3 className="text-lg font-serif font-bold text-[#1A1A1A]">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-[#8B6508]">
                      {item.titleHindi}
                    </p>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Replacement Support Note */}
        <div className="bg-[#FCFAF7] rounded-2xl p-5 sm:p-6 border border-[#C5A059]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#8B6508] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              <strong className="text-[#1A1A1A]">Transit Safety &amp; Unboxing Video Coverage:</strong>{' '}
              Every parcel is dispatched in cushioned wooden boxes. If any transit damage occurs during shipping, share an unedited parcel unboxing video within 24 hours of delivery for replacement support under our{' '}
              <a
                href={getCanonicalUrl('/return-policy')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/return-policy');
                }}
                className="text-[#8B6508] font-bold underline underline-offset-2"
              >
                Return &amp; Replacement Policy
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
