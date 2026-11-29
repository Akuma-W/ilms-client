'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import useSWR from 'swr';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MaterialContentViewer } from '@/features/materials/components/material-content-viewer';
import { useMaterialTracking } from '@/features/materials/hooks/use-material-tracking';
import { materialsService } from '@/features/materials/services/materials.service';
import { getMaterialBadgeConfig } from '@/features/topics/utils/resource.utils';
import { resolveStorageUrl } from '@/features/upload/utils/file.utils';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import { formatDurationClock } from '@/lib/formatters';

interface MaterialReaderClientProps {
  classId: string;
  materialId: string;
}

// Hybrid interactive reader tracking time spent, active tab completion, and downloads
export function MaterialReaderClient({ classId, materialId }: MaterialReaderClientProps) {
  const { user } = useCurrentUser();
  const isStudent = user?.role === 'student';

  const { data: material, isLoading } = useSWR(
    materialId ? `materials/${materialId}` : null,
    () => materialsService.getMaterialById(materialId),
    { revalidateOnFocus: false },
  );

  const { data: classMaterialsRes } = useSWR(
    classId ? `classes/${classId}/materials-nav` : null,
    () => materialsService.getAllMaterialsWithTopic(classId),
    { revalidateOnFocus: false },
  );

  const { progressPercent, timeSpentSeconds, isDownloaded, reportProgress, reportDownload } =
    useMaterialTracking({
      material: material ?? null,
      enabled: Boolean(material && isStudent),
    });

  const readerTopRef = useRef<HTMLDivElement>(null);
  const prevMaterialIdRef = useRef<string>(materialId);

  useEffect(() => {
    if (prevMaterialIdRef.current !== materialId) {
      prevMaterialIdRef.current = materialId;
      readerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [materialId]);

  const { prevItem, nextItem } = useMemo(() => {
    const list = classMaterialsRes?.materials ?? [];
    const idx = list.findIndex((m) => m.id === materialId);
    return {
      prevItem: idx > 0 ? list[idx - 1] : null,
      nextItem: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null,
    };
  }, [classMaterialsRes, materialId]);

  const handleDownloadClick = async () => {
    const res = await reportDownload();
    if (res) {
      toast.success(`Đã ghi nhận tải xuống (${res.progressPercent}% tiến độ)`);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm">Đang tải nội dung học liệu...</p>
      </div>
    );
  }

  if (!material) {
    return (
      <div className="p-8 rounded-2xl border border-border bg-card text-center space-y-3">
        <p className="text-base font-semibold text-foreground">Không tìm thấy học liệu</p>
        <Button asChild variant="outline" size="sm">
          <Link href={`/classes/${classId}/materials`}>Quay lại danh sách học liệu</Link>
        </Button>
      </div>
    );
  }

  const badge = getMaterialBadgeConfig(material.materialType);
  const resolvedDownloadUrl = material.fileUrl ? resolveStorageUrl(material.fileUrl) : '';
  const minRequiredSeconds = material.requiredDurationSeconds ?? 300;

  return (
    <div ref={readerTopRef} className="w-full space-y-5 scroll-mt-20">
      {/* Header & Progress Strip */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="ghost" size="sm" className="gap-1.5 text-xs -ml-2">
            <Link href={`/classes/${classId}/materials`}>
              <ArrowLeft className="size-3.5" />
              <span>Quay lại Học liệu</span>
            </Link>
          </Button>

          <div className="flex items-center gap-2 flex-wrap">
            {resolvedDownloadUrl && (
              <Button
                asChild
                variant="outline"
                size="sm"
                onClick={() => void handleDownloadClick()}
                className="gap-1.5 text-xs"
              >
                <a
                  href={resolvedDownloadUrl}
                  download={material.title}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="size-3.5" />
                  <span>{isDownloaded ? 'Đã tải về' : 'Tải tệp tin'}</span>
                </a>
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2 py-0.5 text-xs font-medium rounded border ${badge.bg} ${badge.text} ${badge.border}`}
            >
              {badge.label}
            </span>
            {material.topic?.title && (
              <Badge variant="secondary" className="text-xs">
                {material.topic.title}
              </Badge>
            )}
            {progressPercent >= 100 && (
              <Badge className="bg-emerald-600 text-white text-xs gap-1">
                <CheckCircle2 className="size-3" />
                <span>Đã hoàn thành</span>
              </Badge>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
            {material.title}
          </h1>
          {material.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">{material.description}</p>
          )}
        </div>

        {isStudent && (
          <div className="pt-2 border-t border-border/60 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-muted-foreground flex items-center gap-1.5">
                <Clock className="size-3.5 text-primary" />
                <span>
                  Thời gian học thực tế: {formatDurationClock(timeSpentSeconds)}
                  {minRequiredSeconds > 0
                    ? ` (Tối thiểu ${formatDurationClock(minRequiredSeconds)})`
                    : ''}
                </span>
              </span>
              <span className="font-bold text-foreground">Tiến độ: {progressPercent}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full h-2 rounded-full bg-muted overflow-hidden"
            >
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Content Renderer */}
      <MaterialContentViewer
        material={material}
        progressPercent={progressPercent}
        allowFreeSeek={!isStudent}
        onReportProgress={reportProgress}
        onDownload={handleDownloadClick}
      />

      {/* Previous / Next Navigation */}
      <div className="flex items-center justify-between gap-3 pt-2">
        {prevItem ? (
          <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs max-w-[48%]">
            <Link href={`/classes/${classId}/materials/${prevItem.id}`} scroll={false}>
              <ChevronLeft className="size-4 shrink-0" />
              <span className="truncate">{prevItem.title}</span>
            </Link>
          </Button>
        ) : (
          <div />
        )}

        {nextItem && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs max-w-[48%] ml-auto"
          >
            <Link href={`/classes/${classId}/materials/${nextItem.id}`} scroll={false}>
              <span className="truncate">{nextItem.title}</span>
              <ChevronRight className="size-4 shrink-0" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
