import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { resolveCmsImageUrl } from '../utils/site-settings-defaults';
import Image from 'next/image';

interface SocialBrandIconProps {
  platform: string;
  iconUrl?: string;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export const SOCIAL_PLATFORM_META: Record<
  string,
  { name: string; bgClass: string; badgeClass: string }
> = {
  facebook: {
    name: 'Facebook',
    bgClass: 'bg-[#1877F2] text-white',
    badgeClass: 'hover:border-[#1877F2]/50 hover:bg-[#1877F2]/10',
  },
  linkedin: {
    name: 'LinkedIn',
    bgClass: 'bg-[#0A66C2] text-white',
    badgeClass: 'hover:border-[#0A66C2]/50 hover:bg-[#0A66C2]/10',
  },
  github: {
    name: 'GitHub',
    bgClass: 'bg-[#24292F] text-white dark:bg-slate-800',
    badgeClass: 'hover:border-slate-500/50 hover:bg-slate-500/10',
  },
  youtube: {
    name: 'YouTube',
    bgClass: 'bg-[#FF0000] text-white',
    badgeClass: 'hover:border-[#FF0000]/50 hover:bg-[#FF0000]/10',
  },
  tiktok: {
    name: 'TikTok',
    bgClass: 'bg-slate-950 text-white border border-slate-700',
    badgeClass: 'hover:border-pink-500/50 hover:bg-pink-500/10',
  },
  zalo: {
    name: 'Zalo',
    bgClass: 'bg-[#0068FF] text-white',
    badgeClass: 'hover:border-[#0068FF]/50 hover:bg-[#0068FF]/10',
  },
  website: {
    name: 'Website',
    bgClass: 'bg-indigo-600 text-white',
    badgeClass: 'hover:border-indigo-500/50 hover:bg-indigo-500/10',
  },
};

// Renders distinctive vector brand logos for major social networks and custom websites
export function SocialBrandIcon({
  platform,
  iconUrl,
  label,
  size = 'md',
  className,
}: SocialBrandIconProps) {
  const key = platform.toLowerCase();
  const meta = SOCIAL_PLATFORM_META[key] || SOCIAL_PLATFORM_META.website;
  const dimClass = size === 'sm' ? 'size-7 rounded-lg' : 'size-9 rounded-xl';
  const svgDim = size === 'sm' ? 'size-4' : 'size-4.5';

  if (iconUrl && iconUrl.trim()) {
    return (
      <span
        className={cn(
          'inline-flex items-center justify-center shrink-0 overflow-hidden bg-white border border-border',
          dimClass,
          className,
        )}
      >
        <Image
          src={resolveCmsImageUrl(iconUrl)}
          alt={label || meta.name}
          className="size-full object-contain p-1"
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center shrink-0 shadow-xs',
        meta.bgClass,
        dimClass,
        className,
      )}
    >
      {key === 'facebook' && (
        <svg viewBox="0 0 24 24" className={svgDim} fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.4v8h3.1Z" />
        </svg>
      )}
      {key === 'linkedin' && (
        <svg viewBox="0 0 24 24" className={svgDim} fill="currentColor" aria-hidden="true">
          <path d="M6.9 8.5A2.1 2.1 0 1 1 7 4.3a2.1 2.1 0 0 1-.1 4.2ZM5 10h3.8v10H5V10Zm6 0h3.6v1.4h.1c.5-.9 1.7-1.7 3.5-1.7 3.7 0 4.4 2.3 4.4 5.4V20h-3.8v-4.4c0-1.1 0-2.5-1.6-2.5s-1.8 1.2-1.8 2.4V20H11V10Z" />
        </svg>
      )}
      {key === 'github' && (
        <svg viewBox="0 0 24 24" className={svgDim} fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.2-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.6 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c2-1.3 2.8-1 2.8-1 .5 1.3.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.4 4.7-4.6 4.9.4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
        </svg>
      )}
      {key === 'youtube' && (
        <svg viewBox="0 0 24 24" className={svgDim} fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10 15V9l5.2 3-5.2 3Z" />
        </svg>
      )}
      {key === 'tiktok' && (
        <svg viewBox="0 0 24 24" className={svgDim} fill="currentColor" aria-hidden="true">
          <path d="M16.6 5.8a4.2 4.2 0 0 0 3 1.3v3a7.2 7.2 0 0 1-3-.7v5.4a5.3 5.3 0 1 1-4.6-5.2v3a2.4 2.4 0 1 0 1.7 2.3V3h2.9v2.8Z" />
        </svg>
      )}
      {key === 'zalo' && (
        <span className="text-xs font-extrabold tracking-tight leading-none">Zalo</span>
      )}
      {key !== 'facebook' &&
        key !== 'linkedin' &&
        key !== 'github' &&
        key !== 'youtube' &&
        key !== 'tiktok' &&
        key !== 'zalo' && <Globe className={svgDim} />}
    </span>
  );
}
