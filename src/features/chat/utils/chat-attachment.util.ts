import { toast } from 'sonner';
import { getMaterialBadgeConfig } from '@/features/topics/utils/resource.utils';
import {
  getCleanDisplayName,
  inferMaterialTypeFromFileName,
  resolveStorageUrl,
} from '@/features/upload/utils/file.utils';
import type { ChatMessageItem } from '@/types/chat';
import type { PreviewItem } from '@/types/preview';
import { chatMessagesService } from '../services/chat-messages.service';

// Builds a FilePreviewModal item from a chat image or file message
export function chatAttachmentToPreviewItem(message: ChatMessageItem): PreviewItem | null {
  if (!message.attachmentUrl) return null;
  const displayName =
    message.attachmentName?.trim() || getCleanDisplayName(message.attachmentUrl, 'Tệp đính kèm');
  const fileType =
    message.messageType === 'image' ? 'image' : inferMaterialTypeFromFileName(displayName);
  const badge = getMaterialBadgeConfig(fileType);

  return {
    id: message.id,
    title: displayName,
    fileUrl: message.attachmentUrl,
    fileName: displayName,
    fileSize: message.attachmentSize ?? undefined,
    fileType,
    badgeLabel: badge.label,
    badgeBg: badge.bg,
    badgeText: badge.text,
    badgeBorder: badge.border,
    createdAt: message.sendAt,
  };
}

// Resolves a reachable attachment URL across MinIO and local storage drivers
export async function resolveChatAttachmentUrl(
  roomId: string,
  message: ChatMessageItem,
): Promise<string | null> {
  const presigned = await chatMessagesService.getAttachmentUrl(roomId, message.id);
  if (presigned && (presigned.startsWith('http://') || presigned.startsWith('https://'))) {
    return presigned;
  }
  if (message.attachmentUrl) {
    return resolveStorageUrl(message.attachmentUrl);
  }
  return null;
}

// Triggers a direct browser download for a chat attachment with its original filename
export async function downloadChatAttachment(
  roomId: string,
  message: ChatMessageItem,
): Promise<void> {
  const fileName =
    message.attachmentName?.trim() || getCleanDisplayName(message.attachmentUrl, 'tai-lieu');
  const targetUrl = await resolveChatAttachmentUrl(roomId, message);
  if (!targetUrl) {
    toast.error('Không thể tải tài liệu. Tệp có thể đã bị xóa hoặc không khả dụng.');
    return;
  }

  try {
    const isProxyUrl = targetUrl.includes('/storage/file');
    const response = await fetch(targetUrl, {
      credentials: isProxyUrl ? 'include' : 'omit',
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
  } catch {
    const fallbackLink = document.createElement('a');
    fallbackLink.href = targetUrl;
    fallbackLink.download = fileName;
    fallbackLink.target = '_blank';
    fallbackLink.rel = 'noopener noreferrer';
    document.body.appendChild(fallbackLink);
    fallbackLink.click();
    fallbackLink.remove();
  }
}
