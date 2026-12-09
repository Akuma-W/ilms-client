'use client';

import { ExternalLink, MessageSquare, Send, Star } from 'lucide-react';
import { Button } from '../ui/button';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CONTACT_FORM_CONFIG, WEB3FORMS_ACCESS_KEY } from '@/config';
import { useSiteSettings } from '@/features/site-settings/components/site-settings-provider';
import { feedbackMetricsService } from '@/features/site-settings/services/feedback-metrics.service';
import { toast } from 'sonner';
import type { Feedback } from '@/types/contact';
import { Form, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';

const ContactSchema = z.object({
  name: z.string().min(1, 'Vui lòng nhập tên'),
  email: z.string().email('Email không hợp lệ'),
  message: z.string().min(10, 'Nội dung quá ngắn'),
  type: z.enum(['contact', 'feedback']),
});

interface ContactSectionProps {
  defaultType: 'contact' | 'feedback';
}

export function ContactSection({ defaultType = 'contact' }: ContactSectionProps) {
  const { contact } = useSiteSettings();
  const feedbackCfg = contact.feedbackService;

  const form = useForm({
    resolver: zodResolver(ContactSchema),
    defaultValues: {
      name: '',
      email: '',
      message: '',
      type: defaultType,
    },
  });

  const type = form.watch('type');
  const config = CONTACT_FORM_CONFIG[type];
  const isExternalLink =
    feedbackCfg?.provider === 'external_link' && Boolean(feedbackCfg.externalFormUrl?.trim());

  async function onSubmit(values: Feedback) {
    try {
      if (feedbackCfg?.provider === 'formspree' && feedbackCfg.formspreeEndpoint?.trim()) {
        const res = await fetch(feedbackCfg.formspreeEndpoint.trim(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            ...values,
            _subject:
              values.type === 'feedback'
                ? '[Feedback] Người dùng gửi phản hồi'
                : '[Contact] Người dùng liên hệ',
          }),
        });
        if (!res.ok) throw new Error('Formspree delivery failed');
      } else {
        const accessKey = feedbackCfg?.web3formsAccessKey?.trim() || WEB3FORMS_ACCESS_KEY;
        if (!accessKey) {
          toast.error('Chưa cấu hình Web3Forms Access Key trong quản trị CMS');
          return;
        }

        const payload = {
          access_key: accessKey,
          from_name: values.name || 'KEIVerse LMS',
          replyto: values.email,
          ...values,
          subject:
            values.type === 'feedback'
              ? '[Feedback] Người dùng gửi phản hồi'
              : '[Contact] Người dùng liên hệ',
          botcheck: false,
        };

        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Gửi biểu mẫu thất bại');
      }

      if (values.type === 'feedback') {
        void feedbackMetricsService.recordPing().catch(() => {});
      }

      toast.success('Gửi thành công');
      form.reset({
        name: '',
        email: '',
        message: '',
        type: defaultType,
      });
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : 'Gửi thất bại');
    }
  }

  return (
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto bg-linear-to-br from-slate-900 via-indigo-950 to-purple-950 border border-indigo-400/20 rounded-[2rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl shadow-indigo-950/30">
        {/* Decorative circles */}
        <div className="absolute -top-12 -right-12 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div>
            <div className="inline-flex p-3.5 bg-indigo-500/15 border border-indigo-400/25 rounded-2xl mb-6 shadow-xs">
              {config.icon === 'message' ? (
                <MessageSquare className="w-8 h-8 text-cyan-300" />
              ) : (
                <Star className="w-8 h-8 text-amber-300" />
              )}
            </div>

            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-white">
              {config.title}
            </h2>

            <p className="text-slate-300 mb-6 leading-relaxed">{config.description}</p>
          </div>

          {/* Form Feedback or External Form Link */}
          {isExternalLink ? (
            <div className="lg:col-span-2 bg-slate-950/65 p-6 md:p-8 rounded-2xl backdrop-blur-md border border-white/15 shadow-inner space-y-4">
              <h3 className="text-xl font-bold text-white">Gửi góp ý qua biểu mẫu trực tuyến</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Nhấn nút bên dưới để mở biểu mẫu phản hồi &amp; liên hệ chính thức trên tab mới.
              </p>
              <Button
                asChild
                size="lg"
                className="gap-2 bg-linear-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-950/50"
              >
                <a
                  href={feedbackCfg?.externalFormUrl?.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{config.submitLabel}</span>
                  <ExternalLink className="size-4" />
                </a>
              </Button>
            </div>
          ) : (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="lg:col-span-2 space-y-4 bg-slate-950/65 p-6 md:p-7 rounded-2xl backdrop-blur-md border border-white/15 shadow-inner"
              >
                {/* Switch type */}
                <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-slate-900/90 border border-white/10 rounded-xl mb-4">
                  {(['contact', 'feedback'] as const).map((t) => (
                    <Button
                      key={t}
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        form.setValue('type', t);
                        form.clearErrors();
                      }}
                      className={
                        type === t
                          ? 'py-2 text-sm font-semibold rounded-lg bg-linear-to-r from-blue-600 to-indigo-600 text-white hover:text-white hover:opacity-95 shadow-xs transition-all'
                          : 'py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-all'
                      }
                    >
                      {t === 'contact' ? 'Liên hệ' : 'Góp ý'}
                    </Button>
                  ))}
                </div>

                {/* Name */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="name" className="text-slate-200 font-medium">
                        Họ và tên
                      </FormLabel>
                      <Input
                        {...field}
                        id="name"
                        autoComplete="name"
                        placeholder="Nhập họ và tên của bạn"
                        className="bg-slate-900/75 border-slate-700/80 text-white placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-cyan-400/30 rounded-xl"
                      />
                      <FormMessage className="text-rose-300" />
                    </FormItem>
                  )}
                />

                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="email" className="text-slate-200 font-medium">
                        Email
                      </FormLabel>
                      <Input
                        {...field}
                        id="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        className="bg-slate-900/75 border-slate-700/80 text-white placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-cyan-400/30 rounded-xl"
                      />
                      <FormMessage className="text-rose-300" />
                    </FormItem>
                  )}
                />

                {/* Message */}
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="message" className="text-slate-200 font-medium">
                        Nội dung
                      </FormLabel>
                      <Textarea
                        {...field}
                        id="message"
                        rows={4}
                        placeholder="Chia sẻ ý kiến đóng góp hoặc nội dung cần hỗ trợ..."
                        className="bg-slate-900/75 border-slate-700/80 text-white placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-cyan-400/30 rounded-xl"
                      />
                      <FormMessage className="text-rose-300" />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-linear-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-blue-950/50 transition-all"
                >
                  {config.submitLabel}
                  <Send className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </Form>
          )}
        </div>
      </div>
    </div>
  );
}
