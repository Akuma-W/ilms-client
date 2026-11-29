'use client';

import { BookOpen, Pencil } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { TopicFormValues, topicSchema } from '../schemas/topic.schema';
import { topicsService } from '../services/topics.service';
import { materialsService } from '@/features/materials/services/materials.service';
import { uploadService } from '@/features/upload/services/upload.service';
import { TopicAttachmentsQueue } from './topic-attachments-queue';
import type { Topic } from '@/types/topic';
import type { StagedMaterialItem } from '@/types/material';

interface TopicModalProps {
  classId: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: 'create' | 'edit';
  initialData?: Topic | null;
  onSuccess: () => void;
}

const DEFAULT_VALUES: TopicFormValues = {
  title: '',
  description: '',
};

export function TopicModal({
  classId,
  isOpen,
  onOpenChange,
  mode = 'create',
  initialData,
  onSuccess,
}: TopicModalProps) {
  const formId = useId();
  const isEdit = mode === 'edit';
  const [showAttachments, setShowAttachments] = useState(false);
  const [stagedItems, setStagedItems] = useState<StagedMaterialItem[]>([]);

  const form = useForm<TopicFormValues>({
    resolver: zodResolver(topicSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (isOpen) {
      if (isEdit && initialData) {
        reset({
          title: initialData.title || '',
          description: initialData.description || '',
        });
      } else {
        reset(DEFAULT_VALUES);
      }
      setStagedItems([]);
      setShowAttachments(false);
    }
  }, [isOpen, isEdit, initialData, reset]);

  const handleClose = () => {
    if (isSubmitting) return;
    onOpenChange(false);
    reset(DEFAULT_VALUES);
    setStagedItems([]);
    setShowAttachments(false);
  };

  const onSubmit = async (values: TopicFormValues) => {
    try {
      if (isEdit) {
        if (!initialData?.id) {
          throw new Error('Không tìm thấy thông tin chủ đề để chỉnh sửa');
        }
        const res = await topicsService.updateTopic(initialData.id, {
          title: values.title,
          description: values.description || undefined,
        });

        if (!res.success) {
          throw new Error(res.message || 'Cập nhật chủ đề thất bại');
        }

        toast.success('Cập nhật chủ đề thành công!');
      } else {
        // Step 1: Create the topic
        const res = await topicsService.createTopic(classId, {
          title: values.title,
          description: values.description || undefined,
        });

        if (!res.success || !res.data) {
          throw new Error(res.message || 'Tạo chủ đề thất bại');
        }

        const newTopicId = res.data.id;

        // Step 2: Upload and attach multiple staged materials and links
        if (stagedItems.length > 0) {
          toast.info(`Đang tải lên ${stagedItems.length} tài liệu đính kèm...`);

          for (const item of stagedItems) {
            try {
              let fileUrl: string | undefined = undefined;

              if (item.file) {
                const formData = new FormData();
                formData.append('file', item.file);
                const uploadResult = await uploadService.uploadFile(formData, 'materials');
                fileUrl = uploadResult.data?.url || undefined;
              }

              await materialsService.createMaterial(newTopicId, {
                title: item.title,
                description: item.description?.trim() || undefined,
                materialType: item.materialType,
                fileUrl: fileUrl || item.fileUrl || undefined,
                externalUrl: item.externalUrl || undefined,
                requiredDurationSeconds: item.requiredDurationSeconds,
              });
            } catch {
              toast.error(`Không thể đính kèm tài liệu "${item.title}"`);
            }
          }
        }

        toast.success('Tạo chủ đề và đính kèm tài liệu thành công!');
      }

      onSuccess();
      handleClose();
    } catch (error) {
      toast.error(isEdit ? 'Lỗi khi cập nhật chủ đề' : 'Lỗi khi tạo chủ đề', {
        description: error instanceof Error ? error.message : 'Vui lòng thử lại sau.',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-2xl rounded-2xl border border-border bg-card text-card-foreground shadow-xl p-6 max-h-[90vh] overflow-y-auto"
        onInteractOutside={(e) => isSubmitting && e.preventDefault()}
        onEscapeKeyDown={(e) => isSubmitting && e.preventDefault()}
      >
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 pb-3 border-b border-border/50">
          <div className="flex items-center justify-center size-9 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 shrink-0">
            {isEdit ? <Pencil className="size-4.5" /> : <BookOpen className="size-4.5" />}
          </div>
          <div>
            <DialogTitle className="text-base font-semibold text-foreground">
              {isEdit ? 'Chỉnh sửa chủ đề bài giảng' : 'Tạo chủ đề bài giảng mới'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
              {isEdit
                ? 'Cập nhật tiêu đề hoặc mô tả giới thiệu của chủ đề.'
                : 'Tạo chủ đề và đính kèm nhanh nhiều Bài giảng cùng lúc.'}
            </DialogDescription>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form id={formId} onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2" noValidate>
            <FormField
              control={control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-foreground">
                    Tiêu đề chủ đề <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="vd: Chương 1 - Giới thiệu lập trình Web"
                      className="h-10 text-sm rounded-xl bg-background"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-foreground">
                    Mô tả chủ đề
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tóm tắt nội dung chính hoặc mục tiêu học tập của chương này..."
                      className="field-sizing-fixed h-20 resize-none overflow-y-auto text-sm rounded-xl bg-background"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            {/* Multiple files and links attachment queue when creating */}
            {!isEdit && (
              <TopicAttachmentsQueue
                stagedItems={stagedItems}
                setStagedItems={setStagedItems}
                isOpen={showAttachments}
                onToggle={() => setShowAttachments(!showAttachments)}
                disabled={isSubmitting}
              />
            )}
          </form>
        </Form>

        <DialogFooter className="gap-2 pt-2 border-t border-border/50">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-lg text-xs h-8.5"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form={formId}
            size="sm"
            className="bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs h-8.5 px-4 font-medium"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? isEdit
                ? 'Đang lưu...'
                : 'Đang tạo...'
              : isEdit
                ? 'Lưu thay đổi'
                : 'Tạo chủ đề'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
