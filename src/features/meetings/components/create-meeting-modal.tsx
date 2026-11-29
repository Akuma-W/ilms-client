'use client';

import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Video, Clock, Sparkles, Loader2, Repeat } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatDatetimeLocalInput } from '@/lib/formatters';
import { meetingsService } from '../services/meetings.service';
import { createMeetingSchema, type CreateMeetingFormValues } from '../schemas/meeting.schema';
import type { CreateMeetingInput } from '@/types/meeting';

interface CreateMeetingModalProps {
  classId: string;
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

function getDefaultStartTimeInput(): string {
  const d = new Date(Date.now() + 15 * 60 * 1000);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  return formatDatetimeLocalInput(d);
}

// Dialog creating a single or recurring weekly virtual classroom session via shadcn Form + Zod
export function CreateMeetingModal({ classId, onSuccess, trigger }: CreateMeetingModalProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<CreateMeetingFormValues>({
    resolver: zodResolver(createMeetingSchema) as unknown as Resolver<CreateMeetingFormValues>,
    defaultValues: {
      title: '',
      description: '',
      startTime: getDefaultStartTimeInput(),
      recurringWeeks: '1',
      expectedMinutes: 60,
      isGraded: true,
      notifyStudents: true,
    },
  });

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = form;

  const onSubmit = async (values: CreateMeetingFormValues) => {
    try {
      const weeksNum = parseInt(values.recurringWeeks, 10) || 1;
      const minsNum = Math.min(480, Math.max(5, Number(values.expectedMinutes) || 60));
      const payload: CreateMeetingInput = {
        title: values.title.trim(),
        description: values.description?.trim() || undefined,
        startTime: new Date(values.startTime).toISOString(),
        notifyStudents: values.notifyStudents,
        isGraded: values.isGraded,
        recurringWeeks: weeksNum,
        expectedDurationSeconds: minsNum * 60,
        language: 'vi',
      };

      await meetingsService.createMeeting(classId, payload);
      toast.success(
        weeksNum > 1
          ? `Đã tạo chuỗi ${weeksNum} buổi học trực tuyến định kỳ!`
          : 'Khởi tạo buổi học trực tuyến thành công!',
        {
          description: values.notifyStudents
            ? 'Hệ thống đã tự động gửi email thông báo kèm lịch hẹn đến sinh viên.'
            : undefined,
        },
      );

      setOpen(false);
      reset({
        title: '',
        description: '',
        startTime: getDefaultStartTimeInput(),
        recurringWeeks: '1',
        expectedMinutes: 60,
        isGraded: true,
        notifyStudents: true,
      });
      onSuccess?.();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Không thể tạo buổi họp');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button
            size="sm"
            className="gap-2 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-xs font-medium"
          >
            <Video className="size-4" />
            <span>Tạo phòng học online</span>
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-125 border-border bg-card">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Sparkles className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-foreground">
                Lên lịch Buổi họp trực tuyến
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Khởi tạo phòng học và gửi lịch hẹn đến toàn bộ sinh viên.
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
                    <Input
                      placeholder="VD: Buổi 3: Giải đáp thắc mắc Cấu trúc Cây nhị phân"
                      disabled={isSubmitting}
                      maxLength={200}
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium">
                    Nội dung chuẩn bị & Ghi chú (tùy chọn)
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Các bạn đọc trước slide chương 3 và chuẩn bị sẵn laptop để thực hành code..."
                      disabled={isSubmitting}
                      rows={2}
                      maxLength={1000}
                      className="field-sizing-fixed h-20 text-sm resize-none overflow-y-auto"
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
                name="recurringWeeks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium flex items-center gap-1.5">
                      <Repeat className="size-3.5 text-muted-foreground" />
                      <span>Lặp lại hàng tuần</span>
                    </FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isSubmitting}
                    >
                      <FormControl>
                        <SelectTrigger className="text-sm h-9">
                          <SelectValue placeholder="Số tuần lặp lại" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="z-110">
                        <SelectItem value="1">Chỉ 1 buổi duy nhất</SelectItem>
                        <SelectItem value="2">2 tuần liên tiếp</SelectItem>
                        <SelectItem value="4">4 tuần (1 tháng)</SelectItem>
                        <SelectItem value="8">8 tuần (nửa kỳ)</SelectItem>
                        <SelectItem value="12">12 tuần (cả học kỳ)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={control}
              name="expectedMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium">
                    Thời lượng buổi học dự kiến (phút — dùng tính % chuyên cần)
                  </FormLabel>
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
                      Tự động tính vào tỷ lệ điểm danh chuyên cần của lớp khi sinh viên tham gia.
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

            <FormField
              control={control}
              name="notifyStudents"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between p-3 rounded-xl border border-border/80 bg-muted/20 space-y-0">
                  <div className="space-y-0.5 pr-2">
                    <FormLabel className="text-xs font-medium cursor-pointer">
                      Gửi thông báo email cho sinh viên
                    </FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Đính kèm liên kết truy cập phòng họp trực tiếp qua email.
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
                onClick={() => setOpen(false)}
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
                <span>Khởi tạo phòng học</span>
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
