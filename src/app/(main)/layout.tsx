import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/header/header';
import { Navbar } from '@/components/layout/navbar';
import { SiteSettingsProvider } from '@/features/site-settings/components/site-settings-provider';
import { siteSettingsServerService } from '@/features/site-settings/services/site-settings.server.service';
import { userServerService } from '@/features/user/services/user.server.service';

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const [user, siteSettings] = await Promise.all([
    userServerService.getMe(),
    siteSettingsServerService.getAll(),
  ]);

  return (
    <SiteSettingsProvider initialSettings={siteSettings}>
      <div className="flex min-h-svh flex-col bg-background text-foreground">
        <div className="sticky top-0 z-50">
          <Header initialUser={user} />
          <Navbar />
        </div>
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </SiteSettingsProvider>
  );
}
