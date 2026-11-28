'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { TOOL_ICON_MAP } from '@/config';
import { cn } from '@/lib/utils';
import type { ToolInformation } from '@/types/tool';

interface ToolsClientProps {
  tools: ToolInformation[];
}

const TOOL_HIGHLIGHTS: Record<
  string,
  { badge: string; badgeClass: string; highlights: string[]; ctaLabel: string }
> = {
  random: {
    badge: 'Tiện ích lớp học',
    badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    highlights: [
      'Nạp nhanh danh sách sinh viên từ lớp học hoặc file CSV/Excel',
      'Hỗ trợ bật trọng số xác suất và chế độ tự loại lựa chọn',
      'Lưu tạm 2 giờ theo phiên, hỗ trợ âm thanh & pháo hoa chúc mừng',
    ],
    ctaLabel: 'Mở Vòng xoay ngẫu nhiên',
  },
  assistant: {
    badge: 'Trợ lý AI Edu',
    badgeClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    highlights: [
      'Giải đáp kiến thức dựa trên giáo trình & học liệu lớp học',
      'Gợi ý đề ôn tập, câu hỏi trắc nghiệm và tóm tắt bài giảng',
      'Đồng hành cá nhân hóa lộ trình học tập 24/7',
    ],
    ctaLabel: 'Khám phá Trợ lý AI',
  },
};

export function ToolsClient({ tools }: ToolsClientProps) {
  return (
    <div className="min-h-screen bg-background py-12 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 text-sm font-bold"
          >
            <Sparkles className="w-4 h-4" />
            <span>KEIVerse Tools</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight"
          >
            Bộ Công Cụ{' '}
            <span className="bg-linear-to-r from-galaxy-blue via-indigo-500 to-galaxy-purple dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              Hỗ Trợ Học Tập
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            Nâng cao hiệu quả giảng dạy và tương tác lớp học với các công cụ tiện ích trực quan và
            trợ lý AI thông minh.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {tools.map((tool, idx) => {
            const Icon = TOOL_ICON_MAP[tool.icon];
            const extra = TOOL_HIGHLIGHTS[tool.icon] || TOOL_HIGHLIGHTS.random;

            return (
              <Link key={idx} href={tool.href} className="group block h-full">
                <Card className="p-0 rounded-xl border-border bg-card shadow-sm hover:shadow-xl hover:border-indigo-400/60 dark:hover:border-indigo-500/60 transition-all hover:-translate-y-1 relative overflow-hidden">
                  <div className="h-2 w-full bg-galaxy opacity-85" />
                  <CardContent className="px-6 sm:px-8 py-3 flex flex-col h-full gap-5">
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={cn(
                          'w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110',
                          tool.bg,
                        )}
                      >
                        <Icon className={cn('w-7 h-7', tool.color)} />
                      </div>
                      <Badge
                        variant="outline"
                        className={cn('text-xs font-semibold', extra.badgeClass)}
                      >
                        {extra.badge}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                        {tool.title}
                      </h2>
                      <p className="text-base text-muted-foreground leading-relaxed">
                        {tool.description}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-2 border-t border-border/70 flex-1">
                      {extra.highlights.map((point, pIdx) => (
                        <li
                          key={pIdx}
                          className="flex items-start gap-2 text-sm text-muted-foreground"
                        >
                          <CheckCircle2 className="size-4 text-emerald-500 mt-0.5 shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pb-2 flex items-center gap-2 text-sm font-bold text-primary">
                      <span>{extra.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
