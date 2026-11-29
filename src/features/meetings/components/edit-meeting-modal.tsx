'use client';

import { useEffect } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clock, Loader2, Edit3 } from 'lucide-react';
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
import { Switch } from '@/components/ui/switch';
import { formatDatetimeLocalInput } from '@/lib/formatters';
import { meetingsService } from '../services/meetings.service';
import { editMeetingSchema, type EditMeetingFormValues } from '../schemas/meeting.schema';
import type { MeetingSession, UpdateMeetingInput } from '@/types/meeting';

interface EditMeetingModalProps {
  meeting: MeetingSession | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

// Dialog editing an existing meeting session using shadcn Form and Zod validation
export function EditMeetingModal({
  meeting,
  isOpen,
  onOpenChange,
  onSuccess,
}: EditMeetingModalProps) {
  const form = useForm<EditMeetingFormValues>({
    resolver: zodResolver(editMeetingSchema) as unknown as Resolver<EditMeetingFormValues>,
    defaultValues: {
      title: '',
      description: '',
      startTime: '',
      expectedMinutes: 60,
      isGraded: true,
    },
  });

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (meeting) {
      reset({
        title: meeting.title || '',
        description: meeting.description || '',
        startTime: meeting.startTime ? formatDatetimeLocalInput(meeting.startTime) : '',
        expectedMinutes: Math.round((meeting.expectedDurationSeconds ?? 3600) / 60),
        isGraded: meeting.isGraded ?? true,
      });
    }
  }, [meeting, reset]);

  const onSubmit = async (values: EditMeetingFormValues) => {
    if (!meeting) return;
    try {
      const minsNum = Math.min(480, Math.max(5, Number(values.expectedMinutes) || 60));
      const payload: UpdateMeetingInput = {
        title: values.title.trim(),
        description: values.description?.trim() || undefined,
        startTime: values.startTime ? new Date(values.startTime).toISOString() : undefined,
        isGraded: values.isGraded,
        expectedDurationSeconds: minsNum * 60,
      };

      await meetingsService.updateMeeting(meeting.id, payload);
      toast.success('Cập nhật thông tin buổi họp thành công!');
      onOpenChange(false);
      onSuccess?.();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Không thể cập nhật buổi họp');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125 border-border bg-card">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Edit3 className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-foreground">
                Chỉnh sửa Buổi học trực tuyến
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Cập nhật thông tin, thời gian bắt đầu và thiết lập tính điểm chuyên cần.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={handleSubmit(onSubmit, (errs) => {
              const firstErr = errs.title?.message || errs.startTime?.message;
              if (firstErr) toast.error(firstErr);
            })}
            className="space-y-4 py-2"
            noValidate
          >
            <FormField
              control={control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium">
                    Tiêu đề buổi họp <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input disabled={isSubmitting} maxLength={200} className="text-sm" {...field} />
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
                  <FormLabel className="text-xs font-medium">Ghi chú & Nội dung chuẩn bị</FormLabel>
                  <FormControl>
                    <Textarea
                      disabled={isSubmitting}
                      rows={3}
                      maxLength={1000}
                      className="field-sizing-fixed h-24 text-sm resize-none overflow-y-auto"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField
                control={control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium flex items-center gap-1.5">
                      <Clock className="size-3.5 text-muted-foreground" />
                      <span>Thời gian bắt đầu</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        disabled={isSubmitting}
                        className="text-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="expectedMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium">Thời lượng dự kiến (phút)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={5}
                        max={480}
                        disabled={isSubmitting}
                        className="text-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={control}
              name="isGraded"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between p-3 rounded-xl border border-border/80 bg-muted/20 space-y-0">
                  <div className="space-y-0.5 pr-2">
                    <FormLabel className="text-xs font-medium cursor-pointer">
                      Tính điểm chuyên cần
                    </FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Bật để buổi học được tính vào tỷ lệ chuyên cần tự động của lớp.
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2 gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting}
                className="bg-purple-600 hover:bg-purple-700 text-white font-medium gap-1.5"
              >
                {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
                <span>Lưu thay đổi</span>
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
