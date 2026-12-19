# Security Specification: Jujutsu Kaisen Guestbook

## 1. Access Model & Data Invariants
This application is intentionally a **login-free, append-only public guestbook** (`guestbook_entries/{entryId}`).
- **Default Deny**: All paths outside `/guestbook_entries/{entryId}` deny all reads and writes.
- **No PII**: No email, phone, address, UID, or authentication data is collected or stored.
- **Append-Only Integrity**: Existing entries cannot be updated or deleted by any client (`allow update, delete: if false`).
- **Strict Schema**: Every document must contain **exactly** `author`, `message`, and `createdAt` — no extra/shadow fields permitted.
- **Bounded Strings**: `author` length is `1..24`; `message` length is `1..120`.
- **Server Timestamps Only**: `createdAt` must equal `request.time` (clients cannot forge past or future dates).
- **Path Variable Hardening**: `entryId` on `get`/`create` must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- **Bounded Queries**: `list` queries must specify `limit <= 100` to prevent unbounded collection dumps.

## 2. The Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection**: `{ author: "고죠", message: "안녕", createdAt: request.time, isAdmin: true }`
2. **Missing Required Field (author)**: `{ message: "메시지만 있음", createdAt: request.time }`
3. **Missing Required Field (message)**: `{ author: "이타도리", createdAt: request.time }`
4. **Empty Author String**: `{ author: "", message: "반가워요", createdAt: request.time }`
5. **Oversized Author (>24 chars)**: `{ author: "aaaaaaaaaaaaaaaaaaaaaaaaa", message: "안녕", createdAt: request.time }`
6. **Empty Message String**: `{ author: "후시구로", message: "", createdAt: request.time }`
7. **Oversized Message (>120 chars)**: `{ author: "쿠기사키", message: "<121 characters>", createdAt: request.time }`
8. **Type Poisoning (author as number)**: `{ author: 12345, message: "숫자 이름", createdAt: request.time }`
9. **Type Poisoning (message as array)**: `{ author: "스쿠나", message: ["영역전개"], createdAt: request.time }`
10. **Forged Client Timestamp**: `{ author: "나나미", message: "과거 날짜", createdAt: Timestamp("2020-01-01T00:00:00Z") }`
11. **Malformed Document ID**: `create /guestbook_entries/bad$id!with*symbols`
12. **Tampering / Deletion Attempt**: `update` or `delete` on an existing `/guestbook_entries/{entryId}` document.
