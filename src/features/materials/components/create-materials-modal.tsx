'use client';

import { useEffect, useState } from 'react';
import { BookOpen, FolderOpen } from 'lucide-react';
import { toast } from 'sonner';
import {
  ResourceBatchShell,
  ResourceTopicSelect,
  useResourceStaging,
} from '@/components/resources';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { uploadService } from '@/features/upload/services/upload.service';
import type { Topic } from '@/types/topic';
import { materialsService } from '../services/materials.service';

interface CreateMaterialsModalProps {
  topicId?: string;
  topics?: Topic[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

// Modal for batch creating file/link materials or authoring an inline Markdown lesson
export function CreateMaterialsModal({
  topicId,
  topics = [],
  isOpen,
  onOpenChange,
  onSuccess,
}: CreateMaterialsModalProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(topicId || (topics[0]?.id ?? ''));
  const [modeTab, setModeTab] = useState<'batch' | 'lesson'>('batch');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDescription, setLessonDescription] = useState('');
  const [lessonMarkdown, setLessonMarkdown] = useState('');
  const [requiredMinutes, setRequiredMinutes] = useState('5');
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
  } = useResourceStaging({ defaultLinkLabel: 'Tài liệu web' });

  useEffect(() => {
    if (topicId) setSelectedTopicId(topicId);
    else if (topics.length > 0 && !selectedTopicId) setSelectedTopicId(topics[0].id);
  }, [topicId, topics, selectedTopicId]);

  useEffect(() => {
    if (!isOpen) return;
    setStagedItems([]);
    setLessonTitle('');
    setLessonDescription('');
    setLessonMarkdown('');
    setRequiredMinutes('5');
    setModeTab('batch');
  }, [isOpen, setStagedItems]);

  const handleClose = () => {
    if (isSubmitting) return;
    onOpenChange(false);
    setStagedItems([]);
  };

  const handleSubmit = async () => {
    const targetTopicId = topicId || selectedTopicId;
    if (!targetTopicId) {
      toast.error('Vui lòng chọn chủ đề bài học trước khi lưu');
      return;
    }

    if (modeTab === 'lesson') {
      if (!lessonTitle.trim() || !lessonMarkdown.trim()) {
        toast.error('Vui lòng nhập tiêu đề và nội dung Markdown cho bài học');
        return;
      }
      setIsSubmitting(true);
      try {
        const mins = Math.max(0, parseInt(requiredMinutes, 10) || 0);
        await materialsService.createMaterial(targetTopicId, {
          title: lessonTitle.trim(),
          description: lessonDescription.trim() || null,
          materialType: 'lesson',
          structuredContent: { markdown: lessonMarkdown },
          requiredDurationSeconds: mins > 0 ? mins * 60 : undefined,
        });
        toast.success('Đã tạo bài học trực tuyến thành công!');
        onSuccess();
        handleClose();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Tạo bài học thất bại');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (stagedItems.length === 0) {
      toast.error('Vui lòng thêm ít nhất một tệp hoặc liên kết');
      return;
    }

    setIsSubmitting(true);
    let successCount = 0;

    for (const item of stagedItems) {
      try {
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
        await materialsService.createMaterial(targetTopicId, {
          title: item.title,
          description: item.description?.trim() || undefined,
          materialType: item.materialType,
          fileUrl: isLink ? null : uploadedUrl || null,
          externalUrl: isLink ? item.externalUrl : null,
          requiredDurationSeconds: item.requiredDurationSeconds,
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
      toast.success(
        `Đã lưu thành công ${successCount}/${stagedItems.length} bài giảng vào chủ đề!`,
      );
      onSuccess();
      handleClose();
    } else {
      toast.error('Lưu học liệu thất bại, vui lòng kiểm tra lại');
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
            <FolderOpen className="size-4.5" />
          </div>
          <div>
            <DialogTitle className="text-base font-semibold text-foreground">
              Thêm bài giảng học tập
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
              Tải lên hàng loạt PDF, Slide, Video, Ảnh hoặc soạn bài học Markdown trực tuyến.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
          <Tabs
            value={modeTab}
            onValueChange={(v) => setModeTab(v as 'batch' | 'lesson')}
            className="space-y-3"
          >
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="batch" className="text-xs">
                Tải file / Liên kết ngoài
              </TabsTrigger>
              <TabsTrigger value="lesson" className="text-xs gap-1.5">
                <BookOpen className="size-3.5" />
                <span>Soạn bài học (Markdown)</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="batch">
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
                descriptionPlaceholder="Mô tả ngắn hoặc yêu cầu dành cho học liệu (tùy chọn)..."
                onRemoveItem={handleRemoveItem}
                onClearAll={() => setStagedItems([])}
                disabled={isSubmitting}
                queueHeaderLabel="Danh sách bài giảng chờ lưu"
              />
            </TabsContent>

            <TabsContent value="lesson" className="space-y-3">
              <ResourceTopicSelect
                topics={topics}
                selectedTopicId={selectedTopicId}
                onTopicChange={setSelectedTopicId}
                disabled={isSubmitting}
                isReadOnly={Boolean(topicId)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Tiêu đề bài học *</Label>
                  <Input
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="VD: Bài 1 - Giới thiệu giải thuật"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Thời lượng đọc (phút)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={240}
                    value={requiredMinutes}
                    onChange={(e) => setRequiredMinutes(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Mô tả ngắn (tùy chọn)</Label>
                <Textarea
                  rows={2}
                  value={lessonDescription}
                  onChange={(e) => setLessonDescription(e.target.value)}
                  placeholder="Tóm tắt mục tiêu bài học..."
                  className="field-sizing-fixed h-16 resize-none overflow-y-auto text-sm"
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Nội dung Markdown / KaTeX *</Label>
                <Textarea
                  rows={6}
                  value={lessonMarkdown}
                  onChange={(e) => setLessonMarkdown(e.target.value)}
                  placeholder="# Tiêu đề&#10;Hỗ trợ Markdown và công thức toán $$O(n \log n)$$"
                  className="field-sizing-fixed h-40 resize-none overflow-y-auto font-mono text-xs"
                  disabled={isSubmitting}
                />
              </div>
            </TabsContent>
          </Tabs>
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
            {isSubmitting
              ? 'Đang lưu...'
              : modeTab === 'lesson'
                ? 'Tạo bài học'
                : `Lưu ${stagedItems.length} bài giảng`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
