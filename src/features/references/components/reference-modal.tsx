'use client';

import { useEffect, useState } from 'react';
import { Bookmark, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { ResourceBatchShell, useResourceStaging } from '@/components/resources';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { uploadService } from '@/features/upload/services/upload.service';
import { isDirectFileUrl } from '@/features/upload/utils/file.utils';
import type { Reference } from '@/types/reference';
import type { Topic } from '@/types/topic';
import { referencesService } from '../services/references.service';

interface ReferenceModalProps {
  topicId?: string;
  topics?: Topic[];
  isOpen: boolean;
  mode?: 'create' | 'edit';
  initialData?: Reference | null;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

// Unified modal for batch adding or editing references powered by shared ResourceBatchShell
export function ReferenceModal({
  topicId,
  topics = [],
  isOpen,
  mode = 'create',
  initialData,
  onOpenChange,
  onSuccess,
}: ReferenceModalProps) {
  const isEdit = mode === 'edit';
  const [selectedTopicId, setSelectedTopicId] = useState<string>(topicId || (topics[0]?.id ?? ''));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    stagedItems,
    setStagedItems,
    handleFilesAdded,
    handleLinkAdded,
    handleTitleChange,
    handleDescriptionChange,
    handleRemoveItem,
    handleApplyBatchTitle,
    updateItemStatus,
  } = useResourceStaging({
    singleMode: isEdit,
    defaultLinkLabel: 'Tài liệu tham khảo',
  });

  useEffect(() => {
    if (topicId) setSelectedTopicId(topicId);
    else if (topics.length > 0 && !selectedTopicId) setSelectedTopicId(topics[0].id);
  }, [topicId, topics, selectedTopicId]);

  useEffect(() => {
    if (!isOpen) return;
    if (isEdit && initialData) {
      const isFile = isDirectFileUrl(initialData.url);
      setStagedItems([
        {
          id: initialData.id,
          title: initialData.title,
          materialType: isFile ? 'document' : 'link',
          description: initialData.description || '',
          fileUrl: isFile ? initialData.url : undefined,
          externalUrl: isFile ? undefined : initialData.url,
          subtitle: initialData.url,
          progress: 100,
          status: 'idle',
        },
      ]);
      if (initialData.topicId) setSelectedTopicId(initialData.topicId);
    } else {
      setStagedItems([]);
    }
  }, [isOpen, isEdit, initialData, setStagedItems]);

  const handleClose = () => {
    if (isSubmitting) return;
    onOpenChange(false);
    setStagedItems([]);
  };

  const resolveUrl = async (item: (typeof stagedItems)[0]): Promise<string> => {
    if (item.file) {
      const formData = new FormData();
      formData.append('file', item.file);
      const res = await uploadService.uploadFile(formData, 'references');
      if (!res.success || !res.data?.url) throw new Error(res.message || 'Lỗi tải lên MinIO');
      return res.data.key || res.data.url;
    }
    const val = item.externalUrl || item.fileUrl;
    if (!val) throw new Error('Thiếu URL tài liệu tham khảo');
    return val;
  };

  const handleSubmit = async () => {
    const targetTopicId = topicId || selectedTopicId;
    if (!targetTopicId) {
      toast.error('Vui lòng chọn chủ đề bài học trước khi lưu');
      return;
    }
    if (stagedItems.length === 0) {
      toast.error('Vui lòng thêm ít nhất một tệp hoặc liên kết tham khảo');
      return;
    }

    setIsSubmitting(true);

    if (isEdit && initialData) {
      const item = stagedItems[0];
      try {
        updateItemStatus(item.id, { status: 'uploading', progress: 30 });
        const finalUrl = await resolveUrl(item);
        updateItemStatus(item.id, { progress: 80 });
        await referencesService.updateReference(initialData.id, {
          title: item.title,
          url: finalUrl,
          description: item.description?.trim() || undefined,
        });
        toast.success('Cập nhật tài liệu tham khảo thành công!');
        onSuccess();
        handleClose();
      } catch (err) {
        updateItemStatus(item.id, {
          status: 'error',
          error: err instanceof Error ? err.message : 'Lỗi khi cập nhật',
        });
        toast.error('Cập nhật tài liệu tham khảo thất bại');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    let successCount = 0;
    for (const item of stagedItems) {
      try {
        updateItemStatus(item.id, { status: 'uploading', progress: 30 });
        const finalUrl = await resolveUrl(item);
        updateItemStatus(item.id, { progress: 80 });
        await referencesService.createReference(targetTopicId, {
          title: item.title,
          url: finalUrl,
          description: item.description?.trim() || undefined,
        });
        updateItemStatus(item.id, { status: 'success', progress: 100 });
        successCount += 1;
      } catch (err) {
        updateItemStatus(item.id, {
          status: 'error',
          error: err instanceof Error ? err.message : 'Lỗi khi lưu',
        });
      }
    }

    setIsSubmitting(false);
    if (successCount > 0) {
      toast.success(`Đã lưu thành công ${successCount}/${stagedItems.length} tài liệu vào chủ đề!`);
      onSuccess();
      handleClose();
    } else {
      toast.error('Lưu tài liệu tham khảo thất bại, vui lòng kiểm tra lại');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-xl max-h-[85vh] flex flex-col rounded-xl border border-border bg-card text-card-foreground shadow-xl p-5 overflow-hidden"
        onInteractOutside={(e) => isSubmitting && e.preventDefault()}
        onEscapeKeyDown={(e) => isSubmitting && e.preventDefault()}
      >
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 pb-3 border-b border-border/50 shrink-0">
          <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
            {isEdit ? <Edit className="size-4.5" /> : <Bookmark className="size-4.5" />}
          </div>
          <div>
            <DialogTitle className="text-base font-semibold text-foreground">
              {isEdit ? 'Chỉnh sửa tài liệu tham khảo' : 'Thêm tài liệu tham khảo'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
              {isEdit
                ? 'Chỉnh sửa tiêu đề, mô tả hoặc thay đổi tệp tin/liên kết tham khảo.'
                : 'Hỗ trợ tải lên nhiều tệp (PDF, Word, Slide) hoặc dán liên kết web.'}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
          <ResourceBatchShell
            topicId={topicId}
            topics={topics}
            selectedTopicId={selectedTopicId}
            onTopicChange={setSelectedTopicId}
            stagedItems={stagedItems}
            onFilesSelected={(files) => handleFilesAdded(files)}
            onAddLink={(url, title) => handleLinkAdded(url, title)}
            onApplyBatchTitle={handleApplyBatchTitle}
            onTitleChange={handleTitleChange}
            onDescriptionChange={handleDescriptionChange}
            descriptionPlaceholder="Ghi chú thêm cho tài liệu tham khảo (tùy chọn)..."
            onRemoveItem={handleRemoveItem}
            onClearAll={() => setStagedItems([])}
            isEdit={isEdit}
            disabled={isSubmitting}
            dropzoneHint="Tải lên tài liệu tham khảo PDF, EPUB, Word, Slide... (tối đa 50MB)"
            linkPlaceholder="https://wikipedia.org/... hoặc liên kết tài liệu đọc thêm"
            queueHeaderLabel="Tài liệu tham khảo"
          />
        </div>

        <DialogFooter className="gap-2 pt-3 border-t border-border/50 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-xs"
          >
            Hủy
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
          >
            {isSubmitting ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Lưu tài liệu'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
