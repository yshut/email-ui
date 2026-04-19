# 邮箱服务器 - Full Email Server Specification

## 1. Concept & Vision

一个功能完整的自托管邮箱服务器，提供 Web 管理界面 + 标准 SMTP/IMAP 协议支持。用户可以注册账号、自定义邮箱地址（yourname@yourdomain.com）、收发真实邮件。界面简洁专业，借鉴 Gmail/Outlook 的成熟交互模式。

## 2. Architecture

```
┌─────────────────────────────────────────────┐
│                  Users                        │
└──────────┬──────────────────┬────────────────┘
           │                  │
    ┌──────▼──────┐   ┌──────▼──────┐
    │  Web UI      │   │  Mail Client │
    │  (React)     │   │  (Thunderbird)│
    └──────┬──────┘   └──────┬──────┘
           │                  │
    ┌──────▼──────────────────▼──────┐
    │         REST API (Express)      │
    │   /api/auth, /api/mail, /api/  │
    └──────┬──────────┬─────────┬────┘
           │          │         │
    ┌──────▼───┐ ┌────▼──┐ ┌───▼────┐
    │ SMTP     │ │ IMAP  │ │ SQLite  │
    │ Server   │ │Server │ │   DB    │
    └──────────┘ └───────┘ └────────┘
```

## 3. Tech Stack

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Database**: SQLite (via better-sqlite3)
- **Auth**: JWT (jsonwebtoken) + bcrypt
- **SMTP**: Nodemailer + custom SMTP server (smtp-server)
- **IMAP**: imap-server (custom impl)
- **Validation**: zod
- **Env**: dotenv

### Frontend
- React 18 + TypeScript
- Ant Design 5.x
- Tailwind CSS v3
- Zustand (state)
- Axios
- Vite 5.x

## 4. Database Schema

### users
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto increment |
| email | TEXT UNIQUE | Full email address |
| username | TEXT | Local part (before @) |
| domain | TEXT | Domain part (after @) |
| password_hash | TEXT | bcrypt hash |
| display_name | TEXT | Display name |
| created_at | INTEGER | Unix timestamp |
| is_active | INTEGER | 1=active, 0=disabled |

### messages
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto increment |
| uuid | TEXT UNIQUE | Message UUID |
| from_user_id | INTEGER FK | Sender |
| to_user_id | INTEGER FK | Recipient |
| from_address | TEXT | Sender address |
| to_address | TEXT | Recipient address |
| subject | TEXT | Email subject |
| body_text | TEXT | Plain text body |
| body_html | TEXT | HTML body (optional) |
| is_read | INTEGER | 0=unread, 1=read |
| is_deleted | INTEGER | Soft delete |
| created_at | INTEGER | Unix timestamp |

### domains
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto increment |
| domain | TEXT UNIQUE | Domain name |
| is_verified | INTEGER | DNS verified |
| is_active | INTEGER | 1=active |

## 5. API Design

### Authentication
```
POST /api/auth/register
  Body: { username, domain, password, displayName }
  Response: { success, user: { id, email }, token }

POST /api/auth/login
  Body: { email, password }
  Response: { success, user: { id, email }, token }

GET /api/auth/me
  Headers: Authorization: Bearer <token>
  Response: { success, user: { id, email, displayName } }
```

### Mail Operations
```
GET /api/mail/inbox
  Query: ?page=1&limit=20
  Response: { success, messages: [], total, page }

GET /api/mail/sent
  Query: ?page=1&limit=20
  Response: { success, messages: [], total, page }

GET /api/mail/message/:id
  Response: { success, message: { id, from, to, subject, body, ... } }

POST /api/mail/send
  Body: { to, subject, body, bodyHtml? }
  Response: { success, message }

PUT /api/mail/message/:id/read
  Response: { success }

DELETE /api/mail/message/:id
  Response: { success }
```

### User Settings
```
GET /api/user/settings
PUT /api/user/settings
  Body: { displayName?, password? }
```

### Domain Management (Admin)
```
GET /api/domains
POST /api/domains
DELETE /api/domains/:id
```

## 6. SMTP Server

- **Port**: 25 (standard SMTP)
- **Auth**: SMTP AUTH PLAIN/LOGIN
- **Features**: Mail submission (587), STARTTLS
- **Storage**: Write to SQLite messages table

## 7. IMAP Server

- **Port**: 143 (IMAP)
- **Folders**: INBOX, Sent, Drafts, Trash
- **Commands**: LOGIN, SELECT, FETCH, STORE, SEARCH, LIST
- **No encryption** for simplicity (SSL/TLS in production)

## 8. Frontend Pages

### Login / Register
- Email + password form
- Domain selector
- Registration with username choice

### Dashboard (Main)
- Sidebar: INBOX, SENT, DRAFTS, TRASH, SETTINGS
- Email list: sender, subject, time, read/unread indicator
- Preview pane: subject, from, to, body
- Compose modal: to, subject, body textarea

### Compose
- Recipient field with autocomplete from contacts
- Subject line
- Rich text editor (simple textarea for MVP)
- Send button

### Settings
- Change display name
- Change password

## 9. File Structure

```
server/
├── src/
│   ├── index.ts              # Entry point
│   ├── app.ts                 # Express app setup
│   ├── db/
│   │   ├── schema.sql
│   │   └── database.ts        # SQLite connection
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── mail.ts
│   │   └── user.ts
│   ├── middleware/
│   │   └── auth.ts            # JWT verification
│   ├── services/
│   │   ├── smtp.ts            # SMTP server
│   │   └── imap.ts            # IMAP server
│   └── utils/
│       ├── crypto.ts
│       └── mail.ts
├── package.json
└── .env
```

## 10. Environment Variables

```
PORT=3000
JWT_SECRET=your-secret-key
SMTP_PORT=25
IMAP_PORT=143
DB_PATH=./data/mailserver.db
DEFAULT_DOMAIN=yourdomain.com
```
