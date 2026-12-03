'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Bell, Eye, Search, SlidersHorizontal } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { StudentAnalyticsRow } from '@/types/analytics';

interface StudentAnalyticsTableProps {
  students: StudentAnalyticsRow[];
  scoreThreshold: number;
  completionThreshold: number;
  onScoreThresholdChange: (val: number) => void;
  onCompletionThresholdChange: (val: number) => void;
  onSelectDrilldown: (studentId: string) => void;
  onOpenRemind: (studentIds: string[]) => void;
}

export function StudentAnalyticsTable({
  students,
  scoreThreshold,
  completionThreshold,
  onScoreThresholdChange,
  onCompletionThresholdChange,
  onSelectDrilldown,
  onOpenRemind,
}: StudentAnalyticsTableProps) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'at_risk' | 'excellent'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (filterMode === 'at_risk' && !s.isAtRisk) return false;
      if (filterMode === 'excellent' && s.status !== 'excellent') return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.identityCode.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [students, search, filterMode]);

  const allFilteredIds = filtered.map((s) => s.studentId);
  const isAllSelected =
    allFilteredIds.length > 0 && allFilteredIds.every((id) => selectedIds.includes(id));

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? allFilteredIds : []);
  };

  const toggleOne = (id: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? [...new Set([...prev, id])] : prev.filter((x) => x !== id),
    );
  };

  return (
    <Card className="border-border/80 bg-card/90 shadow-xs overflow-hidden">
      <CardHeader className="p-4 sm:p-5 border-b border-border/50 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base font-bold">Danh sách theo dõi sinh viên</CardTitle>
            <p className="text-xs text-muted-foreground">
              Chọn sinh viên để gửi nhắc nhở hoặc bấm Xem để đối chiếu chi tiết với trung bình lớp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-52">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên, MSSV..."
                className="pl-8.5 h-9 text-xs rounded-xl"
              />
            </div>

            <Select
              value={filterMode}
              onValueChange={(v) => setFilterMode(v as 'all' | 'at_risk' | 'excellent')}
            >
              <SelectTrigger className="w-40 h-9 text-xs rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả ({students.length})</SelectItem>
                <SelectItem value="at_risk">
                  Có nguy cơ ({students.filter((s) => s.isAtRisk).length})
                </SelectItem>
                <SelectItem value="excellent">
                  Xuất sắc ({students.filter((s) => s.status === 'excellent').length})
                </SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              size="sm"
              disabled={selectedIds.length === 0}
              onClick={() => onOpenRemind(selectedIds)}
              className="h-9 text-xs rounded-xl gap-1.5"
            >
              <Bell className="size-3.5" />
              <span>Nhắc nhở ({selectedIds.length})</span>
            </Button>
          </div>
        </div>

        {/* Threshold Selector Bar */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-muted/40 border border-border/60 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <SlidersHorizontal className="size-3.5 text-primary" />
            <span>Ngưỡng cảnh báo nguy cơ:</span>
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Điểm &lt;</span>
            <Select
              value={String(scoreThreshold)}
              onValueChange={(v) => onScoreThresholdChange(Number(v))}
            >
              <SelectTrigger className="w-24 h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="4">4.0</SelectItem>
                <SelectItem value="5">5.0 (Mặc định)</SelectItem>
                <SelectItem value="6.5">6.5</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">hoặc Tiến độ &lt;</span>
            <Select
              value={String(completionThreshold)}
              onValueChange={(v) => onCompletionThresholdChange(Number(v))}
            >
              <SelectTrigger className="w-24 h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30%</SelectItem>
                <SelectItem value="50">50% (Mặc định)</SelectItem>
                <SelectItem value="70">70%</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-10 text-center">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả sinh viên"
                  checked={isAllSelected}
                  onChange={(e) => toggleAll(e.target.checked)}
                  className="size-4 rounded border-border accent-primary cursor-pointer"
                />
              </TableHead>
              <TableHead className="text-xs font-semibold">Sinh viên</TableHead>
              <TableHead className="text-xs font-semibold text-center">Điểm TB</TableHead>
              <TableHead className="text-xs font-semibold text-center">Chuyên cần</TableHead>
              <TableHead className="text-xs font-semibold text-center">Tiến độ</TableHead>
              <TableHead className="text-xs font-semibold">Trạng thái</TableHead>
              <TableHead className="w-24 text-center text-xs font-semibold">Chi tiết</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-xs text-muted-foreground">
                  Không có sinh viên nào phù hợp bộ lọc hiện tại.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((s) => (
                <TableRow key={s.studentId} className="hover:bg-muted/30">
                  <TableCell className="text-center">
                    <input
                      type="checkbox"
                      aria-label={`Chọn ${s.fullName}`}
                      checked={selectedIds.includes(s.studentId)}
                      onChange={(e) => toggleOne(s.studentId, e.target.checked)}
                      className="size-4 rounded border-border accent-primary cursor-pointer"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-8 border border-border/80">
                        <AvatarImage src={s.avatarUrl || undefined} alt={s.fullName} />
                        <AvatarFallback className="text-[11px] font-bold">
                          {s.fullName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{s.fullName}</p>
                        <p className="text-[11px] font-mono text-muted-foreground">
                          {s.identityCode}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center font-mono text-sm font-semibold">
                    {s.finalScore !== null ? s.finalScore.toFixed(1) : '—'}
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs">
                    {s.attendanceScore.toFixed(1)}
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs">
                    {s.completionRate}%
                  </TableCell>
                  <TableCell>
                    {s.isAtRisk ? (
                      <Badge
                        variant="outline"
                        className="border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] gap-1"
                        title={s.riskReasons.join(', ')}
                      >
                        <AlertTriangle className="size-3" />
                        <span>Có nguy cơ</span>
                      </Badge>
                    ) : s.status === 'excellent' ? (
                      <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px]">
                        Xuất sắc
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[11px]">
                        Ổn định
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => onSelectDrilldown(s.studentId)}
                      className="h-7 px-2 text-xs gap-1"
                    >
                      <Eye className="size-3.5" />
                      <span>Xem</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
