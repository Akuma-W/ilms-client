'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, FileText, Globe, Loader2, Presentation } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import 'katex/dist/katex.min.css';
import { Button } from '@/components/ui/button';
import { getYouTubeEmbedUrl } from '@/features/topics/utils/resource.utils';
import { getCleanDisplayName, resolveStorageUrl } from '@/features/upload/utils/file.utils';
import { clientApiClient } from '@/lib/api/client-api-client';
import type { Material } from '@/types/material';

interface MaterialContentViewerProps {
  material: Material;
  progressPercent?: number;
  allowFreeSeek?: boolean;
  onReportProgress: (percent: number) => void;
  onDownload: () => Promise<void>;
}

// Extracts readable Markdown string from lesson structuredContent JSON
function extractMarkdownText(material: Material): string {
  const sc = material.structuredContent;
  if (sc && typeof sc === 'object') {
    if (typeof sc.markdown === 'string') return sc.markdown;
    if (typeof sc.content === 'string') return sc.content;
    if (typeof sc.body === 'string') return sc.body;
  }
  return material.description || 'Chưa có nội dung bài học.';
}

// Renders Video, PDF, Image, Markdown Lesson, DOCX, Slide, or External Link inside Hybrid Reader
export function MaterialContentViewer({
  material,
  progressPercent,
  allowFreeSeek = false,
  onReportProgress,
  onDownload,
}: MaterialContentViewerProps) {
  const effectiveProgress =
    progressPercent ?? material.progressPercent ?? (material.isCompleted ? 100 : 0);
  const rawUrl = material.externalUrl || material.fileUrl || '';
  const resolvedUrl = rawUrl ? resolveStorageUrl(rawUrl) : '';
  const lowerUrl = rawUrl.split('?')[0].toLowerCase();
  const displayName = getCleanDisplayName(rawUrl, material.title);
  const ytEmbed = getYouTubeEmbedUrl(material.externalUrl || material.fileUrl);

  const isVideo =
    Boolean(ytEmbed) ||
    material.materialType === 'video' ||
    ['.mp4', '.webm', '.mov', '.mkv'].some((ext) => lowerUrl.endsWith(ext));
  const isPdf = material.materialType === 'pdf' || lowerUrl.endsWith('.pdf');
  const isImage =
    material.materialType === 'image' ||
    ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].some((ext) => lowerUrl.endsWith(ext));
  const isLesson = material.materialType === 'lesson';
  const isDocx = material.materialType === 'document' && lowerUrl.endsWith('.docx');
  const isLinkOnly =
    material.materialType === 'link' || (!resolvedUrl && Boolean(material.externalUrl));

  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [loadingDocx, setLoadingDocx] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const maxWatchedTimeRef = useRef<number>(0);
  const hasInitializedVideoRef = useRef<boolean>(false);

  useEffect(() => {
    maxWatchedTimeRef.current = 0;
    hasInitializedVideoRef.current = false;
  }, [material.id]);

  // Sync allowed forward seek ceiling with persisted material progress percentage
  useEffect(() => {
    const video = videoRef.current;
    if (allowFreeSeek || !video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const progressTime =
      effectiveProgress >= 100 ? video.duration : (effectiveProgress / 100) * video.duration;
    if (progressTime > maxWatchedTimeRef.current) {
      maxWatchedTimeRef.current = progressTime;
    }
    if (!hasInitializedVideoRef.current && effectiveProgress > 0 && effectiveProgress < 100) {
      hasInitializedVideoRef.current = true;
      video.currentTime = progressTime;
    }
  }, [effectiveProgress, allowFreeSeek]);

  useEffect(() => {
    if (!isDocx || !resolvedUrl) {
      setDocxHtml(null);
      return;
    }
    let mounted = true;
    setLoadingDocx(true);
    const loadDocx = async () => {
      let targetUrl = resolvedUrl;
      if (resolvedUrl.includes('/storage/file?path=')) {
        const pathParam = resolvedUrl.split('path=')[1]?.split('&')[0];
        if (pathParam) {
          const urlRes = await clientApiClient<{ url: string }>(`/storage/url?path=${pathParam}`);
          if (urlRes.success && urlRes.data?.url) {
            targetUrl = urlRes.data.url.startsWith('/')
              ? `${resolvedUrl.split('/api/v1')[0]}${urlRes.data.url}`
              : urlRes.data.url;
          }
        }
      }
      const res = await fetch(targetUrl);
      const buffer = await res.arrayBuffer();
      const mammoth = await import('mammoth');
      const out = await mammoth.convertToHtml({ arrayBuffer: buffer });
      if (mounted) setDocxHtml(out.value);
    };

    void loadDocx()
      .catch(() => {
        if (mounted) setDocxHtml(null);
      })
      .finally(() => {
        if (mounted) setLoadingDocx(false);
      });
    return () => {
      mounted = false;
    };
  }, [isDocx, resolvedUrl]);

  if (isLesson) {
    const markdown = extractMarkdownText(material);
    return (
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-4">
        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-p:leading-relaxed">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeKatex]}>
            {markdown}
          </ReactMarkdown>
        </div>
        <div className="pt-4 border-t border-border/60 flex justify-end">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onReportProgress(100)}
            className="text-xs"
          >
            Đánh dấu đã đọc xong bài học
          </Button>
        </div>
      </div>
    );
  }

  if (isVideo) {
    return (
      <div className="space-y-1.5">
        <div className="w-full aspect-video rounded-2xl overflow-hidden border border-border bg-black shadow-sm">
          {ytEmbed ? (
            <iframe
              src={ytEmbed}
              title={material.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              ref={videoRef}
              src={resolvedUrl}
              controls
              onLoadedMetadata={(e) => {
                if (allowFreeSeek) return;
                const video = e.currentTarget;
                if (video.duration <= 0) return;
                const progressTime =
                  effectiveProgress >= 100
                    ? video.duration
                    : (effectiveProgress / 100) * video.duration;
                maxWatchedTimeRef.current = Math.max(maxWatchedTimeRef.current, progressTime);
                if (!hasInitializedVideoRef.current) {
                  hasInitializedVideoRef.current = true;
                  if (effectiveProgress > 0 && effectiveProgress < 100) {
                    video.currentTime = progressTime;
                  }
                }
              }}
              onSeeking={(e) => {
                if (allowFreeSeek) return;
                const video = e.currentTarget;
                if (video.currentTime > maxWatchedTimeRef.current + 1.5) {
                  video.currentTime = maxWatchedTimeRef.current;
                }
              }}
              onTimeUpdate={(e) => {
                const video = e.currentTarget;
                if (allowFreeSeek) {
                  if (video.duration > 0) {
                    onReportProgress((video.currentTime / video.duration) * 100);
                  }
                  return;
                }
                if (
                  video.currentTime > maxWatchedTimeRef.current &&
                  video.currentTime <= maxWatchedTimeRef.current + 2.5
                ) {
                  maxWatchedTimeRef.current = video.currentTime;
                }
                if (video.duration > 0) {
                  const watched = Math.min(video.currentTime, maxWatchedTimeRef.current);
                  const pct = (watched / video.duration) * 100;
                  onReportProgress(pct);
                }
              }}
              onEnded={() => onReportProgress(100)}
              className="w-full h-full object-contain"
            >
              Trình duyệt không hỗ trợ phát video trực tiếp.
            </video>
          )}
        </div>
        {!ytEmbed && !allowFreeSeek && (
          <p className="text-xs text-muted-foreground">
            Bạn có thể tua lại hoặc tua tới vị trí tiến độ đã học; thao tác tua vượt trước phần chưa
            học sẽ tự động quay về mốc hợp lệ.
          </p>
        )}
      </div>
    );
  }

  if (isPdf) {
    return (
      <iframe
        src={resolvedUrl}
        title={material.title}
        className="w-full h-[72vh] rounded-2xl border border-border bg-background shadow-sm"
      />
    );
  }

  if (isImage) {
    return (
      <div className="w-full rounded-2xl border border-border bg-muted/20 p-4 flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolvedUrl}
          alt={material.title}
          className="max-h-[72vh] max-w-full object-contain rounded-xl"
        />
      </div>
    );
  }

  if (isDocx) {
    if (loadingDocx) {
      return (
        <div className="py-16 flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card text-muted-foreground">
          <Loader2 className="size-6 animate-spin text-primary" />
          <p className="text-sm">Đang chuyển đổi tài liệu Word để hiển thị...</p>
        </div>
      );
    }
    if (docxHtml) {
      return (
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 max-h-[72vh] overflow-y-auto">
          <div
            className="prose prose-slate dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: docxHtml }}
          />
        </div>
      );
    }
  }

  if (isLinkOnly && material.externalUrl) {
    return (
      <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 p-8 text-center space-y-4">
        <div className="size-14 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto">
          <Globe className="size-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-foreground">{material.title}</h3>
          <p className="text-sm text-muted-foreground break-all font-mono">
            {material.externalUrl}
          </p>
        </div>
        <Button asChild onClick={() => onReportProgress(100)} className="gap-2">
          <a href={material.externalUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="size-4" />
            <span>Mở liên kết học liệu</span>
          </a>
        </Button>
      </div>
    );
  }

  const isSlide = material.materialType === 'slide';
  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-4">
      <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
        {isSlide ? <Presentation className="size-7" /> : <FileText className="size-7" />}
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="text-lg font-bold text-foreground">{displayName}</h3>
        <p className="text-sm text-muted-foreground">
          Định dạng này không xem trực tiếp trên trình duyệt. Khi bạn tải tệp về để học ngoại tuyến,
          hệ thống sẽ ghi nhận hoàn thành 100% học liệu này.
        </p>
      </div>
      {resolvedUrl && (
        <Button asChild onClick={() => void onDownload()} className="gap-2">
          <a href={resolvedUrl} download={displayName} target="_blank" rel="noopener noreferrer">
            <Download className="size-4" />
            <span>Tải học liệu về máy</span>
          </a>
        </Button>
      )}
    </div>
  );
}
