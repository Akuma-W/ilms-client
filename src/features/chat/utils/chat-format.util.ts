import { formatDateVi, formatRelativeTimeVi, formatTimeVi } from '@/lib/formatters';
import type { ChatContactItem, ChatMessageItem, ChatResourceType } from '@/types/chat';

// Formats a message ISO timestamp into HH:mm local clock string
export function formatChatClock(isoDate?: string | null): string {
  return formatTimeVi(isoDate);
}

// Formats a message timestamp into Vietnamese day divider label
export function formatChatDayDivider(isoDate?: string | null): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) return 'Hôm nay';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();
  if (isYesterday) return 'Hôm qua';

  return formatDateVi(date);
}

// Formats a user's online presence or last seen relative timestamp
export function formatLastSeenStatus(isOnline: boolean, lastSeenAt?: string | null): string {
  if (isOnline) return 'Đang hoạt động';
  if (!lastSeenAt) return 'Ngoại tuyến';
  return (
    formatRelativeTimeVi(lastSeenAt, {
      justNowText: 'Vừa mới truy cập',
      prefix: 'Hoạt động ',
    }) || 'Ngoại tuyến'
  );
}

// Returns localized relationship label between the current user and a contact
export function getContactRelationshipLabel(contact: ChatContactItem): string {
  if (contact.isColleague) return 'Giảng viên · Đồng nghiệp cùng trường';
  if (contact.role === 'teacher') {
    return contact.sameSchool ? 'Giảng viên · Cùng trường' : 'Giảng viên · Trường khác';
  }
  if (contact.role === 'admin') return 'Quản trị viên hệ thống';
  return contact.sameSchool ? 'Sinh viên · Cùng trường' : 'Sinh viên · Trường khác';
}

// Maps classroom resource type key to Vietnamese display label
export function getResourceTypeLabel(type: ChatResourceType): string {
  const labels: Record<ChatResourceType, string> = {
    material: 'Bài giảng / Học liệu',
    reference: 'Tài liệu tham khảo',
    assignment: 'Bài tập',
    quiz: 'Bài kiểm tra',
    forum: 'Diễn đàn thảo luận',
    meeting: 'Buổi họp trực tuyến',
  };
  return labels[type] ?? 'Tài nguyên lớp';
}

// Checks whether a message can still be edited by currentUserId (text within 15 minutes)
export function canEditMessage(message: ChatMessageItem, currentUserId: string): boolean {
  if (message.senderUserId !== currentUserId) return false;
  if (message.isDeleted || message.messageType !== 'text') return false;
  return Date.now() - new Date(message.sendAt).getTime() <= 15 * 60 * 1000;
}

// Extracts 1-2 uppercase initials from a user or room display name
export function extractInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// Splits message text into plain segments and clickable HTTP(S) URL segments
export function splitTextWithUrls(text: string): Array<{ text: string; isUrl: boolean }> {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isUrl: /^https?:\/\/[^\s]+$/i.test(part),
    }));
}

// Generates a unique client-side idempotency identifier for optimistic messages
export function createClientMessageId(prefix: string = 'msg'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Extracts the first HTTP(S) URL from a message text string
export function extractFirstUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
}

export const QUICK_REACT_EMOJIS = [
  { emoji: '👍', label: 'Thích' },
  { emoji: '❤️', label: 'Yêu thích' },
  { emoji: '😂', label: 'Haha' },
  { emoji: '😮', label: 'Ngạc nhiên' },
  { emoji: '😢', label: 'Buồn' },
  { emoji: '😡', label: 'Phẫn nộ' },
] as const;

export const COMPOSER_EMOJIS = [
  { emoji: '👍', label: 'Thích' },
  { emoji: '❤️', label: 'Yêu thích' },
  { emoji: '😂', label: 'Haha' },
  { emoji: '🎉', label: 'Chúc mừng' },
  { emoji: '🙏', label: 'Cảm ơn' },
  { emoji: '🔥', label: 'Tuyệt vời' },
  { emoji: '✅', label: 'Đồng ý' },
  { emoji: '❓', label: 'Thắc mắc' },
] as const;

// Resolves a human-readable Vietnamese label for a chat emoji
export function getEmojiLabel(emoji: string): string {
  const found =
    QUICK_REACT_EMOJIS.find((e) => e.emoji === emoji) ??
    COMPOSER_EMOJIS.find((e) => e.emoji === emoji);
  return found?.label ?? emoji;
}

// Translates common backend chat error messages into clear Vietnamese feedback
export function translateChatErrorMessage(rawMessage?: string | null, fallback?: string): string {
  const msg = rawMessage?.trim();
  if (!msg) return fallback || 'Thao tác không thành công, vui lòng thử lại.';

  const map: Record<string, string> = {
    'You are sending messages too quickly':
      'Bạn đang gửi tin nhắn quá nhanh (tối đa 15 tin mỗi 10 giây). Vui lòng thử lại sau giây lát.',
    'Messages can only be edited within 15 minutes of sending':
      'Chỉ có thể chỉnh sửa tin nhắn văn bản trong vòng 15 phút sau khi gửi.',
    'Only text messages can be edited': 'Chỉ có thể chỉnh sửa tin nhắn văn bản.',
    'You can only edit your own messages': 'Bạn chỉ có thể chỉnh sửa tin nhắn của chính mình.',
    'You can only recall your own messages':
      'Bạn chỉ có thể thu hồi tin nhắn của chính mình (chủ nhóm không thể xóa tin của người khác).',
    'System messages cannot be recalled': 'Không thể thu hồi tin nhắn thông báo hệ thống.',
    'You are not a member of this chat room': 'Bạn không phải thành viên của phòng chat này.',
    'Message must contain text content or an attachment':
      'Tin nhắn phải có nội dung văn bản hoặc tệp đính kèm.',
    'Message content cannot be empty': 'Nội dung tin nhắn không được để trống.',
  };

  return map[msg] ?? msg;
}
