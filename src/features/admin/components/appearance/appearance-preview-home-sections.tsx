'use client';

import { ArrowRight, BookOpen, MessageSquareHeart, Sparkles, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CmsImage } from '@/features/site-settings/components/cms-image';
import { HOME_ICON_MAP } from '@/features/site-settings/utils/site-settings-defaults';
import { cn } from '@/lib/utils';
import type { HomeSetting } from '@/types/site-settings';

interface HomePreviewSectionProps {
  home: HomeSetting;
  darkPreview: boolean;
}

// Renders complete Home CMS preview (all Features with colors/icons, full About & stats, all Steps)
export function HomePreviewSection({ home, darkPreview }: HomePreviewSectionProps) {
  const { about } = home;
  const surfaceClass = darkPreview ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const cardInnerClass = darkPreview
    ? 'bg-slate-950 border-slate-800'
    : 'bg-slate-50 border-slate-200';

  return (
    <div className="space-y-4">
      {/* 1. Complete Core Features */}
      <div className={cn('rounded-xl border p-3.5 space-y-3', surfaceClass)}>
        <div className="text-center space-y-1">
          <Badge variant="secondary" className="text-xs">
            {home.featuresBadge || 'Hệ sinh thái số'}
          </Badge>
          <p className="text-sm font-bold">{home.featuresHeading}</p>
          <p className="text-xs opacity-75 leading-relaxed">{home.featuresSubheading}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {home.features.map((f, idx) => {
            const Icon = HOME_ICON_MAP[f.icon] || Sparkles;
            const colorClass = f.color || 'bg-indigo-500';
            return (
              <div
                key={f.id || idx}
                className={cn('rounded-xl border overflow-hidden flex flex-col', cardInnerClass)}
              >
                <div className={cn('h-1.5 w-full', colorClass)} />
                <div className="p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        'size-7 rounded-lg flex items-center justify-center text-white shrink-0',
                        colorClass,
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <p className="text-xs font-bold leading-snug">{f.title}</p>
                  </div>
                  <p className="text-xs opacity-80 leading-relaxed">{f.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Complete About Us Section */}
      <div className={cn('rounded-xl border p-3.5 space-y-3', surfaceClass)}>
        <div className="flex flex-col sm:flex-row gap-3 items-start">
          <div className="relative h-24 w-full sm:w-28 rounded-lg overflow-hidden shrink-0 border border-border">
            <CmsImage
              src={about.image}
              fallback="/images/about.png"
              alt="About preview"
              fill
              sizes="120px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 space-y-1">
            <Badge variant="outline" className="text-xs text-indigo-500 border-indigo-400/40">
              {about.badge}
            </Badge>
            <p className="text-sm font-extrabold leading-snug">
              {about.title}{' '}
              <span className="text-indigo-500 dark:text-indigo-400">{about.highlightTitle}</span>
            </p>
          </div>
        </div>

        <p className="text-xs opacity-85 leading-relaxed">{about.description}</p>

        <div className="grid grid-cols-2 gap-2">
          {about.stats.map((stat, idx) => {
            const StatIcon = indexStatIcon(idx);
            return (
              <div key={idx} className={cn('p-2.5 rounded-lg border space-y-0.5', cardInnerClass)}>
                <div className="flex items-center gap-1.5 text-indigo-500 dark:text-indigo-400">
                  <StatIcon className="size-3.5 shrink-0" />
                  <span className="text-sm font-black text-current">{stat.value}</span>
                </div>
                <p className="text-xs opacity-75">{stat.label}</p>
              </div>
            );
          })}
          {about.feedbackHighlight?.enabled && (
            <div className={cn('p-2.5 rounded-lg border space-y-0.5', cardInnerClass)}>
              <div className="flex items-center gap-1.5 text-emerald-500 dark:text-emerald-400">
                <MessageSquareHeart className="size-3.5 shrink-0" />
                <span className="text-sm font-black text-current">
                  {about.feedbackHighlight.count}
                </span>
              </div>
              <p className="text-xs opacity-75">{about.feedbackHighlight.label}</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            <span>{about.primaryCta.label}</span>
            <ArrowRight className="size-3" />
          </span>
          <span
            className={cn(
              'inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-semibold',
              darkPreview ? 'border-slate-700 text-slate-200' : 'border-slate-300 text-slate-700',
            )}
          >
            {about.secondaryCta.label}
          </span>
        </div>
      </div>

      {/* 3. Complete Learning Workflow Steps */}
      <div className="rounded-xl bg-slate-950 text-white p-3.5 space-y-3 border border-slate-800">
        <div className="text-center space-y-1">
          <Badge variant="secondary" className="text-xs bg-white/10 text-indigo-300">
            {home.stepsBadge || 'Lộ trình tiếp cận'}
          </Badge>
          <p className="text-sm font-bold text-white">{home.stepsHeading}</p>
          <p className="text-xs text-slate-400 leading-relaxed">{home.stepsSubheading}</p>
        </div>

        <div className="space-y-2">
          {home.steps.map((s, idx) => {
            const StepIcon = HOME_ICON_MAP[s.icon] || Sparkles;
            return (
              <div
                key={s.id || idx}
                className="flex items-start gap-2.5 p-2.5 rounded-lg bg-white/5 border border-white/10"
              >
                <div className="size-7 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0 mt-0.5">
                  <StepIcon className="size-3.5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-mono font-bold text-indigo-400">
                      Bước 0{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-white">{s.title}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{s.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function indexStatIcon(idx: number) {
  return idx % 2 === 0 ? Users : BookOpen;
}
