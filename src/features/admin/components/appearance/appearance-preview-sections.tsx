'use client';

import { useState } from 'react';
import { MapPin, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CmsImage } from '@/features/site-settings/components/cms-image';
import {
  SocialBrandIcon,
  SOCIAL_PLATFORM_META,
} from '@/features/site-settings/components/social-brand-icon';
import { cn } from '@/lib/utils';
import type {
  BannersSetting,
  BrandSetting,
  ContactSetting,
  LegalPageSetting,
} from '@/types/site-settings';

export function BrandPreviewSection({
  brand,
  darkPreview,
}: {
  brand: BrandSetting;
  darkPreview: boolean;
}) {
  return (
    <div className="space-y-3.5">
      <div
        className={cn(
          'rounded-xl border p-3 flex items-center justify-between gap-2',
          darkPreview
            ? 'bg-slate-900 border-slate-800'
            : 'bg-linear-to-r from-sky-100 via-indigo-100 to-purple-100 border-indigo-200',
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative size-9 shrink-0">
            <CmsImage
              src={brand.logo}
              alt={brand.name}
              fill
              sizes="36px"
              className="object-contain"
            />
          </div>
          <div className="min-w-0">
            <p
              className={cn(
                'text-base font-bold truncate',
                darkPreview ? 'text-blue-400' : 'text-galaxy-blue',
              )}
            >
              {brand.name || 'KEIVerse'}
            </p>
            <p
              className={cn('text-xs truncate', darkPreview ? 'text-slate-400' : 'text-slate-600')}
            >
              {brand.fullName}
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="text-xs shrink-0">
          Header
        </Badge>
      </div>

      <div className="rounded-xl bg-linear-to-r from-slate-950 via-indigo-950 to-slate-950 p-3.5 text-center border border-indigo-900/40 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
          <Sparkles className="size-3.5 text-indigo-400" />
          <span>{brand.fullName}</span>
        </div>
        <p className="text-sm font-bold text-white">&quot;{brand.slogan}&quot;</p>
      </div>

      <div className="rounded-xl bg-slate-900 text-slate-300 border border-slate-800 p-4 space-y-2">
        <p className="text-xs font-semibold text-cyan-400 uppercase">Mô phỏng Footer</p>
        <p className="text-sm leading-relaxed">
          <strong className="text-white">{brand.name}</strong> {brand.introduction}
        </p>
        <p className="text-xs text-slate-400 pt-2 border-t border-slate-800">
          © {new Date().getFullYear()} {brand.name}. {brand.copyrightText}
        </p>
      </div>
    </div>
  );
}

export function BannersPreviewSection({
  banners,
  darkPreview,
}: {
  banners: BannersSetting;
  darkPreview: boolean;
}) {
  const [bannerIndex, setBannerIndex] = useState(0);
  const activeSlide = banners.slides[bannerIndex] ?? banners.slides[0];

  if (!activeSlide) return null;

  return (
    <div className="space-y-3">
      <div className="relative h-52 rounded-2xl overflow-hidden border border-border">
        <CmsImage
          src={activeSlide.image}
          fallback="/images/banner-class.png"
          alt={activeSlide.title}
          fill
          sizes="400px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center text-center p-4">
          <h4 className="text-base font-bold text-white mb-1">{activeSlide.title}</h4>
          <p className="text-xs text-slate-200 mb-3">{activeSlide.subtitle}</p>
          <span className="px-3 py-1.5 rounded-lg bg-galaxy text-white text-xs font-semibold">
            {activeSlide.cta} → {activeSlide.href}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold opacity-75">Toàn bộ {banners.slides.length} slide:</p>
        {banners.slides.map((s, idx) => (
          <Button
            key={s.id || idx}
            type="button"
            variant="ghost"
            onClick={() => setBannerIndex(idx)}
            className={cn(
              'w-full h-auto justify-start text-left p-2.5 rounded-xl border gap-2.5',
              idx === bannerIndex
                ? 'border-indigo-500 bg-indigo-500/10'
                : darkPreview
                  ? 'border-slate-800 bg-slate-900/60'
                  : 'border-slate-200 bg-white',
            )}
          >
            <div className="relative h-10 w-14 rounded-md overflow-hidden shrink-0 border border-border">
              <CmsImage
                src={s.image}
                fallback="/images/banner-class.png"
                alt={s.title}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold truncate">
                #{idx + 1}. {s.title}
              </p>
              <p className="text-xs opacity-70 truncate">
                {s.cta} ({s.href})
              </p>
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
}

export function ContactPreviewSection({
  contact,
  darkPreview,
}: {
  contact: ContactSetting;
  darkPreview: boolean;
}) {
  const [selectedLocId, setSelectedLocId] = useState(contact.defaultMapLocationId);
  const activeLoc =
    contact.mapLocations.find((l) => l.id === selectedLocId) ??
    contact.mapLocations.find((l) => l.id === contact.defaultMapLocationId) ??
    contact.mapLocations[0];

  return (
    <div className="space-y-3">
      <div
        className={cn(
          'rounded-xl border p-3 space-y-1.5 text-sm',
          darkPreview ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200',
        )}
      >
        <p>
          <strong>Hotline:</strong> {contact.phone}
        </p>
        <p>
          <strong>Email:</strong> {contact.email}
        </p>
        <p>
          <strong>Địa chỉ:</strong> {contact.address}
        </p>
        <p>
          <strong>Giờ làm việc:</strong> {contact.workingTime}
        </p>
        {contact.feedbackService && (
          <p>
            <strong>Kênh nhận Feedback:</strong> {contact.feedbackService.provider}
            {contact.feedbackService.inboxEmail ? ` (${contact.feedbackService.inboxEmail})` : ''}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold opacity-75">
          Kênh mạng xã hội &amp; Website ({contact.socialLinks.length}):
        </p>
        <div className="flex flex-wrap gap-2">
          {contact.socialLinks.map((s, idx) => {
            const meta =
              SOCIAL_PLATFORM_META[s.platform.toLowerCase()] || SOCIAL_PLATFORM_META.website;
            const isHidden = s.enabled === false;
            return (
              <div
                key={`${s.platform}-${idx}`}
                className={cn(
                  'flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-semibold',
                  darkPreview ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200',
                  isHidden && 'opacity-50 border-dashed',
                )}
              >
                <SocialBrandIcon platform={s.platform} iconUrl={s.iconUrl} size="sm" />
                <span>{s.label || meta.name}</span>
                {isHidden && (
                  <Badge variant="outline" className="text-xs">
                    Đang ẩn
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {activeLoc && (
        <div className="rounded-xl overflow-hidden border border-border space-y-2 p-2.5 bg-muted/20">
          <div className="flex flex-wrap gap-1.5">
            {contact.mapLocations.map((loc) => (
              <Button
                key={loc.id}
                type="button"
                size="sm"
                variant={activeLoc.id === loc.id ? 'default' : 'outline'}
                onClick={() => setSelectedLocId(loc.id)}
                className="h-7 gap-1 text-xs"
              >
                <MapPin className="size-3" />
                <span>{loc.label}</span>
                {loc.id === contact.defaultMapLocationId && <span>(Mặc định)</span>}
              </Button>
            ))}
          </div>
          <iframe
            title={`Preview ${activeLoc.label}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(activeLoc.query)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
            className="w-full h-44 border-0 rounded-lg"
            loading="lazy"
          />
        </div>
      )}
    </div>
  );
}

export function LegalPreviewSection({
  doc,
  darkPreview,
}: {
  doc: LegalPageSetting;
  darkPreview: boolean;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4 relative overflow-hidden space-y-3',
        darkPreview ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200',
      )}
    >
      <div className="h-1.5 w-full bg-galaxy absolute top-0 left-0" />
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <Badge variant="outline" className="text-xs">
          {doc.badge}
        </Badge>
        <span className="text-xs opacity-70">{doc.updatedLabel}</span>
      </div>
      <h4 className="text-base font-bold">{doc.title}</h4>
      <p className="text-xs opacity-80 leading-relaxed">{doc.subtitle}</p>
      <div className="space-y-3 pt-2 border-t border-border">
        {doc.sections.map((sec, idx) => (
          <div key={idx} className="space-y-1">
            <p className="text-xs font-bold">{sec.title}</p>
            <ul className="space-y-1 pl-3 list-disc">
              {sec.items.map((item, iIdx) => (
                <li key={iIdx} className="text-xs opacity-80 leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
