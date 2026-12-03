'use client';

import { useSyncExternalStore } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Layers } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { TopicProgressItem } from '@/types/analytics';

interface TopicProgressChartProps {
  topics: TopicProgressItem[];
}

interface TopicAxisTickProps {
  x?: number | string;
  y?: number | string;
  payload?: { value?: string };
}

const emptySubscribe = () => () => {};

function TopicAxisTick({ x = 0, y = 0, payload }: TopicAxisTickProps) {
  const title = payload?.value ?? '';
  return (
    <g transform={`translate(${Number(x)},${Number(y)})`}>
      <foreignObject x={-48} y={4} width={96} height={24}>
        <div
          title={title}
          className="truncate line-clamp-1 text-center text-[11px] text-muted-foreground px-1"
        >
          {title}
        </div>
      </foreignObject>
    </g>
  );
}

export function TopicProgressChart({ topics }: TopicProgressChartProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  return (
    <Card className="border-border/80 bg-card/90 shadow-xs">
      <CardHeader className="p-4 sm:p-5 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-primary" />
          <CardTitle className="text-sm sm:text-base font-bold">
            Tiến độ hoàn thành theo Chủ đề
          </CardTitle>
        </div>
        <CardDescription className="text-xs">
          Tỷ lệ hoàn thành trung bình (%) Học liệu, Bài tập và Trắc nghiệm của lớp
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-5">
        {topics.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
            Lớp học chưa có chủ đề nào để thống kê.
          </div>
        ) : (
          <div className="h-64 w-full min-w-0">
            {isMounted ? (
              <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <BarChart data={topics} margin={{ top: 10, right: 16, left: -12, bottom: 16 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="currentColor"
                    className="opacity-15"
                  />
                  <XAxis dataKey="topicTitle" interval={0} height={38} tick={<TopicAxisTick />} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    formatter={(value) => [`${String(value ?? 0)}%`]}
                    contentStyle={{ borderRadius: '12px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="materialCompletionRate"
                    name="Học liệu"
                    fill="#06b6d4"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="assignmentSubmissionRate"
                    name="Bài tập"
                    fill="#f59e0b"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="quizCompletionRate"
                    name="Trắc nghiệm"
                    fill="#8b5cf6"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-xl bg-muted/20 animate-pulse" />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
