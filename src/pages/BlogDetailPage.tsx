import React, { useEffect, useState } from 'react';
import { useRouter } from '../context/RouterContext';
import { useProducts } from '../context/ProductContext';
import { getBlogPostBySlug, getRelatedBlogPosts } from '../data/blogData';
import { updatePageSEO } from '../utils/seo';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { AuthorTrustCard } from '../components/common/AuthorTrustCard';
import { getGeneralWhatsAppLink, trackWhatsAppConversion } from '../utils/whatsapp';
import { NotFoundPage } from './NotFoundPage';
import {
  Calendar,
  Clock,
  Share2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  HelpCircle,
  ShoppingBag,
  MessageCircle,
  ShieldCheck,
  BookOpen,
  RefreshCw,
  Globe,
  ListOrdered
} from 'lucide-react';
import { SITE_URL, getCanonicalUrl, toInternalPath } from '../config/seoConfig';

interface BlogDetailPageProps {
  slug: string;
}

export const BlogDetailPage: React.FC<BlogDetailPageProps> = ({ slug }) => {
  const { navigate } = useRouter();
  const { products } = useProducts();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  const post = getBlogPostBySlug(slug);
  const relatedPosts = getRelatedBlogPosts(post?.relatedBlogSlugs || []);

  const relatedProductsList = post
    ? products
        .filter(
          (p) =>
            post.relatedProductIds?.includes(p.id) ||
            post.relatedProductIds?.includes(p.slug)
        )
        .slice(0, 4)
    : [];

  useEffect(() => {
    if (post) {
      const isHindi = post.language === 'hi';
      const canonicalPath = post.canonicalUrlPath || `/blog/${post.slug}`;
      const alternateLinks = post.alternateUrlPath
        ? [
            {
              hreflang: isHindi ? 'en' : 'hi',
              href: `${SITE_URL}${post.alternateUrlPath}`
            },
            {
              hreflang: isHindi ? 'hi' : 'en',
              href: `${SITE_URL}${canonicalPath}`
            },
            {
              hreflang: 'x-default',
              href: isHindi ? `${SITE_URL}${post.alternateUrlPath}` : `${SITE_URL}${canonicalPath}`
            }
          ]
        : undefined;

      updatePageSEO({
        title: post.seoTitle,
        description: post.metaDescription,
        keywords: post.keywords,
        canonicalPath,
        ogImage: post.featuredImage,
        imageAlt: post.featuredImageAlt,
        ogType: 'article',
        webPageType: 'ItemPage',
        locale: isHindi ? 'hi_IN' : 'en_IN',
        inLanguage: isHindi ? 'hi-IN' : 'en-IN',
        alternateLinks,
        breadcrumbs: [
          { name: isHindi ? 'मुख्य पृष्ठ' : 'Home', url: '/' },
          {
            name: isHindi ? 'धार्मिक मार्गदर्शिका' : 'Sacred Guides',
            url: isHindi ? '/hi/blog' : '/blog'
          },
          { name: post.title, url: canonicalPath }
        ],
        articleData: {
          title: post.title,
          description: post.metaDescription,
          image: post.featuredImage,
          url: canonicalPath,
          publishDate: post.publishDate,
          modifiedDate: post.modifiedDate,
          authorName: post.author.name,
          authorRole: post.author.role
        },
        faqList: post.faqs.map((f) => ({
          question: isHindi && f.questionHindi ? f.questionHindi : f.question,
          answer: isHindi && f.answerHindi ? f.answerHindi : f.answer
        }))
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [post]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Safe inline parser supporting [label](url), **bold**, and *italic* without raw HTML
  const parseInlineStyles = (text: string, keyPrefix = 'txt'): React.ReactNode => {
    if (!text) return null;
    const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let tokenCounter = 0;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(text.substring(lastIndex, match.index));
      }
      const token = match[0];
      const key = `${keyPrefix}-${tokenCounter++}`;

      if (token.startsWith('[')) {
        const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          const linkText = linkMatch[1];
          const href = linkMatch[2];
          const internalPath = toInternalPath(href);
          const resolvedHref = internalPath ? getCanonicalUrl(href) : href;
          nodes.push(
            <a
              key={key}
              href={resolvedHref}
              onClick={(e) => {
                if (internalPath) {
                  e.preventDefault();
                  navigate(internalPath);
                }
              }}
              className="text-[#C5A059] font-semibold underline underline-offset-4 hover:text-[#E5C885] transition-colors"
            >
              {linkText}
            </a>
          );
        } else {
          nodes.push(token);
        }
      } else if (token.startsWith('**') && token.endsWith('**')) {
        nodes.push(
          <strong key={key} className="font-semibold text-[#F5F2EB]">
            {token.slice(2, -2)}
          </strong>
        );
      } else if (token.startsWith('*') && token.endsWith('*')) {
        nodes.push(
          <em key={key} className="italic text-[#EAE4D7]">
            {token.slice(1, -1)}
          </em>
        );
      }
      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      nodes.push(text.substring(lastIndex));
    }
    return nodes;
  };

  const renderParagraphs = (text?: string): React.ReactNode => {
    if (!text) return null;
    const paragraphs = text.split(/\n\s*\n/);
    return (
      <div className="space-y-4">
        {paragraphs.map((para, pIdx) => (
          <p key={pIdx} className="leading-relaxed text-[#E5E0D5]">
            {parseInlineStyles(para, `p-${pIdx}`)}
          </p>
        ))}
      </div>
    );
  };

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (!post) {
    return <NotFoundPage />;
  }

  const tocItems: { id: string; label: string }[] = [
    ...post.contentSections.map((section, idx) => ({
      id: `section-${idx + 1}`,
      label: section.heading
    })),
    ...(post.faqs && post.faqs.length > 0
      ? [{ id: 'faq', label: 'Frequently Asked Questions' }]
      : []),
    ...(post.conclusion ? [{ id: 'conclusion', label: 'Conclusion & Guidance' }] : [])
  ];

  const whatsappInquiryUrl = getGeneralWhatsAppLink(
    `Namaste! I read your article "${post.title}" and would like guidance on Natural Narmadeshwar Shivling.`
  );

  return (
    <main className="min-h-screen bg-[#1A1A1A] text-[#EAE4D7]">
      <Breadcrumbs
        variant="dark"
        items={[
          {
            label: post.language === 'hi' ? 'धार्मिक मार्गदर्शिका' : 'Sacred Guides & Blog',
            path: post.language === 'hi' ? '/hi/blog' : '/blog'
          },
          { label: post.title, isCurrent: true }
        ]}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Clean Editorial Header */}
        <header className="space-y-4 pb-6 border-b border-[#C5A059]/25">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 font-medium text-stone-400">
              <span className="text-[#C5A059] font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {post.category}
              </span>
              <span>·</span>
              <span>{post.isPillar ? 'Complete Guide' : post.searchIntent}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-stone-400">
              <span className="inline-flex items-center gap-1" title={`Published on ${post.publishDate}`}>
                <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                {new Date(post.publishDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
              {post.modifiedDate && post.modifiedDate !== post.publishDate && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-[#C5A059]">
                    <RefreshCw className="w-3 h-3" />
                    Updated{' '}
                    {new Date(post.modifiedDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </>
              )}
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#C5A059]" /> {post.readingTime}
              </span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#F5F2EB] leading-tight">
            {post.title}
          </h1>

          {post.titleHindi && (
            <p className="text-base sm:text-lg text-[#D6D1C7] font-medium font-serif italic">
              {post.titleHindi}
            </p>
          )}

          {/* Bilingual Language Switcher when applicable */}
          {post.alternateUrlPath && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#242424] border border-[#C5A059]/30 rounded-xl">
              <div className="flex items-center gap-2 text-[#EAE4D7] text-xs sm:text-sm font-medium">
                <Globe className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span>
                  {post.language === 'hi'
                    ? 'यह संपूर्ण गाइड अंग्रेजी (English) में भी उपलब्ध है:'
                    : 'This guide is also available in Hindi (हिंदी):'}
                </span>
              </div>
              <div className="inline-flex items-center p-1 bg-[#1A1A1A] rounded-lg border border-[#C5A059]/25 gap-1">
                <a
                  href={getCanonicalUrl(post.language === 'en' ? (post.canonicalUrlPath || `/blog/${post.slug}`) : (post.alternateUrlPath || '/blog'))}
                  onClick={(e) => {
                    e.preventDefault();
                    if (post.language !== 'en') {
                      navigate(
                        post.alternateUrlPath ||
                          '/blog/how-to-choose-natural-narmadeshwar-shivling-for-home-temple'
                      );
                    }
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                    post.language === 'en'
                      ? 'bg-[#C5A059] text-[#1A1A1A]'
                      : 'text-stone-300 hover:text-[#F5F2EB]'
                  }`}
                >
                  English
                </a>
                <a
                  href={getCanonicalUrl(post.language === 'hi' ? (post.canonicalUrlPath || `/blog/${post.slug}`) : (post.alternateUrlPath || '/hi/blog'))}
                  onClick={(e) => {
                    e.preventDefault();
                    if (post.language !== 'hi') {
                      navigate(
                        post.alternateUrlPath ||
                          '/hi/blog/ghar-ke-mandir-ke-liye-prakritik-narmadeshwar-shivling-kaise-chune'
                      );
                    }
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                    post.language === 'hi'
                      ? 'bg-[#C5A059] text-[#1A1A1A]'
                      : 'text-stone-300 hover:text-[#F5F2EB]'
                  }`}
                >
                  हिंदी (Hindi)
                </a>
              </div>
            </div>
          )}

          {/* Supporting Guide Pillar Link Banner */}
          {!post.isPillar && (
            <div className="p-3.5 bg-[#242424] border border-[#C5A059]/30 rounded-xl flex items-center justify-between gap-3 text-xs text-[#EAE4D7]">
              <span className="flex items-center gap-2 font-medium">
                <BookOpen className="w-4 h-4 text-[#C5A059] shrink-0" />
                Part of our Sacred Knowledge Guide on Natural Narmadeshwar Shivling
              </span>
              <a
                href={getCanonicalUrl('/blog/what-is-narmadeshwar-shivling')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/blog/what-is-narmadeshwar-shivling');
                }}
                className="font-bold text-[#C5A059] hover:underline shrink-0 inline-flex items-center gap-1"
              >
                Original Narmadeshwar Shivling Guide <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Author Byline & Share */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-black border border-[#C5A059]/70 flex items-center justify-center overflow-hidden p-1 shrink-0">
                <img
                  src="/favicon-192x192.png"
                  alt="Authentic Narmadeshwar Natural Narmada Shivling Logo"
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-[#F5F2EB] flex items-center gap-1.5">
                  {post.author.name}
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                </p>
                <p className="text-[11px] text-stone-400">
                  {post.author.role} · {post.author.location}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5A059]/30 bg-[#242424] hover:border-[#C5A059] text-xs font-semibold text-[#EAE4D7] transition-colors cursor-pointer"
              title="Copy article link"
            >
              <Share2 className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>{copied ? 'Link Copied' : 'Share'}</span>
            </button>
          </div>
        </header>

        {/* Featured Cover Image */}
        <figure className="my-6 rounded-2xl overflow-hidden border border-[#C5A059]/25 bg-[#141414]">
          <img
            src={post.featuredImage}
            alt={post.featuredImageAlt}
            width={800}
            height={420}
            fetchPriority="high"
            decoding="async"
            className="w-full max-h-[420px] object-cover"
            referrerPolicy="no-referrer"
          />
          <figcaption className="bg-[#141414] text-stone-300 text-xs px-4 py-2.5 border-t border-[#C5A059]/20 flex items-center justify-between gap-3">
            <span className="truncate">{post.featuredImageAlt}</span>
            <span className="text-[#C5A059] text-[11px] shrink-0 font-medium">
              Bakawan, Madhya Pradesh
            </span>
          </figcaption>
        </figure>

        {/* Interactive Table of Contents */}
        {tocItems.length > 0 && (
          <nav
            aria-label="Table of Contents"
            className="my-7 p-5 sm:p-6 bg-[#242424] border border-[#C5A059]/30 rounded-2xl"
          >
            <div className="flex items-center gap-2 text-[#C5A059] text-xs font-bold uppercase tracking-wider mb-3">
              <ListOrdered className="w-4 h-4" />
              <span>Table of Contents</span>
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 list-none p-0 m-0 text-xs sm:text-sm">
              {tocItems.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className="flex items-start gap-2 text-[#EAE4D7] hover:text-[#C5A059] transition-colors py-0.5"
                  >
                    <span className="text-[#C5A059] font-semibold shrink-0">{idx + 1}.</span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Quick Summary / Direct Overview */}
        {(post.geoAnswer || post.geoAnswerHindi) && (
          <div className="my-7 space-y-4">
            {post.geoAnswer && (
              <aside className="bg-[#242424] border border-[#C5A059]/35 rounded-2xl p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#C5A059] text-[#1A1A1A] flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs uppercase tracking-wider font-bold text-[#C5A059]">
                        Key Summary
                      </span>
                      <span className="text-[11px] font-medium text-stone-400">
                        Bakawan, Madhya Pradesh
                      </span>
                    </div>
                    <h2 className="text-sm sm:text-base font-serif font-bold text-[#F5F2EB]">
                      {post.geoAnswer.question}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#E5E0D5] leading-relaxed">
                      {post.geoAnswer.directAnswer}
                    </p>
                    {post.geoAnswer.learnMoreSlug && (
                      <div className="pt-1">
                        <a
                          href={getCanonicalUrl(`/blog/${post.geoAnswer.learnMoreSlug}`)}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/blog/${post.geoAnswer!.learnMoreSlug}`);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C5A059] hover:text-[#E5C885] hover:underline"
                        >
                          <span>{post.geoAnswer.learnMoreText || 'Read detailed guide'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            )}

            {post.geoAnswerHindi && (
              <aside className="bg-[#202020] border border-[#C5A059]/25 rounded-2xl p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1A1A1A] border border-[#C5A059]/50 text-[#C5A059] flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs uppercase tracking-wider font-bold text-[#C5A059]">
                        मुख्य सारांश (Hindi)
                      </span>
                      <span className="text-[11px] font-medium text-stone-400">
                        बकावां, खरगोन (म.प्र.)
                      </span>
                    </div>
                    <h2 className="text-sm sm:text-base font-bold text-[#F5F2EB] font-serif">
                      {post.geoAnswerHindi.question}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#E5E0D5] leading-relaxed">
                      {post.geoAnswerHindi.directAnswer}
                    </p>
                  </div>
                </div>
              </aside>
            )}
          </div>
        )}

        {/* Article Body Content Sections */}
        <div className="space-y-9 my-8 text-[#E5E0D5] text-sm sm:text-base leading-relaxed">
          {post.contentSections.map((section, idx) => (
            <section
              key={idx}
              id={`section-${idx + 1}`}
              className="scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#F5F2EB] pt-2 border-b border-[#C5A059]/20 pb-2.5">
                {section.heading}
              </h2>

              {section.body && renderParagraphs(section.body)}

              {section.callout && (
                <div className="p-4 sm:p-5 bg-[#242424] border border-[#C5A059]/35 rounded-xl my-4 text-[#F5F2EB] text-xs sm:text-sm italic leading-relaxed">
                  {parseInlineStyles(section.callout, `callout-${idx}`)}
                </div>
              )}

              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2.5 my-3 pl-1 list-none">
                  {section.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#E5E0D5] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                      <span>{parseInlineStyles(bullet, `b-${idx}-${bIdx}`)}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.subheadings &&
                section.subheadings.map((sub, sIdx) => (
                  <div
                    key={sIdx}
                    className="p-4 sm:p-5 bg-[#202020] border border-[#C5A059]/20 rounded-xl my-4 space-y-2"
                  >
                    <h3 className="text-base sm:text-lg font-serif font-bold text-[#F5F2EB]">
                      {sub.title}
                    </h3>
                    {renderParagraphs(sub.body)}
                    {sub.bullets && (
                      <ul className="space-y-1.5 pl-4 pt-1 list-disc text-xs sm:text-sm text-[#D6D1C7]">
                        {sub.bullets.map((b, bi) => (
                          <li key={bi}>{parseInlineStyles(b, `sub-${idx}-${sIdx}-${bi}`)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
            </section>
          ))}
        </div>

        {/* Frequently Asked Questions */}
        {post.faqs && post.faqs.length > 0 && (
          <section id="faq" className="scroll-mt-24 my-10 pt-6 border-t border-[#C5A059]/20">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#C5A059]" />
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#F5F2EB]">
                  Frequently Asked Questions
                </h2>
              </div>
              <span className="text-xs text-stone-400 font-medium">English &amp; Hindi</span>
            </div>

            <div className="space-y-3">
              {post.faqs.map((faq, fIdx) => {
                const isOpen = openFaqIndex === fIdx;
                return (
                  <div
                    key={fIdx}
                    className="border border-[#C5A059]/25 rounded-xl overflow-hidden bg-[#242424] transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : fIdx)}
                      className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-[#2C2C2C] transition-colors cursor-pointer"
                    >
                      <div className="space-y-0.5">
                        <span className="font-serif font-bold text-sm sm:text-base text-[#F5F2EB] block">
                          {faq.question}
                        </span>
                        {faq.questionHindi && (
                          <span className="text-xs sm:text-sm font-medium text-[#D6D1C7] font-serif block">
                            {faq.questionHindi}
                          </span>
                        )}
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#C5A059] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="p-4 pt-3 text-xs sm:text-sm text-[#E5E0D5] bg-[#1D1D1D] leading-relaxed border-t border-[#C5A059]/15 space-y-3">
                        <p>{faq.answer}</p>
                        {faq.answerHindi && (
                          <p className="pt-2 border-t border-[#C5A059]/15 font-serif text-[#D6D1C7]">
                            {faq.answerHindi}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Conclusion & Next Step Guidance */}
        {post.conclusion && (
          <section
            id="conclusion"
            className="scroll-mt-24 my-8 p-6 bg-[#242424] border border-[#C5A059]/35 rounded-2xl space-y-3"
          >
            <h2 className="text-xl font-serif font-bold text-[#F5F2EB] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C5A059]" /> Conclusion
            </h2>
            <div className="text-xs sm:text-sm text-[#E5E0D5] leading-relaxed">
              {renderParagraphs(post.conclusion)}
            </div>
          </section>
        )}

        {/* Natural Product Conversion CTA Card */}
        {post.productCta && (
          <section className="my-8 p-6 bg-[#242424] rounded-2xl border border-[#C5A059]/40 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              {post.productCta.badge && (
                <span className="font-bold text-[#C5A059] uppercase tracking-wider">
                  {post.productCta.badge}
                </span>
              )}
              <span className="text-stone-400">Wooden Box Packaging · Bakawan, MP</span>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-serif font-bold text-[#F5F2EB]">
                {post.productCta.text}
              </h3>
              {post.productCta.description && (
                <p className="text-xs sm:text-sm text-[#D6D1C7] leading-relaxed">
                  {post.productCta.description}
                </p>
              )}
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={getCanonicalUrl(post.productCta.link || '/products')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(post.productCta?.link || '/products');
                }}
                className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#D4B06A] text-[#1A1A1A] font-bold text-xs rounded-xl transition-all inline-flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Explore Authentic Shivlings</span>
              </a>
              <a
                href={whatsappInquiryUrl}
                onClick={() => trackWhatsAppConversion()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs rounded-xl transition-all inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp Enquiry (+91 9301531448)</span>
              </a>
            </div>
          </section>
        )}

        {/* Related Products Showcase */}
        {relatedProductsList.length > 0 && (
          <section className="my-10 p-6 bg-[#242424] border border-[#C5A059]/25 rounded-2xl">
            <div className="flex items-center justify-between mb-4 gap-2">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#C5A059]" />
                <h2 className="text-lg sm:text-xl font-serif font-bold text-[#F5F2EB]">
                  Related Natural Narmadeshwar Shivlings
                </h2>
              </div>
              <a
                href={getCanonicalUrl('/products')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/products');
                }}
                className="text-xs font-bold text-[#C5A059] hover:underline shrink-0"
              >
                View All
              </a>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                relatedProductsList.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
              } gap-4`}
            >
              {relatedProductsList.map((prod) => (
                <a
                  key={prod.id}
                  href={getCanonicalUrl(`/products/${prod.id}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/products/${prod.id}`);
                  }}
                  className="border border-[#C5A059]/20 rounded-xl p-3 hover:border-[#C5A059] transition-all flex flex-col justify-between bg-[#1A1A1A] group"
                >
                  <div className="aspect-square bg-[#141414] rounded-lg overflow-hidden mb-2.5">
                    <img
                      src={prod.mainImage}
                      alt={`${prod.name} - Natural Narmadeshwar Shivling from Bakawan`}
                      width={320}
                      height={320}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-serif font-bold text-[#F5F2EB] group-hover:text-[#C5A059] line-clamp-2">
                      {prod.name}
                    </h3>
                    <p className="text-[11px] text-stone-400 font-medium">
                      {prod.size} · {prod.weight}
                    </p>
                    <div className="flex items-center justify-between pt-1.5">
                      <span className="text-xs font-bold text-[#C5A059]">
                        ₹{prod.sellingPrice || prod.price}
                      </span>
                      <span className="text-[11px] font-semibold text-[#EAE4D7] group-hover:text-[#C5A059]">
                        View →
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Author & Brand Trust Card */}
        <div className="my-10">
          <AuthorTrustCard variant="dark" category={post.category} />
        </div>

        {/* WhatsApp Direct Consult CTA */}
        <div className="my-8 bg-[#242424] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#C5A059]/35">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-base font-serif font-bold text-[#F5F2EB]">
              Have questions about choosing a Narmadeshwar Shivling?
            </h3>
            <p className="text-xs text-[#D6D1C7]">
              Message Keshrilal Patel in Bakawan for guidance and live photos or video on WhatsApp (+91 9301531448).
            </p>
          </div>
          <a
            href={whatsappInquiryUrl}
            onClick={() => trackWhatsAppConversion()}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs rounded-xl transition-all inline-flex items-center gap-2 shrink-0"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>

        {/* Related Blog Articles */}
        {relatedPosts.length > 0 && (
          <section className="my-10 pt-6 border-t border-[#C5A059]/20">
            <h2 className="text-xl font-serif font-bold text-[#F5F2EB] mb-4">
              Related Articles
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedPosts.map((rel) => {
                const relHref = rel.canonicalUrlPath || `/blog/${rel.slug}`;
                return (
                  <a
                    key={rel.slug}
                    href={getCanonicalUrl(relHref)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(relHref);
                    }}
                    className="bg-[#242424] border border-[#C5A059]/25 rounded-xl p-4 hover:border-[#C5A059] transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-[#C5A059] uppercase tracking-wider block">
                        {rel.category} · {rel.readingTime}
                      </span>
                      <h3 className="text-xs sm:text-sm font-serif font-bold text-[#F5F2EB] group-hover:text-[#C5A059] line-clamp-2">
                        {rel.title}
                      </h3>
                    </div>
                    <div className="pt-3 flex items-center justify-between text-[11px] font-bold text-[#C5A059]">
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom Navigation Links */}
        <div className="pt-6 border-t border-[#C5A059]/20 flex items-center justify-between">
          <a
            href={getCanonicalUrl(post.language === 'hi' ? '/hi/blog' : '/blog')}
            onClick={(e) => {
              e.preventDefault();
              navigate(post.language === 'hi' ? '/hi/blog' : '/blog');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-300 hover:text-[#C5A059] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{post.language === 'hi' ? 'सभी हिंदी लेख देखें' : 'Back to All Articles'}</span>
          </a>
          <a
            href={getCanonicalUrl('/products')}
            onClick={(e) => {
              e.preventDefault();
              navigate('/products');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C5A059] hover:text-[#E5C885] transition-colors"
          >
            <span>Explore Authentic Shivlings</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </article>
    </main>
  );
};
