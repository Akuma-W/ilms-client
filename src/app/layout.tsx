import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { SWRProvider } from '@/components/providers/swr-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { BackendConnectionModal } from '@/components/common/backend-connection-modal';
import { MustChangePasswordModal } from '@/features/auth/components/must-change-password-modal';
import { FloatingChatDrawer } from '@/features/chat/components/floating/floating-chat-drawer';

const inter = Inter({
  subsets: ['vietnamese', 'latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    template: '%s | KEIVerse',
    default: 'KEIVerse',
  },
  description: 'Kết nối tri thức. Khám phá hành trình học tập!',
  icons: {
    icon: [
      {
        url: '/images/logo.svg',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <SWRProvider>
            <TooltipProvider>
              {children}
              <BackendConnectionModal />
              <MustChangePasswordModal />
              <FloatingChatDrawer />
            </TooltipProvider>
          </SWRProvider>
          <Toaster position="top-right" richColors duration={2000} />
        </ThemeProvider>
      </body>
    </html>
  );
}
