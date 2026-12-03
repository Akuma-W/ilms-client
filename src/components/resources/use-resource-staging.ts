'use client';

import { useState, useCallback } from 'react';
import { estimateFileReadingDuration } from '@/features/upload/utils/file-duration.utils';
import {
  getBaseFileName,
  inferMaterialTypeFromFileName,
} from '@/features/upload/utils/file.utils';
import type { FileType } from '@/types/enum';
import type { StagedMaterialItem } from '@/types/material';
import { formatFileSize } from '@/lib/formatters';

interface UseResourceStagingOptions {
  singleMode?: boolean;
  defaultLinkLabel?: string;
}

// Shared staging hook handling file queueing, link parsing, renaming, and status updates
export function useResourceStaging({
  singleMode = false,
  defaultLinkLabel = 'Tài liệu web',
}: UseResourceStagingOptions = {}) {
  const [stagedItems, setStagedItems] = useState<StagedMaterialItem[]>([]);

  const attachEstimatedDuration = useCallback((itemId: string, file: File) => {
    void estimateFileReadingDuration(file).then(({ pageCount, requiredDurationSeconds }) => {
      if (!pageCount || !requiredDurationSeconds) return;
      const estimatedMinutes = Math.max(1, Math.round(requiredDurationSeconds / 60));
      setStagedItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId || item.file !== file) return item;
          const baseSubtitle = item.subtitle?.split(' • ')[0] || formatFileSize(file.size);
          return {
            ...item,
            pageCount,
            requiredDurationSeconds,
            subtitle: `${baseSubtitle} • ${pageCount} trang (~${estimatedMinutes} phút)`,
          };
        }),
      );
    });
  }, []);

  const handleFilesAdded = useCallback(
    (files: File[], fixedType?: FileType) => {
      if (files.length === 0) return;

      if (singleMode) {
        const file = files[0];
        const nextId = `${Date.now()}`;
        setStagedItems((prev) => {
          const resolvedId = prev[0]?.id || nextId;
          attachEstimatedDuration(resolvedId, file);
          return [
            {
              id: resolvedId,
              file,
              title: prev[0]?.title || getBaseFileName(file.name),
              materialType: fixedType ?? inferMaterialTypeFromFileName(file.name),
              fileSizeFormatted: formatFileSize(file.size),
              description: prev[0]?.description,
              subtitle: `Tệp mới: ${file.name} (${formatFileSize(file.size)})`,
              progress: 0,
              status: 'idle',
            },
          ];
        });
        return;
      }

      const newItems: StagedMaterialItem[] = files.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        file,
        title: getBaseFileName(file.name),
        materialType: fixedType ?? inferMaterialTypeFromFileName(file.name),
        fileSizeFormatted: formatFileSize(file.size),
        subtitle: formatFileSize(file.size),
        progress: 0,
        status: 'idle',
      }));
      setStagedItems((prev) => [...prev, ...newItems]);
      newItems.forEach((item) => {
        if (item.file) attachEstimatedDuration(item.id, item.file);
      });
    },
    [singleMode, attachEstimatedDuration],
  );

  const handleLinkAdded = useCallback(
    (url: string, customTitle?: string, fixedType?: FileType, description?: string) => {
      const materialType = fixedType ?? inferMaterialTypeFromFileName(url);
      let host = 'web';
      try {
        host = new URL(url).hostname;
      } catch {
        host = 'web';
      }

      const resolvedTitle =
        customTitle?.trim() ||
        (materialType === 'video' ? 'Video bài giảng' : `${defaultLinkLabel} (${host})`);

      const nextItem: StagedMaterialItem = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        title: resolvedTitle,
        materialType,
        description: description?.trim() || undefined,
        externalUrl: url,
        subtitle: url,
        progress: 100,
        status: 'idle',
      };

      if (singleMode) {
        setStagedItems((prev) => [
          {
            ...nextItem,
            id: prev[0]?.id || nextItem.id,
            title: prev[0]?.title || resolvedTitle,
            description: nextItem.description ?? prev[0]?.description,
          },
        ]);
        return;
      }

      setStagedItems((prev) => [...prev, nextItem]);
    },
    [singleMode, defaultLinkLabel],
  );

  const handleTitleChange = useCallback((id: string, title: string) => {
    setStagedItems((prev) => prev.map((item) => (item.id === id ? { ...item, title } : item)));
  }, []);

  const handleDescriptionChange = useCallback((id: string, description: string) => {
    setStagedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, description } : item)),
    );
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setStagedItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleApplyBatchTitle = useCallback((commonTitle: string, numbered: boolean) => {
    setStagedItems((prev) =>
      prev.map((item, idx) => ({
        ...item,
        title: numbered ? `${commonTitle} (Phần ${idx + 1})` : commonTitle,
      })),
    );
  }, []);

  const updateItemStatus = useCallback(
    (id: string, patch: Partial<Pick<StagedMaterialItem, 'status' | 'progress' | 'error'>>) => {
      setStagedItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    },
    [],
  );

  return {
    stagedItems,
    setStagedItems,
    handleFilesAdded,
    handleLinkAdded,
    handleTitleChange,
    handleDescriptionChange,
    handleRemoveItem,
    handleApplyBatchTitle,
    updateItemStatus,
  };
}
