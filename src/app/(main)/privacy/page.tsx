import type { Metadata } from 'next';
import { Database, Eye, Lock, Server, Shield } from 'lucide-react';
import { siteSettingsServerService } from '@/features/site-settings/services/site-settings.server.service';

export const metadata: Metadata = {
  title: 'Chính sách bảo mật',
  description: 'Chính sách bảo mật thông tin cá nhân và dữ liệu học tập.',
};

export default async function PrivacyPage() {
  const { privacy } = await siteSettingsServerService.getAll();
  const icons = [Database, Eye, Lock, Server];

  return (
    <div className="min-h-screen bg-background text-foreground py-10 sm:py-14 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-4xl mx-auto">
        <div className="rounded-xl p-8 sm:p-12 bg-card border border-border shadow-sm relative overflow-hidden space-y-8">
          <div className="h-2 w-full bg-galaxy absolute top-0 left-0" />

          <div className="space-y-3 border-b border-border pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-galaxy-purple/10 text-galaxy-purple dark:text-purple-400 border border-galaxy-purple/20 dark:border-purple-500/30">
              <Shield className="size-3.5" />
              <span>{privacy.badge}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-galaxy-purple dark:text-purple-400 tracking-tight">
              {privacy.title}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
              {privacy.subtitle}
            </p>
            <div className="text-xs text-muted-foreground/80 font-medium pt-1">
              {privacy.updatedLabel}
            </div>
          </div>

          <div className="space-y-6">
            {privacy.sections.map((section, idx) => {
              const Icon = icons[idx % icons.length];
              const isLast = idx === privacy.sections.length - 1;
              return (
                <section
                  key={`${section.title}-${idx}`}
                  className={isLast ? 'space-y-3' : 'space-y-3 border-b border-border pb-6'}
                >
                  <div className="flex items-center gap-2.5 text-galaxy-purple dark:text-purple-400 font-bold text-lg">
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
