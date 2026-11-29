'use client';

import { useEffect, useState } from 'react';
import { Edit } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { uploadService } from '@/features/upload/services/upload.service';
import type { Material } from '@/types/material';
import type { Topic } from '@/types/topic';
import { materialsService } from '../services/materials.service';

interface MaterialFormModalProps {
  topicId?: string;
  topics?: Topic[];
  isOpen: boolean;
  initialData: Material;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

// Form modal for editing an existing material's metadata, duration, Markdown, or file/link
export function MaterialFormModal({
  topicId,
  topics = [],
  isOpen,
  initialData,
  onOpenChange,
  onSuccess,
}: MaterialFormModalProps) {
  const [selectedTopicId, setSelectedTopicId] = useState(
    initialData.topicId || topicId || (topics[0]?.id ?? ''),
  );
  const [description, setDescription] = useState(initialData.description || '');
  const [requiredSeconds, setRequiredSeconds] = useState(
    initialData.requiredDurationSeconds !== null &&
      initialData.requiredDurationSeconds !== undefined
      ? String(initialData.requiredDurationSeconds)
      : '',
  );
  const [lessonTitle, setLessonTitle] = useState(initialData.title || '');
  const [lessonMarkdown, setLessonMarkdown] = useState(
    typeof initialData.structuredContent?.markdown === 'string'
      ? initialData.structuredContent.markdown
      : '',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLesson = initialData.materialType === 'lesson';

  const {
    stagedItems,
    setStagedItems,
    handleFilesAdded,
    handleLinkAdded,
    handleTitleChange,
    handleRemoveItem,
    handleApplyBatchTitle,
    updateItemStatus,
  } = useResourceStaging({ singleMode: true, defaultLinkLabel: 'Tài liệu web' });

  useEffect(() => {
    if (!isOpen) return;
    setSelectedTopicId(initialData.topicId || topicId || (topics[0]?.id ?? ''));
    setDescription(initialData.description || '');
    setRequiredSeconds(
      initialData.requiredDurationSeconds !== null &&
        initialData.requiredDurationSeconds !== undefined
        ? String(initialData.requiredDurationSeconds)
        : '',
    );
    setLessonTitle(initialData.title || '');
    setLessonMarkdown(
      typeof initialData.structuredContent?.markdown === 'string'
        ? initialData.structuredContent.markdown
        : '',
    );
    setStagedItems([
      {
        id: initialData.id,
        title: initialData.title,
        materialType: initialData.materialType,
        fileUrl: initialData.fileUrl || undefined,
        externalUrl: initialData.externalUrl || undefined,
        subtitle: initialData.externalUrl || initialData.fileUrl || undefined,
        progress: 100,
        status: 'idle',
      },
    ]);
  }, [isOpen, initialData, topicId, topics, setStagedItems]);

  const handleClose = () => {
    if (isSubmitting) return;
    onOpenChange(false);
  };

  const handleSubmit = async () => {
    const parsedDuration =
      requiredSeconds.trim() !== '' ? Math.max(0, parseInt(requiredSeconds, 10) || 0) : undefined;

    setIsSubmitting(true);
    try {
      if (isLesson) {
        if (!lessonTitle.trim()) {
          toast.error('Vui lòng nhập tiêu đề bài học');
          setIsSubmitting(false);
          return;
        }
        await materialsService.updateMaterial(initialData.id, {
          title: lessonTitle.trim(),
          description: description.trim() || null,
          structuredContent: { markdown: lessonMarkdown },
          requiredDurationSeconds: parsedDuration,
        });
      } else {
        const item = stagedItems[0];
        if (!item) {
          toast.error('Vui lòng chọn hoặc tải lên tệp/link cho bài giảng');
          setIsSubmitting(false);
          return;
        }

        updateItemStatus(item.id, { status: 'uploading', progress: 30 });
        let uploadedUrl = item.fileUrl;
        if (item.file) {
          const formData = new FormData();
          formData.append('file', item.file);
          const res = await uploadService.uploadFile(formData, 'materials');
          if (!res.success || !res.data?.url) throw new Error(res.message || 'Lỗi tải lên MinIO');
          uploadedUrl = res.data.key || res.data.url;
        }
        updateItemStatus(item.id, { progress: 80 });

        const isLink = Boolean(item.externalUrl);
        await materialsService.updateMaterial(initialData.id, {
          title: item.title,
          description: description.trim() || null,
          materialType: item.materialType,
          fileUrl: isLink ? null : item.file ? uploadedUrl : item.fileUrl || uploadedUrl || null,
          externalUrl: isLink ? item.externalUrl : null,
          requiredDurationSeconds: parsedDuration ?? item.requiredDurationSeconds,
        });
      }

      toast.success('Cập nhật bài giảng thành công!');
      onSuccess();
      handleClose();
    } catch (err) {
      if (stagedItems[0]) {
        updateItemStatus(stagedItems[0].id, {
          status: 'error',
          error: err instanceof Error ? err.message : 'Lỗi khi cập nhật',
        });
      }
      toast.error('Cập nhật bài giảng thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-xl max-h-[88vh] flex flex-col rounded-xl border border-border bg-card text-card-foreground shadow-xl p-5 overflow-hidden"
        onInteractOutside={(e) => isSubmitting && e.preventDefault()}
        onEscapeKeyDown={(e) => isSubmitting && e.preventDefault()}
      >
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 pb-3 border-b border-border/50 shrink-0">
          <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
            <Edit className="size-4.5" />
          </div>
          <div>
            <DialogTitle className="text-base font-semibold text-foreground">
              Chỉnh sửa bài giảng
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
              Cập nhật tiêu đề, mô tả, thời lượng yêu cầu hoặc thay đổi tệp tin / liên kết.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
          {isLesson ? (
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">Tiêu đề bài học</Label>
                <Input
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Nội dung Markdown</Label>
                <Textarea
                  rows={6}
                  value={lessonMarkdown}
                  onChange={(e) => setLessonMarkdown(e.target.value)}
                  className="field-sizing-fixed h-36 resize-none overflow-y-auto font-mono text-xs"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          ) : (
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
              onRemoveItem={handleRemoveItem}
              onClearAll={() => setStagedItems([])}
              isEdit={true}
              disabled={isSubmitting}
              dropzoneHint="Kéo thả hoặc bấm để thay thế tệp bài giảng mới (PDF, Slide, Video...)"
              queueHeaderLabel="Bài giảng đang chọn"
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/50">
            <div className="sm:col-span-2 space-y-1">
              <Label className="text-xs">Mô tả ngắn</Label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tóm tắt nội dung hoặc yêu cầu dành cho sinh viên..."
                className="field-sizing-fixed h-20 resize-none overflow-y-auto text-xs"
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Thời lượng (giây)</Label>
              <Input
                type="number"
                min={0}
                max={86400}
                value={requiredSeconds}
                onChange={(e) => setRequiredSeconds(e.target.value)}
                placeholder="300"
                disabled={isSubmitting}
              />
            </div>
          </div>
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
            {isSubmitting ? 'Đang cập nhật...' : 'Lưu thay đổi'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
