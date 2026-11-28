import type { Metadata } from 'next';
import { AppearanceClient } from './appearance-client';

export const metadata: Metadata = {
  title: 'Quản lý Giao diện & CMS | Admin',
};

export default function AdminAppearancePage() {
  return <AppearanceClient />;
}
