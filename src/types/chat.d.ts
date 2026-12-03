export type ChatRoomType = 'direct' | 'class_group' | 'group';

export type ChatMemberRole = 'owner' | 'admin' | 'member';

export type ChatMessageType = 'text' | 'image' | 'file' | 'resource' | 'system';

export type ChatResourceType =
  | 'material'
  | 'reference'
  | 'assignment'
  | 'quiz'
  | 'forum'
  | 'meeting';

export interface ChatResourceMetadata {
  resourceType: ChatResourceType;
  resourceId: string;
  classId: string;
  title: string;
  subtitle?: string | null;
  targetUrl: string;
  dueAt?: string | null;
}

export interface ChatUserBrief {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  role: string;
}

export interface ChatSharedClassSummary {
  id: string;
  name: string;
}

export interface ChatContactItem {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  schoolName: string | null;
  sameSchool: boolean;
  isColleague: boolean;
  sharedClasses: ChatSharedClassSummary[];
  isOnline: boolean;
}

export interface ChatLastMessage {
  id: string;
  content: string;
  messageType: ChatMessageType;
  senderName: string;
  senderUserId: string;
  isDeleted: boolean;
  sendAt: string;
}

export interface ChatRoomItem {
  id: string;
  name: string;
  type: ChatRoomType;
  classId: string | null;
  classStatus: string | null;
  myRole: ChatMemberRole;
  memberCount: number;
  unreadCount: number;
  isOnline: boolean;
  lastSeenAt: string | null;
  peerUser: ChatUserBrief | null;
  lastMessage: ChatLastMessage | null;
  lastMessageAt: string | null;
  createdAt: string | null;
}

export interface ChatMemberItem {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  systemRole: string;
  roleIn: ChatMemberRole;
  isOnline: boolean;
  lastSeenAt: string | null;
  joinedAt: string | null;
}

export interface ChatMessageReaction {
  emoji: string;
  count: number;
  userIds: string[];
  userNames: string[];
}

export interface ChatMessageReplyPreview {
  id: string;
  senderId: string;
  senderName: string;
  contentPreview: string;
  messageType: ChatMessageType;
  isDeleted: boolean;
}

export interface ChatMessageItem {
  id: string;
  roomId: string;
  senderMemberId: string;
  senderUserId: string;
  senderName: string;
  senderAvatarUrl: string | null;
  senderRole: string;
  senderRoomRole: string;
  content: string;
  messageType: ChatMessageType;
  attachmentUrl: string | null;
  attachmentName: string | null;
  attachmentSize: number | null;
  metadata: ChatResourceMetadata | null;
  isEdited: boolean;
  isDeleted: boolean;
  replyToId: string | null;
  replyTo: ChatMessageReplyPreview | null;
  reactions: ChatMessageReaction[];
  sendAt: string;
  clientMessageId?: string;
  deliveryStatus?: 'sending' | 'sent' | 'failed';
}

export interface ChatReadReceiptItem {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  lastReadMessageId: string | null;
  lastReadAt: string | null;
}

export interface ChatMessageListResponse {
  items: ChatMessageItem[];
  hasMoreBefore: boolean;
  hasMoreAfter: boolean;
  readReceipts: ChatReadReceiptItem[];
}

export interface ChatClassResourceOption {
  resourceId: string;
  resourceType: ChatResourceType;
  title: string;
  subtitle: string | null;
  targetUrl: string;
  dueAt: string | null;
}

export interface ChatTypingUser {
  userId: string;
  fullName: string;
}

export interface ChatRoomFilterParams {
  filter?: 'all' | 'unread' | 'class' | 'group' | 'direct';
  search?: string;
}

export interface ChatContactSearchParams {
  q?: string;
  filter?: 'all' | 'colleague' | 'shared_class' | 'teacher' | 'student';
  limit?: number;
}

export interface SendChatMessageInput {
  content?: string;
  messageType?: ChatMessageType;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentSize?: number;
  replyToId?: string;
  resourceType?: ChatResourceType;
  resourceId?: string;
  clientMessageId?: string;
}

export interface ChatActionResult<T = unknown> {
  success: boolean;
  data: T | null;
  message?: string;
}
