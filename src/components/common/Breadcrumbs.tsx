import React from 'react';
import { useRouter } from '../../context/RouterContext';
import { getCanonicalUrl } from '../../config/seoConfig';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  path?: string;
  isCurrent?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  variant?: 'light' | 'dark';
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  className = '',
  variant = 'light'
}) => {
  const { navigate } = useRouter();
  const isDark = variant === 'dark';

  const allItems: BreadcrumbItem[] = [
    { label: 'Home', path: '/' },
    ...items
  ];

  return (
    <nav
      aria-label="Breadcrumb"
      className={`${
        isDark
          ? 'bg-[#141414] border-b border-[#C5A059]/20'
          : 'bg-white border-b border-[#C5A059]/20'
      } py-2.5 px-4 sm:px-6 lg:px-8 text-xs ${className}`}
    >
      <div
        className={`max-w-7xl mx-auto flex items-center gap-1.5 flex-wrap ${
          isDark ? 'text-stone-400' : 'text-stone-600'
        }`}
      >
        <ol className="flex items-center gap-1.5 flex-wrap list-none p-0 m-0">
          {allItems.map((item, idx) => {
            const isLast = idx === allItems.length - 1;
            return (
              <li key={idx} className="inline-flex items-center gap-1.5">
                {idx === 0 ? (
                  <a
                    href={getCanonicalUrl('/')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/');
                    }}
                    className={`${
                      isDark ? 'hover:text-[#C5A059]' : 'hover:text-[#8B6508]'
                    } font-medium transition-colors flex items-center gap-1 cursor-pointer`}
                    title="Go to Home"
                  >
                    <Home
                      className={`w-3.5 h-3.5 ${
                        isDark ? 'text-[#C5A059]' : 'text-stone-500'
                      }`}
                    />
                    <span>Home</span>
                  </a>
                ) : isLast || !item.path ? (
                  <span
                    className={`${
                      isDark ? 'text-[#F5F2EB]' : 'text-[#1A1A1A]'
                    } font-semibold truncate max-w-[200px] sm:max-w-md`}
                    aria-current="page"
                  >
                    {item.label}
                  </span>
                ) : (
                  <a
                    href={getCanonicalUrl(item.path)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.path!);
                    }}
                    className={`${
                      isDark ? 'hover:text-[#C5A059]' : 'hover:text-[#8B6508]'
                    } font-medium transition-colors cursor-pointer`}
                  >
                    {item.label}
                  </a>
                )}

                {!isLast && (
                  <ChevronRight
                    className={`w-3 h-3 shrink-0 ${
                      isDark ? 'text-stone-500' : 'text-stone-400'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
};
