import { asc, eq } from 'drizzle-orm';
import type { Message } from '@/types/chat';
import { db } from './index';
import { conversations, messages } from './schema';

/** MiniMax 返回的音频/图片 URL 有效期 24 小时 */
const MEDIA_TTL_MS = 24 * 60 * 60 * 1000;

function conversationIdFor(characterId: string): string {
  return `conv-${characterId}`;
}

type MessageRow = typeof messages.$inferSelect;

function toMessage(row: MessageRow, now: number): Message {
  const expired = now - row.timestamp > MEDIA_TTL_MS;
  const pending = row.status === 'loading';

  const message: Message = {
    id: row.id,
    role: row.role,
    type: row.type,
    content: row.content,
    timestamp: row.timestamp,
  };

  if (row.imagePrompt) message.imagePrompt = row.imagePrompt;

  if (row.type === 'voice') {
    // 过期或未落盘的语音不再展示空气泡，文字消息仍在
    if (row.audioUri && !expired) message.audioUri = row.audioUri;
  }

  if (row.type === 'image') {
    message.status = pending || expired ? 'error' : (row.status ?? 'done');
    message.imageUri =
      pending || expired ? '/placeholder.svg' : (row.imageUri ?? '/placeholder.svg');
  }

  return message;
}

export function getHistory(characterId: string): Message[] {
  const rows = db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationIdFor(characterId)))
    .orderBy(asc(messages.timestamp))
    .all();

  const now = Date.now();
  return rows.map((row) => toMessage(row, now));
}

export function upsertMessage(characterId: string, message: Message): void {
  const now = Date.now();
  const conversationId = conversationIdFor(characterId);

  db.insert(conversations)
    .values({ id: conversationId, characterId, createdAt: now, updatedAt: now })
    .onConflictDoUpdate({ target: conversations.id, set: { updatedAt: now } })
    .run();

  const values = {
    id: message.id,
    conversationId,
    role: message.role,
    type: message.type,
    content: message.content,
    audioUri: message.audioUri ?? null,
    imageUri: message.imageUri ?? null,
    imagePrompt: message.imagePrompt ?? null,
    status: message.status ?? null,
    timestamp: message.timestamp,
  };

  db.insert(messages)
    .values(values)
    .onConflictDoUpdate({
      target: messages.id,
      set: {
        audioUri: values.audioUri,
        imageUri: values.imageUri,
        imagePrompt: values.imagePrompt,
        status: values.status,
      },
    })
    .run();
}

export function clearHistory(characterId: string): void {
  db.delete(conversations)
    .where(eq(conversations.characterId, characterId))
    .run();
}
