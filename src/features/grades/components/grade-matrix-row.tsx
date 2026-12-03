import { Layers } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { TableCell, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { formatScore, getLetterGradeStyle } from '../utils/grade.utils';
import type { ClassGradeMatrixRow, GradeCategory, GradeOverrideInfo } from '@/types/grade';

interface GradeMatrixRowProps {
  row: ClassGradeMatrixRow;
  categories: GradeCategory[];
  index: number;
  isEditing: boolean;
  draftScores?: Record<string, number | null>;
  onScoreChange?: (studentId: string, categoryId: string, val: number | null) => void;
  onOpenBreakdown?: (
    categoryId: string,
    categoryName: string,
    studentId: string,
    studentName: string,
  ) => void;
  computedFinalScore?: number | null;
}

export function GradeMatrixRow({
  row,
  categories,
  index,
  isEditing,
  draftScores,
  onScoreChange,
  onOpenBreakdown,
  computedFinalScore,
}: GradeMatrixRowProps) {
  const finalScore =
    isEditing && computedFinalScore !== undefined ? computedFinalScore : row.finalScore;
  const rankStyle = getLetterGradeStyle(finalScore);

  return (
    <TableRow className="border-b border-border/60 hover:bg-muted/40 transition-colors">
      {/* Index */}
      <TableCell className="py-3 px-3 text-center text-xs sm:text-sm text-muted-foreground font-mono">
        {index + 1}
      </TableCell>

      {/* Student Code */}
      <TableCell className="py-3 px-4 font-mono text-xs sm:text-sm text-muted-foreground">
        {row.studentCode}
      </TableCell>

      {/* Student Info */}
      <TableCell className="py-3 px-4">
        <div className="flex items-center gap-3">
          <Avatar className="size-9 border border-border/80 shrink-0">
            <AvatarImage src={row.avatarUrl || undefined} alt={row.studentName} />
            <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
              {row.studentName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="text-sm sm:text-base font-medium text-foreground truncate">
              {row.studentName}
            </span>
            <span className="text-xs text-muted-foreground truncate">{row.studentEmail}</span>
          </div>
        </div>
      </TableCell>

      {/* Category Scores */}
      {categories.map((cat) => {
        const currentScore = draftScores ? draftScores[cat.id] : row.scores[cat.id];
        const overrideInfo: GradeOverrideInfo | undefined = row.overrides?.[cat.id];
        const publishedScore =
          row.publishedScores?.[cat.id] ?? overrideInfo?.publishedScore ?? null;
        const hasTooltipInfo = Boolean(overrideInfo?.isOverridden || overrideInfo?.isUnpublished);
        const isInvalid =
          currentScore !== null &&
          currentScore !== undefined &&
          (currentScore < 0 || currentScore > 10);

        const tooltipBody = hasTooltipInfo ? (
          <TooltipContent side="top" className="max-w-64 space-y-1 text-xs">
            {overrideInfo?.isOverridden && (
              <p className="font-semibold text-amber-300">Điểm đã được giảng viên điều chỉnh</p>
            )}
            {overrideInfo?.rawScore !== null && overrideInfo?.rawScore !== undefined && (
              <p>
                Điểm hệ thống đã tính:{' '}
                <span className="font-mono font-bold">{formatScore(overrideInfo.rawScore)}</span>
              </p>
            )}
            <p>
              Trạng thái công bố:{' '}
              <span className="font-mono font-bold">
                {publishedScore !== null && publishedScore !== undefined
                  ? formatScore(publishedScore)
                  : 'Chưa công bố'}
              </span>
            </p>
            {overrideInfo?.reason && (
              <p className="text-[11px] opacity-80">Lý do: {overrideInfo.reason}</p>
            )}
          </TooltipContent>
        ) : null;

        if (isEditing) {
          const inputControl = (
            <Input
              type="number"
              min={0}
              max={10}
              step={0.25}
              value={currentScore ?? ''}
              onChange={(e) => {
                const val = e.target.value === '' ? null : parseFloat(e.target.value);
                onScoreChange?.(row.studentId, cat.id, isNaN(val as number) ? null : val);
              }}
              className={cn(
                'w-15 text-center h-8 text-xs font-semibold rounded-lg transition-colors p-1',
                isInvalid
                  ? 'border-rose-500 bg-rose-500/10 text-rose-600 focus-visible:ring-rose-500 font-bold'
                  : overrideInfo?.isOverridden
                    ? 'border-amber-500/70 bg-amber-500/5 focus-visible:ring-amber-500'
                    : 'border-primary/40 focus-visible:ring-primary',
              )}
              placeholder="—"
              title={isInvalid ? 'Điểm số phải từ 0 đến 10' : undefined}
            />
          );

          return (
            <TableCell key={cat.id} className="py-2 px-1 text-center w-36">
              <div className="flex items-center justify-center gap-1">
                {/* Quick -0.25 button */}
                <button
                  type="button"
                  onClick={() => {
                    const base = currentScore ?? 0;
                    const next = Math.max(0, parseFloat((base - 0.25).toFixed(2)));
                    onScoreChange?.(row.studentId, cat.id, next);
                  }}
                  className="size-6.5 rounded-md border border-border bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground text-xs flex items-center justify-center transition-colors font-bold cursor-pointer"
                  title="Giảm 0.25 điểm"
                >
                  -
                </button>

                {hasTooltipInfo ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>{inputControl}</TooltipTrigger>
                      {tooltipBody}
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  inputControl
                )}

                {/* Quick +0.25 button */}
                <button
                  type="button"
                  onClick={() => {
                    const base = currentScore ?? 0;
                    const next = Math.min(10, parseFloat((base + 0.25).toFixed(2)));
                    onScoreChange?.(row.studentId, cat.id, next);
                  }}
                  className="size-6.5 rounded-md border border-border bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground text-xs flex items-center justify-center transition-colors font-bold cursor-pointer"
                  title="Cộng 0.25 điểm"
                >
                  +
                </button>
              </div>
            </TableCell>
          );
        }

        const scoreContent = (
          <span
            className={cn(
              'px-1.5 py-0.5 rounded-md',
              overrideInfo?.isOverridden &&
                'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30',
              !overrideInfo?.isOverridden &&
                overrideInfo?.isUnpublished &&
                'border border-dashed border-amber-500/50 text-muted-foreground',
            )}
          >
            {formatScore(currentScore)}
          </span>
        );

        return (
          <TableCell key={cat.id} className="py-3 px-3 text-center font-medium text-sm w-32">
            <div className="inline-flex items-center justify-center gap-1.5">
              {hasTooltipInfo ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>{scoreContent}</TooltipTrigger>
                    {tooltipBody}
                  </Tooltip>
                </TooltipProvider>
              ) : (
                scoreContent
              )}

              {onOpenBreakdown && (
                <button
                  type="button"
                  onClick={() => onOpenBreakdown(cat.id, cat.name, row.studentId, row.studentName)}
                  className="text-muted-foreground hover:text-purple-600 dark:hover:text-purple-400 p-0.5 rounded transition-colors cursor-pointer"
                  title="Xem phân rã điểm thành phần"
                >
                  <Layers className="size-3" />
                </button>
              )}
            </div>
          </TableCell>
        );
      })}

      {/* Computed Final Score */}
      <TableCell className="py-3 px-4 text-center w-28">
        <span
          className={cn(
            'inline-flex items-center justify-center font-medium text-sm px-2.5 py-1 rounded-md w-16 mx-auto',
            rankStyle.scoreClass,
          )}
        >
          {formatScore(finalScore)}
        </span>
      </TableCell>

      {/* Letter Grade */}
      <TableCell className="py-3 px-4 text-center w-36">
        <Badge
          variant="outline"
          className={cn(
            'w-32 justify-center font-medium text-xs py-1 whitespace-nowrap shadow-none',
            rankStyle.badgeClass,
          )}
        >
          {rankStyle.label}
        </Badge>
      </TableCell>
    </TableRow>
  );
}
