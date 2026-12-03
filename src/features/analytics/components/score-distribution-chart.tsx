'use client';

import { useSyncExternalStore } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ScoreDistributionBucket } from '@/types/analytics';

interface ScoreDistributionChartProps {
  data: ScoreDistributionBucket[];
}

const BUCKET_COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];
const emptySubscribe = () => () => {};

export function ScoreDistributionChart({ data }: ScoreDistributionChartProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  return (
    <Card className="border-border/80 bg-card/90 shadow-xs">
      <CardHeader className="p-4 sm:p-5 border-b border-border/50">
        <div className="flex items-center gap-2">
          <BarChart3 className="size-4 text-primary" />
          <CardTitle className="text-sm sm:text-base font-bold">Phổ điểm lớp học</CardTitle>
        </div>
        <CardDescription className="text-xs">
          Phân bố số lượng sinh viên theo 4 mức điểm tổng kết (thang 10)
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-5">
        <div className="h-64 w-full min-w-0">
          {isMounted ? (
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-15" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [`${String(value ?? 0)} sinh viên`, 'Số lượng']}
                  contentStyle={{
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {data.map((entry, idx) => (
                    <Cell key={entry.key} fill={BUCKET_COLORS[idx % BUCKET_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-xl bg-muted/20 animate-pulse" />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
