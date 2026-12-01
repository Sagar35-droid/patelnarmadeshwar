import React from 'react';
import { useRouter } from '../../context/RouterContext';
import { getCanonicalUrl } from '../../config/seoConfig';
import { ArrowRight, ChevronRight } from 'lucide-react';

export const HomeBlogPreviewSection: React.FC = () => {
  const { navigate } = useRouter();

  const featuredArticles = [
    {
      slug: 'what-is-narmadeshwar-shivling',
      title: 'What Is an Original Narmadeshwar Shivling? Complete Guide to Natural Narmada Stone Shivling',
      titleHindi: 'नर्मदेश्वर शिवलिंग क्या है? प्राकृतिक नर्मदा पाषाण शिवलिंग की संपूर्ण जानकारी',
      excerpt: 'Learn how a Narmadeshwar Shivling from Bakawan is naturally shaped by the Narmada River, its mineral traits, sizing, Jaladhari pairing, and daily care.',
      readingTime: '7 min read',
      date: 'Nov 2026',
      tag: 'Pillar Guide',
      image: '/images/products/product-1.jpeg',
      hindiUrl: null
    },
    {
      slug: 'how-to-identify-original-narmadeshwar-shivling',
      title: 'How to Identify an Original Narmadeshwar Shivling? 7 Important Things to Check',
      titleHindi: 'असली नर्मदेश्वर शिवलिंग की पहचान कैसे करें? जांचने के 7 महत्वपूर्ण बिंदु',
      excerpt: 'Check real product photos, natural stone variations, dimensions, weight, Jaladhari fit, specifications, and seller transparency before buying online.',
      readingTime: '6 min read',
      date: 'Nov 2026',
      tag: 'Authenticity Guide',
      image: '/images/products/product-2.jpeg',
      hindiUrl: null
    },
    {
      slug: 'how-to-choose-natural-narmadeshwar-shivling-for-home-temple',
      title: 'How to Choose a Natural Narmadeshwar Shivling for Your Home Temple',
      titleHindi: 'घर के मंदिर के लिए प्राकृतिक नर्मदेश्वर शिवलिंग कैसे चुनें?',
      excerpt: 'Comprehensive buyer guide on selecting the appropriate size (1.5" to 4"), authentic river characteristics, compatible Jaladhari, and proper placement for home puja.',
      readingTime: '8 min read',
      date: 'Aug 2026',
      tag: 'Buying & Selection Guide',
      image: '/images/products/product-1.jpeg',
      hindiUrl: '/hi/blog/ghar-ke-mandir-ke-liye-prakritik-narmadeshwar-shivling-kaise-chune'
    }
  ];

  return (
    <section className="py-16 sm:py-20 bg-white border-b border-[#C5A059]/20" id="sacred-guides">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B6508]">
              Related Articles · पवित्र ज्ञान एवं मार्गदर्शन
            </p>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#1A1A1A] tracking-tight text-balance">
              Related Articles &amp; Sacred Knowledge
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
              Read practical guides from{' '}
              <a
                href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/blog/what-is-narmadeshwar-shivling');
                }}
                className="text-[#8B6508] font-semibold underline underline-offset-4 hover:text-[#5C4205]"
              >
                Authentic Narmadeshwar
              </a>{' '}
              on choosing an{' '}
              <a
                href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/blog/what-is-narmadeshwar-shivling');
                }}
                className="text-[#8B6508] font-semibold underline underline-offset-4 hover:text-[#5C4205]"
              >
                Original Narmadeshwar Shivling
              </a>
              , understanding natural river markings, and caring for your sacred shrine.
            </p>
          </div>

          <div>
            <a
              href={getCanonicalUrl('/blog')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog');
              }}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#8B6508] hover:text-[#5C4205] border-b-2 border-[#C5A059] pb-0.5 cursor-pointer transition-colors"
            >
              <span>Explore All Guides &amp; Blog</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredArticles.map((article) => {
            const articlePath = `/blog/${article.slug}`;
            const canonicalArticleUrl = getCanonicalUrl(articlePath);
            return (
              <article
                key={article.slug}
                className="bg-[#FCFAF7] rounded-2xl border border-[#C5A059]/25 hover:border-[#C5A059] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Article Image */}
                  <a
                    href={canonicalArticleUrl}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(articlePath);
                    }}
                    className="relative aspect-[16/10] bg-[#F3EFE9] overflow-hidden block"
                  >
                    <img
                      src={article.image}
                      alt={`${article.title} - Authentic Narmadeshwar Guide`}
                      width={480}
                      height={300}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </a>

                  {/* Content */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-[11px] text-stone-500 font-medium flex-wrap">
                      <span className="font-bold text-[#8B6508] uppercase tracking-wider">{article.tag}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.date}</span>
                    </div>

                    <h3 className="font-serif font-bold text-base text-[#1A1A1A] group-hover:text-[#8B6508] transition-colors leading-snug line-clamp-2">
                      <a
                        href={canonicalArticleUrl}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(articlePath);
                        }}
                        className="hover:underline"
                      >
                        {article.title}
                      </a>
                    </h3>

                    <p className="text-xs text-[#8B6508] font-medium line-clamp-1">
                      {article.titleHindi}
                    </p>

                    <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="p-5 pt-3 border-t border-[#C5A059]/15 mt-1 flex items-center justify-between">
                  <a
                    href={canonicalArticleUrl}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(articlePath);
                    }}
                    className="text-xs font-bold text-[#8B6508] flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                  >
                    <span>Read Article</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </a>

                  {article.hindiUrl && (
                    <a
                      href={getCanonicalUrl(article.hindiUrl)}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(article.hindiUrl!);
                      }}
                      className="text-[11px] text-[#C5A059] font-bold hover:underline"
                    >
                      हिंदी संस्करण पढ़ें
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Hindi Guides Quick Links */}
        <div className="mt-8 bg-[#FCFAF7] rounded-2xl border border-[#C5A059]/25 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8B6508]">
                हिंदी मार्गदर्शिका · बकावां ज्ञान केंद्र
              </p>
              <h3 className="text-base sm:text-lg font-serif font-bold text-[#1A1A1A]">
                नर्मदेश्वर शिवलिंग एवं जलाधारी से जुड़े उपयोगी हिंदी लेख
              </h3>
            </div>
            <a
              href={getCanonicalUrl('/hi/blog')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/hi/blog');
              }}
              className="text-xs font-bold text-[#8B6508] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>सभी हिंदी लेख पढ़ें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                path: '/hi/blog/narmada-nadi-ka-shivling-bakawan-mahatva',
                title: 'नर्मदा नदी का शिवलिंग व बकावां परंपरा',
                sub: 'असली नर्मदा शिवलिंग, बकावां उत्पत्ति, प्राकृतिक बनावट और देखभाल की जानकारी'
              },
              {
                path: '/hi/blog/asli-narmadeshwar-shivling-ki-pahchan-kaise-kare',
                title: 'असली नर्मदेश्वर शिवलिंग की पहचान कैसे करें?',
                sub: 'क्वार्टजाइट वजन, शीतल स्पर्श, जनेऊ-तिलक व बकावा मूल पहचान के नियम'
              },
              {
                path: '/hi/blog/ghar-ke-liye-kaun-sa-narmadeshwar-shivling-sahi-hai',
                title: 'घर के लिए कौन सा नर्मदेश्वर शिवलिंग सही है?',
                sub: '1.5 से 4 इंच अंगुष्ठ प्रमाण आकार, अखंड व पीतल जलाधारी तुलना'
              },
              {
                path: '/hi/blog/shivling-ki-jaladhari-kis-disha-mein-rakhen',
                title: 'शिवलिंग की जलाधारी किस दिशा में रखें?',
                sub: 'उत्तर-पूर्व वास्तु दिशा, सोम सूत्र नियम व 1:2 जलाधारी माप'
              }
            ].map((item) => (
              <a
                key={item.path}
                href={getCanonicalUrl(item.path)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className="p-3.5 rounded-xl bg-white border border-[#C5A059]/20 hover:border-[#C5A059] transition-colors block group"
              >
                <p className="text-xs sm:text-sm font-serif font-bold text-[#1A1A1A] group-hover:text-[#8B6508] transition-colors">
                  {item.title} →
                </p>
                <p className="text-[11px] text-stone-600 mt-1 leading-relaxed">
                  {item.sub}
                </p>
              </a>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
