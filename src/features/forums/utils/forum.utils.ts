import { Role } from '@/types/enum';
import type { Forum } from '@/types/forum';

// Checks whether an entity has been edited after its creation.
export function isEntityEdited(createdAt: string, updatedAt?: string): boolean {
  if (!updatedAt) return false;
  try {
    const createdTime = new Date(createdAt).getTime();
    const updatedTime = new Date(updatedAt).getTime();
    // Consider edited if updatedAt is at least 1 second after createdAt
    return updatedTime - createdTime > 1000;
  } catch {
    return false;
  }
}

/**
 * Determines whether a discussion post is awaiting a reply.
 * Excludes discussions started by teachers or administrators.
 */
export function isForumUnanswered(forum: Forum): boolean {
  if (forum.author?.role === Role.teacher || forum.author?.role === Role.admin) {
    return false;
  }
  const commentCount = forum.commentCount ?? forum.comments?.length ?? 0;
  return commentCount === 0;
}
