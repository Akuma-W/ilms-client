import { z } from 'zod';

export const createMeetingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tiêu đề buổi họp')
    .min(3, 'Tiêu đề buổi họp tối thiểu 3 ký tự')
    .max(200, 'Tiêu đề tối đa 200 ký tự'),
  description: z.string().max(1000, 'Ghi chú tối đa 1000 ký tự').optional(),
  startTime: z.string().min(1, 'Vui lòng chọn thời gian bắt đầu'),
  recurringWeeks: z.string().min(1),
  expectedMinutes: z.coerce
    .number()
    .min(5, 'Thời lượng tối thiểu 5 phút')
    .max(480, 'Thời lượng tối đa 480 phút'),
  isGraded: z.boolean(),
  notifyStudents: z.boolean(),
});

export const editMeetingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tiêu đề buổi họp')
    .min(3, 'Tiêu đề buổi họp tối thiểu 3 ký tự')
    .max(200, 'Tiêu đề tối đa 200 ký tự'),
  description: z.string().max(1000, 'Ghi chú tối đa 1000 ký tự').optional(),
  startTime: z.string().min(1, 'Vui lòng chọn thời gian bắt đầu'),
  expectedMinutes: z.coerce
    .number()
    .min(5, 'Thời lượng tối thiểu 5 phút')
    .max(480, 'Thời lượng tối đa 480 phút'),
  isGraded: z.boolean(),
});

export type CreateMeetingFormValues = z.infer<typeof createMeetingSchema>;
export type EditMeetingFormValues = z.infer<typeof editMeetingSchema>;
