import React from 'react';
import { ExternalLink, Globe, ShieldCheck } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import {
  ASSOCIATED_WEBSITE_DISCLOSURE,
  PURCHASE_WEBSITE_OPTIONS,
} from '../../../shared/reviewsValidation';

interface AssociatedWebsiteSectionProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export const AssociatedWebsiteSection: React.FC<AssociatedWebsiteSectionProps> = ({
  variant = 'light',
  className = '',
}) => {
  const isDark = variant === 'dark';

  return (
    <section
      aria-labelledby="associated-website-heading"
      className={`${
        isDark
          ? 'bg-[#121212] text-white border-y border-[#C5A059]/30 py-10 sm:py-12'
          : 'bg-[#FAF6EE] text-[#1A1A1A] border-y border-[#C5A059]/30 py-12 sm:py-16'
      } ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`rounded-2xl border p-6 sm:p-8 lg:p-10 shadow-sm ${
            isDark
              ? 'bg-[#1A1A1A] border-[#C5A059]/40'
              : 'bg-white border-[#C5A059]/45'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059]">
                <Globe className="w-4 h-4 shrink-0" />
                <span>Official Associated Business Websites • Bakawan, MP</span>
              </div>

              <h2
                id="associated-website-heading"
                className={`text-2xl sm:text-3xl font-serif font-bold tracking-tight ${
                  isDark ? 'text-white' : 'text-[#1A1A1A]'
                }`}
              >
                Our Associated Website
              </h2>

              <p
                className={`text-sm sm:text-base leading-relaxed ${
                  isDark ? 'text-stone-300' : 'text-stone-700'
                }`}
              >
                Both{' '}
                <strong className={isDark ? 'text-white' : 'text-[#1A1A1A]'}>
                  Authentic Narmadeshwar
                </strong>{' '}
                (<span className="font-mono text-xs sm:text-sm">authenticnarmadeshwar.com</span>) and{' '}
                <strong className={isDark ? 'text-white' : 'text-[#1A1A1A]'}>
                  Sagar Narmadeshwar Shivling
                </strong>{' '}
                (<span className="font-mono text-xs sm:text-sm">sagarnarmadeshwarshivling.in</span>)
                are owned and directly managed by{' '}
                <strong className={isDark ? 'text-[#C5A059]' : 'text-[#8B6508]'}>
                  {BUSINESS_CONFIG.ownerName}
                </strong>{' '}
                ({BUSINESS_CONFIG.ownerRole}, Bakawan, Madhya Pradesh).
              </p>

              <div
                className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed flex items-start gap-3 ${
                  isDark
                    ? 'bg-[#121212] border-[#C5A059]/30 text-stone-300'
                    : 'bg-[#FAF6EE] border-[#C5A059]/35 text-stone-700'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                <p>{ASSOCIATED_WEBSITE_DISCLOSURE}</p>
              </div>
            </div>

            <div className="flex flex-col gap-3 shrink-0 lg:w-80">
              {PURCHASE_WEBSITE_OPTIONS.map((site) => {
                const isPartner = site.id === 'sagar_narmadeshwar_shivling';
                return (
                  <a
                    key={site.id}
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${
                      isPartner
                        ? 'bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] shadow-md'
                        : isDark
                          ? 'bg-[#242424] hover:bg-[#2f2f2f] text-white border border-[#C5A059]/35'
                          : 'bg-[#F8F4EC] hover:bg-[#EFE7D6] text-[#1A1A1A] border border-[#C5A059]/40'
                    }`}
                  >
                    <div className="text-left">
                      <div className="leading-tight">{site.label}</div>
                      <div
                        className={`text-[11px] font-normal mt-0.5 ${
                          isPartner
                            ? 'text-[#1A1A1A]/80'
                            : isDark
                              ? 'text-stone-400'
                              : 'text-stone-600'
                        }`}
                      >
                        {site.domain}
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
