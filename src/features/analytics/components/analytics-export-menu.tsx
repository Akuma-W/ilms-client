'use client';

import { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { analyticsService } from '../services/analytics.service';

interface AnalyticsExportMenuProps {
  classId: string;
  scoreThreshold: number;
  completionThreshold: number;
}

export function AnalyticsExportMenu({
  classId,
  scoreThreshold,
  completionThreshold,
}: AnalyticsExportMenuProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async (format: 'xlsx' | 'csv') => {
    setIsExporting(true);
    try {
      await analyticsService.downloadExportFile(classId, format, {
        scoreThreshold,
        completionThreshold,
      });
      toast.success(`Đã xuất báo cáo định dạng .${format.toUpperCase()} thành công!`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Xuất báo cáo thất bại');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isExporting}
          className="gap-1.5"
        >
          {isExporting ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Download className="size-3.5" />
          )}
          <span>{isExporting ? 'Đang xuất...' : 'Xuất báo cáo'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={() => handleExport('xlsx')} className="gap-2 text-xs">
          <FileSpreadsheet className="size-4 text-emerald-600" />
          <span>Xuất Excel (.xlsx — 3 sheets)</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('csv')} className="gap-2 text-xs">
          <FileText className="size-4 text-blue-600" />
          <span>Xuất CSV (UTF-8)</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
