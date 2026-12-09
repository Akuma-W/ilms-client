import type { Metadata } from 'next';
import { AppearanceClient } from './appearance-client';

export const metadata: Metadata = {
  title: 'Quản lý Giao diện & CMS | Admin',
};

export default async function AdminAppearancePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  return <AppearanceClient initialTab={tab} />;
}
