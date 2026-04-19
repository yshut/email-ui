import { create } from 'zustand';
import type { Message } from '../types';
import {
  getInbox, getSent, getDrafts, getTrash,
  getMessage, sendMail, markRead, deleteMessage
} from '../api/client';

type Folder = 'INBOX' | 'SENT' | 'DRAFT' | 'TRASH';

interface MailStore {
  currentFolder: Folder;
  messages: Message[];
  selectedMessage: Message | null;
  isLoading: boolean;
  total: number;
  page: number;
  error: string | null;

  setFolder: (folder: Folder) => void;
  fetchMessages: (page?: number) => Promise<void>;
  selectMessage: (id: number) => Promise<void>;
  send: (to: string, subject: string, body: string) => Promise<boolean>;
  markAsRead: (id: number) => Promise<void>;
  remove: (id: number) => Promise<void>;
}

export const useMailStore = create<MailStore>((set, get) => ({
  currentFolder: 'INBOX',
  messages: [],
  selectedMessage: null,
  isLoading: false,
  total: 0,
  page: 1,
  error: null,

  setFolder: (folder) => {
    set({ currentFolder: folder, selectedMessage: null, page: 1 });
    get().fetchMessages(1);
  },

  fetchMessages: async (page = 1) => {
    set({ isLoading: true, error: null, page });
    try {
      const { currentFolder } = get();
      let result;
      switch (currentFolder) {
        case 'SENT': result = await getSent(page); break;
        case 'DRAFT': result = await getDrafts(page); break;
        case 'TRASH': result = await getTrash(page); break;
        default: result = await getInbox(page);
      }
      set({ messages: result.messages, total: result.total, isLoading: false });
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch messages', isLoading: false });
    }
  },

  selectMessage: async (id) => {
    set({ isLoading: true });
    try {
      const result = await getMessage(id);
      if (result.success) {
        set({ selectedMessage: result.message, isLoading: false });
        if (!result.message.is_read) {
          await markRead(id);
        }
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  send: async (to, subject, body) => {
    try {
      await sendMail(to, subject, body);
      return true;
    } catch {
      return false;
    }
  },

  markAsRead: async (id) => {
    try {
      await markRead(id);
      set((state) => ({
        messages: state.messages.map((m) => m.id === id ? { ...m, is_read: 1 } : m),
        selectedMessage: state.selectedMessage?.id === id ? { ...state.selectedMessage, is_read: 1 } : state.selectedMessage,
      }));
    } catch { /* ignore */ }
  },

  remove: async (id) => {
    try {
      await deleteMessage(id);
      set((state) => ({
        messages: state.messages.filter((m) => m.id !== id),
        selectedMessage: state.selectedMessage?.id === id ? null : state.selectedMessage,
      }));
    } catch { /* ignore */ }
  },
}));
