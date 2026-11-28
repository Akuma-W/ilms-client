import type { Metadata } from 'next';
import { RandomClient } from './random-client';

export const metadata: Metadata = {
  title: 'Vòng xoay ngẫu nhiên | Random Wheel',
  description:
    'Công cụ vòng quay ngẫu nhiên hỗ trợ nạp danh sách lớp học, file CSV/Excel, trọng số và tự loại lựa chọn.',
};

export default function RandomPage() {
  return <RandomClient />;
}
