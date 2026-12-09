import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, MessageSquareHeart, Sparkles, Users } from 'lucide-react';
import { ContactSection } from '@/components/common/contact-section';
import { BannerCarousel } from '@/components/home/banner-carousel';
import { Button } from '@/components/ui/button';
import { CmsImage } from '@/features/site-settings/components/cms-image';
import { siteSettingsServerService } from '@/features/site-settings/services/site-settings.server.service';
import { HOME_ICON_MAP } from '@/features/site-settings/utils/site-settings-defaults';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Welcome',
};

export default async function Home() {
  const { brand, banners, home } = await siteSettingsServerService.getAll();
  const { about } = home;

  return (
    <section className="flex flex-col w-full overflow-x-hidden bg-slate-50/60 dark:bg-slate-950 transition-colors">
      <BannerCarousel banners={banners.slides} />

      {/* Slogan Bar */}
      <div className="w-full bg-linear-to-r from-slate-950 via-indigo-950 to-slate-950 py-10 text-center relative overflow-hidden border-y border-indigo-900/30">
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-xs font-semibold mb-3">
            <Sparkles className="size-3.5 text-indigo-400" />
            {brand.fullName}
          </div>
          <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-wide leading-relaxed">
            &quot;{brand.slogan}&quot;
          </h3>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-20 relative">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-14 max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-100 dark:border-indigo-800/60">
              <span>{home.featuresBadge || 'Hệ sinh thái số'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">
              {home.featuresHeading}
            </h2>
            <p className="text-base text-muted-foreground">{home.featuresSubheading}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {home.features.map((feature, index) => {
              const Icon = HOME_ICON_MAP[feature.icon] || Sparkles;
              return (
                <div
                  key={feature.id || index}
                  className="bg-card p-7 sm:p-8 rounded-2xl border border-border shadow-xs hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-700 transition-all hover:-translate-y-1 group flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center mb-5 text-white transition-transform group-hover:scale-110 shadow-sm',
                        feature.color || 'bg-indigo-500',
                      )}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-bold text-foreground mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {feature.title}
                    </h4>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 sm:py-20 bg-card border-y border-border relative overflow-hidden">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="flex-1 relative w-full">
              <div className="relative z-10 rounded-2xl overflow-hidden shadow-xl border border-border h-72 sm:h-96 w-full">
                <CmsImage
                  src={about.image}
                  fallback="/images/about.png"
                  alt={`About ${brand.fullName}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="absolute -top-8 -left-8 w-44 h-44 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-8 -right-8 w-60 h-60 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
            </div>

            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-100 dark:border-indigo-800/60">
                <span>{about.badge}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground leading-tight">
                {about.title} <br />
                <span className="bg-linear-to-r from-indigo-600 via-purple-600 to-indigo-600 dark:from-indigo-400 dark:via-purple-400 dark:to-indigo-400 bg-clip-text text-transparent">
                  {about.highlightTitle}
                </span>
              </h2>
              <p className="text-muted-foreground leading-relaxed text-base">{about.description}</p>

              <div
                className={cn(
                  'grid gap-4 pt-2',
                  about.stats.length + (about.feedbackHighlight?.enabled ? 1 : 0) >= 3
                    ? 'grid-cols-2 sm:grid-cols-3'
                    : 'grid-cols-2',
                )}
              >
                {about.stats.map((stat, index) => {
                  const StatIcon = index % 2 === 0 ? Users : BookOpen;
                  const statColor =
                    index % 2 === 0
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-purple-600 dark:text-purple-400';

                  return (
                    <div key={index} className="p-4 rounded-xl bg-muted/60 border border-border">
                      <div className={cn('flex items-center gap-2 mb-1', statColor)}>
                        <StatIcon className="size-4" />
                        <span className="text-xl sm:text-2xl font-black text-foreground">
                          {stat.value}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-muted-foreground font-medium">
                        {stat.label}
                      </div>
                    </div>
                  );
                })}
                {about.feedbackHighlight?.enabled && (
                  <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/25">
                    <div className="flex items-center gap-2 mb-1 text-emerald-600 dark:text-emerald-400">
                      <MessageSquareHeart className="size-4" />
                      <span className="text-xl sm:text-2xl font-black text-foreground">
                        {about.feedbackHighlight.count}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground font-medium">
                      {about.feedbackHighlight.label}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  asChild
                  className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl h-11 px-6 font-semibold shadow-xs gap-2"
                >
                  <Link href={about.primaryCta.href}>
                    <span>{about.primaryCta.label}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="rounded-xl h-11 px-6 font-semibold">
                  <Link href={about.secondaryCta.href}>
                    <span>{about.secondaryCta.label}</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 sm:py-24 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute top-0 right-1/3 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="text-center mb-16 max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-300 text-xs font-bold border border-white/10">
              <span>{home.stepsBadge || 'Lộ trình tiếp cận'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              {home.stepsHeading}
            </h2>
            <p className="text-slate-400 text-base">{home.stepsSubheading}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8">
            {home.steps.map((step, index) => {
              const Icon = HOME_ICON_MAP[step.icon] || Sparkles;
              return (
                <div
                  key={step.id || index}
                  className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/40 hover:bg-white/10 transition-all group"
                >
                  <div className="w-14 h-14 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center mb-4 text-indigo-400 group-hover:scale-110 group-hover:text-white group-hover:bg-indigo-600 transition-all shadow-sm">
                    <Icon className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-400 mb-1">
                    Bước 0{index + 1}
                  </span>
                  <h4 className="text-base font-bold mb-2 text-white">{step.title}</h4>
                  <p className="text-sm text-slate-300 leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feedback Section */}
      <section className="bg-card py-16 sm:py-20 border-t border-border">
        <ContactSection defaultType="feedback" />
      </section>
    </section>
  );
}
