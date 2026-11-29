import type { Metadata } from 'next';
import { MaterialReaderClient } from './material-reader-client';

export const metadata: Metadata = {
  title: 'Đọc học liệu',
};

export default async function MaterialDetailPage({
  params,
}: {
  params: Promise<{ id: string; itemId: string }>;
}) {
  const { id, itemId } = await params;
  return <MaterialReaderClient classId={id} materialId={itemId} />;
}
