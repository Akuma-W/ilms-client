'use client';

import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Plus, Sparkles, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { RandomWheelItem } from '@/types/random-wheel';
import {
  buildSampleWeightedCsv,
  parseBulkWeightedItems,
  parseCsvWeightedItems,
} from '../utils/wheel-geometry.util';

interface RandomBulkImportTabProps {
  items: RandomWheelItem[];
  isSpinning: boolean;
  onReplaceItems: (next: RandomWheelItem[], saveBackup?: boolean) => void;
}

// Handles fixed-height bulk paste (Excel/text) and CSV/TSV weighted file imports
export function RandomBulkImportTab({
  items,
  isSpinning,
  onReplaceItems,
}: RandomBulkImportTabProps) {
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [bulkInput, setBulkInput] = useState('');

  const handleBulkApply = (mode: 'append' | 'replace') => {
    const parsed = parseBulkWeightedItems(bulkInput);
    if (parsed.length === 0) {
      toast.error('Chưa có lựa chọn nào hợp lệ để nhập');
      return;
    }
    const next = mode === 'replace' ? parsed : [...items, ...parsed];
    onReplaceItems(next, true);
    setBulkInput('');
    toast.success(`Đã nạp ${parsed.length} lựa chọn vào vòng quay`);
  };

  const handleDownloadSampleCsv = () => {
    const csv = buildSampleWeightedCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mau-vong-quay-trong-so.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
      toast.error(
        'Vui lòng lưu tệp Excel dưới dạng CSV (UTF-8) hoặc Copy 2 cột (Tên & Trọng số) rồi dán vào khung bên trên.',
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const parsed = parseCsvWeightedItems(content);
      if (parsed.length === 0) {
        toast.error('Không tìm thấy dữ liệu hợp lệ trong tệp CSV');
        return;
      }
      onReplaceItems(parsed, true);
      toast.success(`Đã nhập ${parsed.length} lựa chọn (kèm trọng số) từ tệp CSV`);
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Textarea
          rows={5}
          value={bulkInput}
          onChange={(e) => setBulkInput(e.target.value)}
          placeholder={
            'Mỗi dòng một lựa chọn hoặc copy 2 cột từ Excel.\nHỗ trợ trọng số: "Nguyễn Văn An * 3" hoặc "Nguyễn Văn An\t3"'
          }
          className="field-sizing-fixed h-32 resize-none overflow-y-auto"
          disabled={isSpinning}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={isSpinning}
            onClick={() => handleBulkApply('append')}
            variant="outline"
            className="gap-1.5"
          >
            <Plus className="size-4" />
            <span>Thêm nối tiếp</span>
          </Button>
          <Button
            type="button"
            disabled={isSpinning}
            onClick={() => handleBulkApply('replace')}
            className="gap-1.5"
          >
            <Sparkles className="size-4" />
            <span>Thay thế danh sách</span>
          </Button>
        </div>
      </div>

      <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <FileSpreadsheet className="size-4 text-emerald-600" />
          <span>Nhập từ file CSV / Excel UTF-8 (có cột Trọng số)</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Hỗ trợ tệp `.csv` / `.tsv` 2 cột (`Lựa chọn, Trọng số`). Để dùng file Excel, hãy lưu dạng
          CSV (UTF-8) hoặc Copy/Paste trực tiếp 2 cột vào ô văn bản phía trên.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,.tsv,.txt,.xlsx,.xls"
            onChange={handleCsvFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSpinning}
            onClick={() => csvInputRef.current?.click()}
            className="gap-1.5"
          >
            <Upload className="size-3.5" />
            <span>Chọn tệp CSV / Excel</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDownloadSampleCsv}
            className="gap-1.5 text-xs"
          >
            <Download className="size-3.5" />
            <span>Tải file CSV mẫu</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
