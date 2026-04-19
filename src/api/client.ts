import axios from 'axios';
import type {
  AuthResponse,
  MailListResponse,
  MailMessageResponse,
  User,
} from '../types';

const client = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function register(username: string, domain: string, password: string, displayName?: string) {
  const res = await client.post<AuthResponse>('/auth/register', { username, domain, password, displayName });
  return res.data;
}

export async function login(email: string, password: string) {
  const res = await client.post<AuthResponse>('/auth/login', { email, password });
  return res.data;
}

export async function getMe(): Promise<{ success: boolean; user: User }> {
  const res = await client.get('/auth/me');
  return res.data;
}

export async function getInbox(page = 1, limit = 20) {
  const res = await client.get<MailListResponse>('/mail/inbox', { params: { page, limit } });
  return res.data;
}

export async function getSent(page = 1, limit = 20) {
  const res = await client.get<MailListResponse>('/mail/sent', { params: { page, limit } });
  return res.data;
}

export async function getDrafts(page = 1, limit = 20) {
  const res = await client.get<MailListResponse>('/mail/draft', { params: { page, limit } });
  return res.data;
}

export async function getTrash(page = 1, limit = 20) {
  const res = await client.get<MailListResponse>('/mail/trash', { params: { page, limit } });
  return res.data;
}

export async function getMessage(id: number) {
  const res = await client.get<MailMessageResponse>(`/mail/message/${id}`);
  return res.data;
}

export async function sendMail(to: string, subject: string, body: string, bodyHtml?: string) {
  const res = await client.post<{ success: boolean; message: unknown }>('/mail/send', { to, subject, body, bodyHtml });
  return res.data;
}

export async function markRead(id: number) {
  const res = await client.put<{ success: boolean }>(`/mail/message/${id}/read`);
  return res.data;
}

export async function deleteMessage(id: number) {
  const res = await client.delete<{ success: boolean }>(`/mail/message/${id}`);
  return res.data;
}

export async function searchUsers(query: string) {
  const res = await client.get<{ success: boolean; users: User[] }>('/mail/search/users', { params: { q: query } });
  return res.data;
}
