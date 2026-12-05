'use client';

import { useState } from 'react';
import { ChatWindow } from '@/features/chat/components/conversation/chat-window';
import { CreateGroupModal } from '@/features/chat/components/modals/create-group-modal';
import { NewDirectChatModal } from '@/features/chat/components/modals/new-direct-chat-modal';
import { ChatSidebar } from '@/features/chat/components/sidebar/chat-sidebar';
import { useChatWorkspace } from '@/features/chat/hooks/use-chat-workspace';
import type { ChatRoomItem } from '@/types/chat';

interface ChatsClientProps {
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar: string | null;
  currentUserRole: string;
  initialRooms?: ChatRoomItem[];
  initialRoomId: string | null;
  initialClassId: string | null;
}

export function ChatsClient({
  currentUserId,
  currentUserName,
  currentUserAvatar,
  currentUserRole,
  initialRooms,
  initialRoomId,
  initialClassId,
}: ChatsClientProps) {
  const [newDirectOpen, setNewDirectOpen] = useState(false);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);

  const {
    filter,
    setFilter,
    search,
    setSearch,
    rooms,
    isLoadingRooms,
    mutateRooms,
    selectedRoom,
    isConnected,
    mobileShowChat,
    setMobileShowChat,
    typingUsers,
    messages,
    readReceipts,
    hasMoreBefore,
    hasMoreAfter,
    isLoadingInitial,
    isLoadingOlder,
    highlightedMessageId,
    loadOlder,
    selectRoom,
    handleSendMessage,
    handleRetryFailed,
    handleEditMessage,
    handleDeleteMessage,
    handleLeftRoom,
    jumpToMessage,
    reactToMessage,
    emitRoomTyping,
    resetToLatest,
  } = useChatWorkspace({
    currentUserId,
    currentUserName,
    currentUserAvatar,
    currentUserRole,
    initialRooms,
    initialRoomId,
    initialClassId,
  });

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden">
      <div className={mobileShowChat ? 'hidden md:flex h-full' : 'flex w-full md:w-auto h-full'}>
        <ChatSidebar
          rooms={rooms}
          selectedRoomId={selectedRoom?.id ?? null}
          filter={filter}
          search={search}
          isLoading={isLoadingRooms}
          onSelectRoom={(room) => void selectRoom(room)}
          onFilterChange={setFilter}
          onSearchChange={setSearch}
          onOpenNewDirect={() => setNewDirectOpen(true)}
          onOpenCreateGroup={() => setCreateGroupOpen(true)}
        />
      </div>

      <div
        className={
          mobileShowChat ? 'flex flex-1 min-w-0 h-full' : 'hidden md:flex flex-1 min-w-0 h-full'
        }
      >
        <ChatWindow
          room={selectedRoom}
          currentUserId={currentUserId}
          isConnected={isConnected}
          messages={messages}
          readReceipts={readReceipts}
          typingUsers={typingUsers}
          hasMoreBefore={hasMoreBefore}
          hasMoreAfter={hasMoreAfter}
          isLoadingInitial={isLoadingInitial}
          isLoadingOlder={isLoadingOlder}
          highlightedMessageId={highlightedMessageId}
          onBackMobile={() => setMobileShowChat(false)}
          onLoadOlder={loadOlder}
          onResetToLatest={resetToLatest}
          onJumpToMessage={jumpToMessage}
          onSendMessage={handleSendMessage}
          onEditMessage={handleEditMessage}
          onDeleteMessage={handleDeleteMessage}
          onReactMessage={reactToMessage}
          onTyping={emitRoomTyping}
          onRetryFailed={handleRetryFailed}
          onRoomUpdated={() => void mutateRooms()}
          onLeftRoom={handleLeftRoom}
        />
      </div>

      <NewDirectChatModal
        open={newDirectOpen}
        onOpenChange={setNewDirectOpen}
        onRoomOpened={(room) => {
          void mutateRooms();
          void selectRoom(room);
        }}
      />

      <CreateGroupModal
        open={createGroupOpen}
        onOpenChange={setCreateGroupOpen}
        onGroupCreated={(room) => {
          void mutateRooms();
          void selectRoom(room);
        }}
      />
    </div>
  );
}
