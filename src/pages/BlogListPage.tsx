import React, { useEffect, useState } from 'react';
import { useRouter } from '../context/RouterContext';
import { BLOG_POSTS } from '../data/blogData';
import { updatePageSEO } from '../utils/seo';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { AuthorTrustCard } from '../components/common/AuthorTrustCard';
import { SITE_URL, getCanonicalUrl } from '../config/seoConfig';
import { getGeneralWhatsAppLink, trackWhatsAppConversion } from '../utils/whatsapp';
import {
  Clock,
  Calendar,
  ArrowRight,
  Sparkles,
  Tag,
  Globe,
  ShoppingBag,
  MessageCircle
} from 'lucide-react';

export const BlogListPage: React.FC = () => {
  const { currentPath, navigate } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const isHindiRoute = currentPath.toLowerCase().startsWith('/hi/blog');

  useEffect(() => {
    const canonicalPath = isHindiRoute ? '/hi/blog' : '/blog';
    updatePageSEO({
      title: isHindiRoute
        ? 'नर्मदेश्वर शिवलिंग ज्ञान एवं पूजा मार्गदर्शिका | हिंदी लेख'
        : 'Sacred Knowledge & Puja Guides | Narmadeshwar Shivling Blog',
      description: isHindiRoute
        ? 'नर्मदेश्वर शिवलिंग की पहचान, घर के मंदिर हेतु सही आकार, नित्य पूजा विधि, जलाधारी नियम और बकावां (मध्य प्रदेश) की परंपरा की संपूर्ण जानकारी हिंदी में पढ़ें।'
        : 'Explore authentic guides on Narmadeshwar Shivling identification, daily puja vidhi, Jaladhari placement, Vastu rules, size guide, and Bakawan heritage.',
      canonicalPath,
      webPageType: 'CollectionPage',
      locale: isHindiRoute ? 'hi_IN' : 'en_IN',
      inLanguage: isHindiRoute ? 'hi-IN' : ['en-IN', 'hi-IN'],
      alternateLinks: [
        { hreflang: 'en', href: `${SITE_URL}/blog` },
        { hreflang: 'hi', href: `${SITE_URL}/hi/blog` },
        { hreflang: 'x-default', href: `${SITE_URL}/blog` }
      ],
      keywords: [
        'Original Narmadeshwar Shivling',
        'Natural Narmada Shivling',
        'Narmadeshwar Shivling blog',
        'Shivling puja guides',
        'How to identify original Narmadeshwar Shivling',
        'Narmadeshwar Shivling from Bakawan',
        'नर्मदेश्वर शिवलिंग जानकारी'
      ],
      breadcrumbs: [
        { name: isHindiRoute ? 'मुख्य पृष्ठ' : 'Home', url: '/' },
        { name: isHindiRoute ? 'धार्मिक ज्ञान व लेख' : 'Sacred Guides & Blog', url: canonicalPath }
      ],
      itemListData: BLOG_POSTS.map((post, idx) => ({
        position: idx + 1,
        name: post.title,
        url: post.canonicalUrlPath || `/blog/${post.slug}`,
        image: post.featuredImage
      }))
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isHindiRoute]);

  const orderedPosts = isHindiRoute
    ? [...BLOG_POSTS].sort((a, b) => (a.language === 'hi' ? -1 : 1) - (b.language === 'hi' ? -1 : 1))
    : BLOG_POSTS;

  const categories = ['All', ...Array.from(new Set(orderedPosts.map((p) => p.category)))];
  const pillarPost = BLOG_POSTS.find((p) => p.isPillar) || BLOG_POSTS[0];

  const filteredPosts =
    selectedCategory === 'All'
      ? orderedPosts
      : orderedPosts.filter((p) => p.category === selectedCategory);

  const whatsappUrl = getGeneralWhatsAppLink(
    'Namaste! I explored your Sacred Knowledge guides and would like guidance on choosing an Authentic Narmadeshwar Shivling.'
  );

  return (
    <main className="min-h-screen bg-[#1A1A1A] text-[#EAE4D7]">
      <Breadcrumbs
        variant="dark"
        items={[
          {
            label: isHindiRoute ? 'धार्मिक ज्ञान व लेख' : 'Sacred Guides & Blog',
            path: isHindiRoute ? '/hi/blog' : '/blog',
            isCurrent: true
          }
        ]}
      />

      {/* Dark Spiritual Header */}
      <section className="bg-[#141414] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#C5A059]/25">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 text-[#C5A059] text-xs font-semibold uppercase tracking-[0.18em]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Authentic Bakawan Heritage &amp; Devotional Knowledge</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#F5F2EB] leading-tight">
            {isHindiRoute
              ? 'नर्मदेश्वर शिवलिंग ज्ञान व धार्मिक मार्गदर्शिका'
              : 'Sacred Narmadeshwar Shivling Guides & Knowledge'}
          </h1>
          <p className="text-[#D6D1C7] text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {isHindiRoute
              ? 'बकावां, मध्य प्रदेश से प्रकाशित नर्मदेश्वर शिवलिंग पहचान, दैनिक अभिषेक, आकार चयन, जलाधारी और पूजा विधि से जुड़े प्रामाणिक लेख।'
              : 'Published from Bakawan, Madhya Pradesh. In-depth devotional guides on Narmada River stone formation, authenticity checks, sizing, Jaladhari pairing, and daily care.'}
          </p>
          <div className="pt-2 flex items-center justify-center gap-2.5 flex-wrap">
            <a
              href={getCanonicalUrl('/blog')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
                !isHindiRoute
                  ? 'bg-[#C5A059] text-[#1A1A1A] border-[#C5A059]'
                  : 'bg-[#242424] text-[#EAE4D7] border-[#C5A059]/30 hover:border-[#C5A059]'
              }`}
            >
              English Guides
            </a>
            <a
              href={getCanonicalUrl('/hi/blog')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/hi/blog');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all inline-flex items-center gap-1.5 ${
                isHindiRoute
                  ? 'bg-[#C5A059] text-[#1A1A1A] border-[#C5A059]'
                  : 'bg-[#242424] text-[#EAE4D7] border-[#C5A059]/30 hover:border-[#C5A059]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>हिंदी मार्गदर्शिका</span>
            </a>
          </div>
        </div>
      </section>

      {/* Featured Pillar Guide Card */}
      {pillarPost && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="bg-[#242424] rounded-2xl p-6 sm:p-8 border border-[#C5A059]/35 flex flex-col lg:flex-row items-center gap-6 sm:gap-8">
            <a
              href={getCanonicalUrl(pillarPost.canonicalUrlPath || `/blog/${pillarPost.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                navigate(pillarPost.canonicalUrlPath || `/blog/${pillarPost.slug}`);
              }}
              className="w-full lg:w-1/2 aspect-video sm:aspect-4/3 lg:aspect-video rounded-xl overflow-hidden border border-[#C5A059]/25 shrink-0 block"
            >
              <img
                src={pillarPost.featuredImage}
                alt={pillarPost.featuredImageAlt}
                width={640}
                height={360}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </a>
            <div className="space-y-4 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400 font-medium">
                <span className="text-[#C5A059] font-bold uppercase tracking-wider">
                  Featured Guide
                </span>
                <span>·</span>
                <span>{pillarPost.category}</span>
                <span>·</span>
                <span>{pillarPost.readingTime}</span>
                <span>·</span>
                <span>
                  {new Date(pillarPost.publishDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#F5F2EB] leading-tight">
                <a
                  href={getCanonicalUrl(pillarPost.canonicalUrlPath || `/blog/${pillarPost.slug}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(pillarPost.canonicalUrlPath || `/blog/${pillarPost.slug}`);
                  }}
                  className="hover:text-[#C5A059] transition-colors"
                >
                  {pillarPost.title}
                </a>
              </h2>
              <p className="text-[#D6D1C7] text-xs sm:text-sm leading-relaxed">
                {pillarPost.excerpt}
              </p>
              {pillarPost.geoAnswer && (
                <div className="p-4 bg-[#1A1A1A] border border-[#C5A059]/25 rounded-xl text-xs text-[#EAE4D7] space-y-1">
                  <span className="font-bold text-[#C5A059] block uppercase text-[11px] tracking-wider">
                    Overview
                  </span>
                  <p className="line-clamp-3 leading-relaxed">{pillarPost.geoAnswer.directAnswer}</p>
                </div>
              )}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-stone-400">
                  By <strong className="text-[#F5F2EB]">{pillarPost.author.name}</strong> · Bakawan, MP
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={getCanonicalUrl(pillarPost.canonicalUrlPath || `/blog/${pillarPost.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(pillarPost.canonicalUrlPath || `/blog/${pillarPost.slug}`);
                    }}
                    className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#D4B06A] text-[#1A1A1A] font-bold text-xs rounded-xl transition-all inline-flex items-center gap-2"
                  >
                    <span>Read Complete Guide</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href={getCanonicalUrl('/products')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/products');
                    }}
                    className="px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#2E2E2E] text-[#F5F2EB] font-semibold text-xs rounded-xl border border-[#C5A059]/35 transition-all inline-flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Explore Shivlings</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Interactive Topic Filter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between gap-4 flex-wrap border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-semibold text-stone-400 flex items-center gap-1 shrink-0 mr-1">
              <Tag className="w-3.5 h-3.5 text-[#C5A059]" /> Topic:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer border ${
                  selectedCategory === cat
                    ? 'bg-[#C5A059] text-[#1A1A1A] border-[#C5A059]'
                    : 'bg-[#242424] text-[#EAE4D7] hover:border-[#C5A059]/50 border-[#C5A059]/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-stone-400">
            Showing {filteredPosts.length} Articles
          </span>
        </div>
      </div>

      {/* Articles Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredPosts.map((post) => {
            const postHref = post.canonicalUrlPath || `/blog/${post.slug}`;
            return (
              <article
                key={post.slug}
                className="bg-[#242424] rounded-2xl border border-[#C5A059]/20 hover:border-[#C5A059]/60 transition-all duration-300 flex flex-col overflow-hidden group"
              >
                <a
                  href={getCanonicalUrl(postHref)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(postHref);
                  }}
                  className="relative h-48 sm:h-52 bg-[#141414] overflow-hidden block border-b border-[#C5A059]/15"
                >
                  <img
                    src={post.featuredImage}
                    alt={post.featuredImageAlt}
                    width={420}
                    height={210}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                </a>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-stone-400">
                      <span className="text-[#C5A059] font-bold uppercase tracking-wider">
                        {post.category}
                      </span>
                      {post.language === 'hi' && (
                        <>
                          <span>·</span>
                          <span className="text-[#EAE4D7]">हिंदी</span>
                        </>
                      )}
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#C5A059]" />
                        {new Date(post.publishDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#C5A059]" /> {post.readingTime}
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-serif font-bold text-[#F5F2EB] group-hover:text-[#C5A059] transition-colors leading-snug line-clamp-2">
                      <a
                        href={getCanonicalUrl(postHref)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(postHref);
                        }}
                      >
                        {post.title}
                      </a>
                    </h2>

                    <p className="text-[#D6D1C7] text-xs sm:text-sm line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C5A059]/15 flex items-center justify-between">
                    <span className="text-[11px] text-stone-400">
                      By {post.author.name.split('—')[0].trim()}
                    </span>
                    <a
                      href={getCanonicalUrl(postHref)}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(postHref);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#C5A059] group-hover:text-[#E5C885] transition-colors"
                    >
                      <span>{post.language === 'hi' ? 'पूरा लेख पढ़ें' : 'Read Article'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Direct Enquiry & Product Collection CTA */}
        <div className="mt-12 bg-[#242424] rounded-2xl p-6 sm:p-8 border border-[#C5A059]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#F5F2EB]">
              Looking for a Natural Narmadeshwar Shivling for Your Home or Temple?
            </h2>
            <p className="text-xs sm:text-sm text-[#D6D1C7]">
              Browse our 38 photographed natural stones or message Keshrilal Patel on WhatsApp (+91 9301531448).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={getCanonicalUrl('/products')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/products');
              }}
              className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#D4B06A] text-[#1A1A1A] font-bold text-xs rounded-xl transition-all inline-flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Browse Shivlings</span>
            </a>
            <a
              href={whatsappUrl}
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs rounded-xl transition-all inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>WhatsApp Enquiry</span>
            </a>
          </div>
        </div>

        {/* Brand Trust Card */}
        <div className="mt-10">
          <AuthorTrustCard variant="dark" />
        </div>
      </section>
    </main>
  );
};
