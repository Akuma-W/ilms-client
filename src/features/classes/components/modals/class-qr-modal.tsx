'use client';

import { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Download, Link2, QrCode } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ClassQrModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  classTitle: string;
  courseCode: string;
}

export function ClassQrModal({
  isOpen,
  onOpenChange,
  classTitle,
  courseCode,
}: ClassQrModalProps) {
  const qrWrapperRef = useRef<HTMLDivElement>(null);
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);

  const joinUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/classes?joinCode=${encodeURIComponent(courseCode)}`
      : `/classes?joinCode=${encodeURIComponent(courseCode)}`;

  const handleCopy = async (text: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      toast.success(
        type === 'code' ? 'Đã sao chép mã lớp học!' : 'Đã sao chép liên kết mời tham gia lớp!',
      );
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      toast.error('Không thể sao chép vào bộ nhớ tạm.');
    }
  };

  const handleDownloadQr = () => {
    const svgEl = qrWrapperRef.current?.querySelector('svg');
    if (!svgEl) return;

    try {
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgEl);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(svgBlob);

      const image = new Image();
      image.onload = () => {
        const size = 512;
        const padding = 40;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(image, padding, padding, size - padding * 2, size - padding * 2);

        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = `class-qr-${courseCode}.png`;
        link.click();
        URL.revokeObjectURL(blobUrl);
        toast.success('Đã tải xuống ảnh QR lớp học!');
      };
      image.src = blobUrl;
    } catch {
      toast.error('Không thể tải ảnh QR. Vui lòng thử lại.');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader className="space-y-1.5 text-center">
          <div className="mx-auto mb-1 flex size-11 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <QrCode className="size-5" />
          </div>
          <DialogTitle className="text-center text-lg font-bold text-foreground">
            Mã QR Tham gia Lớp học
          </DialogTitle>
          <DialogDescription className="text-center text-xs text-muted-foreground line-clamp-2">
            Quét mã QR hoặc chia sẻ liên kết cho sinh viên để tham gia lớp{' '}
            <strong className="text-foreground">{classTitle}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <div
            ref={qrWrapperRef}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <QRCodeSVG value={joinUrl} size={210} level="M" />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 px-4 py-2">
            <span className="text-xs text-muted-foreground">Mã lớp:</span>
            <span className="font-mono text-base font-bold tracking-widest text-foreground">
              {courseCode}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleCopy(courseCode, 'code')}
              className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
              aria-label="Sao chép mã lớp"
            >
              {copiedType === 'code' ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </Button>
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleCopy(joinUrl, 'link')}
              className="h-10 rounded-xl gap-1.5 text-xs font-semibold"
            >
              {copiedType === 'link' ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Link2 className="size-3.5" />
              )}
              <span>Sao chép link</span>
            </Button>

            <Button
              type="button"
              onClick={handleDownloadQr}
              className="h-10 rounded-xl gap-1.5 text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white"
            >
              <Download className="size-3.5" />
              <span>Tải ảnh QR</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
