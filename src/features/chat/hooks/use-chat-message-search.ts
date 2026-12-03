'use client';

import { useState } from 'react';
import type { ChatMessageItem } from '@/types/chat';
import { chatMessagesService } from '../services/chat-messages.service';

// Manages in-room keyword search state and result fetching
export function useChatMessageSearch(roomId: string) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ChatMessageItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Executes room message search for the current query
  const runSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await chatMessagesService.searchMessages(roomId, searchQuery.trim());
      setSearchResults(res);
    } finally {
      setIsSearching(false);
    }
  };

  // Resets search drawer state
  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  return {
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    runSearch,
    closeSearch,
  };
}
