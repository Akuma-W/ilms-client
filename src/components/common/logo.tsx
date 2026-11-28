'use client';

import Link from 'next/link';
import { CmsImage } from '@/features/site-settings/components/cms-image';
import { useSiteSettings } from '@/features/site-settings/components/site-settings-provider';
import { cn } from '@/lib/utils';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  withText?: boolean;
  withSlogan?: boolean;
  subTitle?: string;
  className?: string;
}

// Renders brand logo, customizable title, and slogan sourced from SiteSettingsProvider
export function Logo({
  variant = 'light',
  size = 'md',
  withText = true,
  withSlogan = false,
  subTitle,
  className,
}: LogoProps) {
  const { brand } = useSiteSettings();
  const brandName = brand.name || 'KEIVerse';

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12 sm:h-14 sm:w-14',
    lg: 'h-20 w-20 sm:h-24 sm:w-24',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const textColor1 = variant === 'light' ? 'text-galaxy-blue dark:text-blue-400' : 'text-blue-400';
  const textColor2 =
    variant === 'light' ? 'text-galaxy-purple dark:text-purple-400' : 'text-purple-400';
  const sloganColor = variant === 'light' ? 'text-slate-500 dark:text-slate-400' : 'text-slate-300';

  const isSplitKeiVerse = brandName.toLowerCase() === 'keiverse';

  return (
    <Link
      href="/"
      className={cn('flex items-center gap-1.5 select-none cursor-pointer', className)}
    >
      <div className={cn('relative flex items-center justify-center shrink-0', sizeClasses[size])}>
        <CmsImage
          src={brand.logo}
          fallback="/images/logo.svg"
          fill
          sizes="48px"
          alt={brandName}
          className="w-full h-full object-contain"
          priority
        />
      </div>

      <div className="flex flex-col leading-tight">
        {withText && (
          <div className={cn('font-bold leading-tight tracking-tight', textSizes[size])}>
            {isSplitKeiVerse ? (
              <>
                <span className={cn(textColor1)}>KEI</span>
                <span className={cn(textColor2)}>Verse</span>
              </>
            ) : (
              <span className={cn(textColor1)}>{brandName}</span>
            )}
          </div>
        )}

        {withSlogan && (
          <span className={cn('text-xs font-medium tracking-wide', sloganColor)}>
            {brand.slogan}
          </span>
        )}

        {subTitle && <span className="text-xs text-slate-400 font-medium">{subTitle}</span>}
      </div>
    </Link>
  );
}
