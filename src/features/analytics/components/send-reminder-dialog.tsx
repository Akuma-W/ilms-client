'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Bell, Loader2, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { analyticsService } from '../services/analytics.service';

const reminderSchema = z.object({
  title: z.string().trim().min(3, 'Tiêu đề tối thiểu 3 ký tự').max(200),
  content: z.string().trim().min(5, 'Nội dung tối thiểu 5 ký tự').max(2000),
  sendEmail: z.boolean(),
});

type ReminderFormValues = z.infer<typeof reminderSchema>;

interface SendReminderDialogProps {
  classId: string;
  selectedStudentIds: string[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function SendReminderDialog({
  classId,
  selectedStudentIds,
  isOpen,
  onOpenChange,
  onSuccess,
}: SendReminderDialogProps) {
  const form = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      title: 'Nhắc nhở hoàn thành tiến độ học tập',
      content:
        'Hệ thống ghi nhận tiến độ học tập hoặc điểm số hiện tại của bạn đang dưới ngưỡng yêu cầu. Vui lòng hoàn thành đầy đủ bài giảng, bài tập và bài kiểm tra đúng hạn.',
      sendEmail: true,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  const onSubmit = async (values: ReminderFormValues) => {
    if (selectedStudentIds.length === 0) return;
    try {
      const res = await analyticsService.sendReminders(classId, {
        studentIds: selectedStudentIds,
        title: values.title,
        content: values.content,
        sendEmail: values.sendEmail,
      });
      toast.success(`Đã gửi nhắc nhở tới ${res.sentCount} sinh viên!`);
      onSuccess?.();
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gửi nhắc nhở thất bại');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Bell className="size-4 text-primary" />
            <span>Gửi nhắc nhở học tập ({selectedStudentIds.length} sinh viên)</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Thông báo sẽ được gửi trực tiếp qua hệ thống SSE và tùy chọn qua Email.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Tiêu đề nhắc nhở</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nhập tiêu đề..." className="text-sm" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Nội dung chi tiết</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      className="max-h-36 resize-y text-sm"
                      placeholder="Nhập lời nhắn cho sinh viên..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sendEmail"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2.5 space-y-0 rounded-xl border border-border/70 bg-muted/30 p-3">
                  <FormControl>
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      className="size-4 rounded border-border accent-primary cursor-pointer"
                    />
                  </FormControl>
                  <FormLabel className="text-xs font-normal cursor-pointer">
                    Gửi kèm Email tới địa chỉ của sinh viên
                  </FormLabel>
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={form.formState.isSubmitting}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting || selectedStudentIds.length === 0}
                className="gap-1.5"
              >
                {form.formState.isSubmitting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                <span>{form.formState.isSubmitting ? 'Đang gửi...' : 'Gửi nhắc nhở'}</span>
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
