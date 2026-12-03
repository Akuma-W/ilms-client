import { redirect } from 'next/navigation';
import { Header } from '@/components/header/header';
import { userServerService } from '@/features/user/services/user.server.service';
import { Navbar } from '@/components/layout/navbar';

export default async function ChatsLayout({ children }: { children: React.ReactNode }) {
  const user = await userServerService.getMe().catch(() => null);
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="h-svh flex flex-col overflow-hidden bg-background text-foreground">
      <Header initialUser={user} />
      <Navbar />
      <main className="flex-1 min-h-0 flex flex-col">{children}</main>
    </div>
  );
}
