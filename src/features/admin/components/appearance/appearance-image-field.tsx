'use client';

import { useRef, useState } from 'react';
import { ImageIcon, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CmsImage } from '@/features/site-settings/components/cms-image';
import { uploadService } from '@/features/upload/services/upload.service';

interface AppearanceImageFieldProps {
  label: string;
  value: string;
  fallback?: string;
  onChange: (nextValue: string) => void;
  previewClassName?: string;
}

// Reusable CMS image input with MinIO upload and live preview
export function AppearanceImageField({
  label,
  value,
  fallback = '/images/logo.svg',
  onChange,
  previewClassName = 'h-24 w-40',
}: AppearanceImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn tệp hình ảnh hợp lệ');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Kích thước ảnh tối đa là 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await uploadService.uploadFile(formData, 'appearance');
      if (!res.success || !res.data?.key) {
        toast.error(res.message || 'Tải ảnh thất bại');
        return;
      }
      onChange(res.data.key);
      toast.success('Đã tải ảnh lên kho lưu trữ');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className={`relative rounded-xl border border-border bg-muted/40 overflow-hidden shrink-0 flex items-center justify-center ${previewClassName}`}
        >
          {value ? (
            <CmsImage
              src={value}
              fallback={fallback}
              alt={label}
              fill
              sizes="240px"
              className="object-contain p-1"
            />
          ) : (
            <ImageIcon className="size-6 text-muted-foreground" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex gap-2">
            <Input
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/logo.svg hoặc đường dẫn MinIO / URL"
            />
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="shrink-0 gap-1.5"
            >
              {isUploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              <span>Tải ảnh</span>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Hỗ trợ ảnh nội bộ (`/images/...`), tải trực tiếp lên MinIO hoặc nhập URL ảnh ngoài.
          </p>
        </div>
      </div>
    </div>
  );
}
