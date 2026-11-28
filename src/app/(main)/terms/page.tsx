import type { Metadata } from 'next';
import { FileText, ShieldCheck, UserCheck } from 'lucide-react';
import { siteSettingsServerService } from '@/features/site-settings/services/site-settings.server.service';

export const metadata: Metadata = {
  title: 'Điều khoản sử dụng',
  description: 'Quy định và điều khoản sử dụng nền tảng học tập trực tuyến.',
};

export default async function TermsPage() {
  const { terms } = await siteSettingsServerService.getAll();
  const icons = [UserCheck, ShieldCheck, FileText];

  return (
    <div className="min-h-screen bg-background text-foreground py-10 sm:py-14 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-4xl mx-auto">
        <div className="rounded-xl p-8 sm:p-12 bg-card border border-border shadow-sm relative overflow-hidden space-y-8">
          <div className="h-2 w-full bg-galaxy absolute top-0 left-0" />

          <div className="space-y-3 border-b border-border pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-galaxy-blue/10 text-galaxy-blue dark:text-blue-400 border border-galaxy-blue/20 dark:border-blue-500/30">
              <FileText className="size-3.5" />
              <span>{terms.badge}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-galaxy-blue dark:text-blue-400 tracking-tight">
              {terms.title}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
              {terms.subtitle}
            </p>
            <div className="text-xs text-muted-foreground/80 font-medium pt-1">
              {terms.updatedLabel}
            </div>
          </div>

          <div className="space-y-8">
            {terms.sections.map((section, idx) => {
              const Icon = icons[idx % icons.length];
              const isLast = idx === terms.sections.length - 1;
              return (
                <section
                  key={`${section.title}-${idx}`}
                  className={isLast ? 'space-y-3' : 'space-y-3 border-b border-border pb-6'}
                >
                  <div className="flex items-center gap-2.5 text-galaxy-blue dark:text-blue-400 font-bold text-lg">
                    <Icon className="size-5 shrink-0" />
                    <h2>{section.title}</h2>
                  </div>
                  <div className="text-muted-foreground text-sm leading-relaxed space-y-2 pl-7.5">
                    {section.items.map((item, itemIdx) => (
                      <p key={itemIdx}>• {item}</p>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
