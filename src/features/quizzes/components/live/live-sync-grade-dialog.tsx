'use client';

import { useEffect, useState } from 'react';
import { Database, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { gradeCategoriesService } from '@/features/grades/services/grade-categories.service';
import type { GradeCategory } from '@/types/grade';
import { quizLiveService } from '../../services/quiz-live.service';

interface LiveSyncGradeDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  pin: string;
  classId?: string;
}

// Modal dialog allowing host teacher to synchronize live arena scores into gradebook
export function LiveSyncGradeDialog({
  isOpen,
  onOpenChange,
  pin,
  classId,
}: LiveSyncGradeDialogProps) {
  const [categories, setCategories] = useState<GradeCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [bonusTop1, setBonusTop1] = useState(0.5);
  const [bonusTop2, setBonusTop2] = useState(0.3);
  const [bonusTop3, setBonusTop3] = useState(0.2);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);

  // Clamp grade points within bounds [0, 10]
  const clampScore = (v: number) => Math.min(10, Math.max(0, Math.round(v * 10) / 10));

  // Fetch available grade categories from current classroom
  useEffect(() => {
    if (!isOpen || !classId) return;
    let isMounted = true;
    setIsLoadingCategories(true);

    gradeCategoriesService
      .getCategories(classId)
      .then((data) => {
        if (!isMounted) return;
        setCategories(data);
        if (data.length > 0) {
          setCategoryId(data[0].id);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingCategories(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, classId]);

  // Handle grade sync to PostgreSQL gradebook
  const handleSyncGrades = async () => {
    if (!categoryId) return;
    setIsSyncing(true);
    try {
      const res = await quizLiveService.syncGrades(pin, {
        categoryId,
        bonusTop1,
        bonusTop2,
        bonusTop3,
      });
      setSyncSuccessMsg(
        `Đã đồng bộ thành công ${res.syncedStudentsCount} sinh viên vào cột điểm "${res.categoryName}"!`,
      );
      setTimeout(() => onOpenChange(false), 2000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi đồng bộ điểm');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <Database className="h-5 w-5 text-emerald-400" />
            Đồng Bộ Điểm Vào Sổ Điểm Lớp Học
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-400">
            Quy đổi kết quả thi trực tiếp sang thang điểm 10 và lưu vào sổ điểm lớp.
          </DialogDescription>
        </DialogHeader>

        {syncSuccessMsg ? (
          <div className="py-6 text-center text-sm font-semibold text-emerald-400 animate-in fade-in">
            {syncSuccessMsg}
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {/* Category Select */}
            <div>
              <Label htmlFor="catId" className="text-xs text-slate-300 font-semibold">
                Chọn Cột Điểm Đích:
              </Label>
              {isLoadingCategories ? (
                <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
                  <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
                  Đang tải danh mục điểm của lớp...
                </div>
              ) : categories.length > 0 ? (
                <select
                  id="catId"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full mt-1.5 h-10 px-3 rounded-md bg-slate-950 border border-slate-700 text-white text-sm focus:outline-hidden focus:border-purple-500"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({Math.round(cat.weight * 100)}%)
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id="catId"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  placeholder="Nhập UUID cột điểm lớp học"
                  className="bg-slate-950 border-slate-700 text-white mt-1.5"
                />
              )}
            </div>

            {/* Bonus Points Config */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-slate-300 font-semibold">Điểm Thưởng Xếp Hạng:</span>
                <span className="text-[11px] text-slate-400">Thang điểm 0 – 10đ</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-[11px] text-amber-400 font-semibold">Cộng Top 1</Label>
                  <Input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    value={bonusTop1}
                    onChange={(e) => setBonusTop1(clampScore(parseFloat(e.target.value) || 0))}
                    className="bg-slate-950 border-slate-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label className="text-[11px] text-slate-300 font-semibold">Cộng Top 2</Label>
                  <Input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    value={bonusTop2}
                    onChange={(e) => setBonusTop2(clampScore(parseFloat(e.target.value) || 0))}
                    className="bg-slate-950 border-slate-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label className="text-[11px] text-amber-600 font-semibold">Cộng Top 3</Label>
                  <Input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    value={bonusTop3}
                    onChange={(e) => setBonusTop3(clampScore(parseFloat(e.target.value) || 0))}
                    className="bg-slate-950 border-slate-700 text-white mt-1"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="mt-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSyncing}
            className="border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
          >
            Hủy
          </Button>
          {!syncSuccessMsg && (
            <Button
              onClick={handleSyncGrades}
              disabled={isSyncing || !categoryId}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
            >
              {isSyncing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Đang đồng bộ...
                </>
              ) : (
                'Xác nhận Đồng bộ'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
