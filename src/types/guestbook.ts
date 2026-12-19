export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: Date;
}

export const GUESTBOOK_COLLECTION = 'guestbook';

// Synchronized verbatim with firebase-blueprint.json
export const AUTHOR_MIN_LENGTH = 1;
export const AUTHOR_MAX_LENGTH = 24;
export const MESSAGE_MIN_LENGTH = 1;
export const MESSAGE_MAX_LENGTH = 120;

export const MAX_ENTRIES_LIMIT = 50;
