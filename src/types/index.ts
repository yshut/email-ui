export interface User {
  id: number;
  email: string;
  username: string;
  domain: string;
  display_name?: string;
}

export interface AuthResponse {
  success: boolean;
  user: { id: number; email: string };
  token?: string;
  error?: string;
}

export interface Message {
  id: number;
  uuid: string;
  from_address: string;
  to_address: string;
  subject: string;
  body_text: string;
  body_html?: string;
  is_read: number;
  is_draft: number;
  folder: string;
  created_at: number;
}

export interface MailListResponse {
  success: boolean;
  messages: Message[];
  total: number;
  page: number;
  limit: number;
}

export interface MailMessageResponse {
  success: boolean;
  message: Message;
}

export interface ApiError {
  success: false;
  error: string;
}
