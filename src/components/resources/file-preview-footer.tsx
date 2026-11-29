'use client';

import Link from 'next/link';
import { Download, ExternalLink, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';

interface FilePreviewFooterProps {
  onClose: () => void;
  externalUrl?: string | null;
  detailHref?: string;
  resolvedUrl: string;
  displayName: string;
  ytEmbed: string | null;
  isLinkOnly: boolean;
}

// Footer actions for FilePreviewModal (YouTube link, detail route, new tab fallback, download)
export function FilePreviewFooter({
  onClose,
  externalUrl,
  detailHref,
  resolvedUrl,
  displayName,
  ytEmbed,
  isLinkOnly,
}: FilePreviewFooterProps) {
  return (
    <DialogFooter className="flex flex-row items-center justify-between sm:justify-between pt-3 border-t border-border/50 shrink-0">
      <Button variant="outline" size="sm" onClick={onClose} className="text-xs rounded-xl">
        Đóng
      </Button>

      <div className="flex items-center gap-2">
        {ytEmbed && externalUrl && (
          <Button
            size="sm"
            asChild
            className="bg-red-600 hover:bg-red-700 text-white text-xs rounded-xl gap-1.5"
          >
            <a href={externalUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-3.5" />
              Mở trên YouTube
            </a>
          </Button>
        )}

        {detailHref && (
          <Button size="sm" variant="outline" asChild className="text-xs rounded-xl gap-1.5">
            <Link href={detailHref} onClick={onClose}>
              <Eye className="size-3.5" />
              Xem chi tiết
            </Link>
          </Button>
        )}

        {resolvedUrl && !isLinkOnly && !ytEmbed && (
          <>
            {!detailHref && (
              <Button size="sm" variant="outline" asChild className="text-xs rounded-xl gap-1.5">
                <a href={resolvedUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-3.5" />
                  Mở tab mới
                </a>
              </Button>
            )}
            <Button
              size="sm"
              asChild
              className="bg-cyan-600 hover:bg-cyan-700 text-white text-xs rounded-xl gap-1.5"
            >
              <a
                href={resolvedUrl}
                download={displayName}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download className="size-3.5" />
                Tải tệp tin
              </a>
            </Button>
          </>
        )}

        {isLinkOnly && externalUrl && (
          <Button
            size="sm"
            asChild
            className="bg-purple-600 hover:bg-purple-700 text-white text-xs rounded-xl gap-1.5"
          >
            <a href={externalUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-3.5" />
              Mở liên kết
            </a>
          </Button>
        )}
      </div>
    </DialogFooter>
  );
}
