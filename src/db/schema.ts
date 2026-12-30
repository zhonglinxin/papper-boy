import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const conversations = sqliteTable('conversations', {
  id: text('id').primaryKey(),
  characterId: text('character_id').notNull().unique(),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const messages = sqliteTable(
  'messages',
  {
    id: text('id').primaryKey(),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    role: text('role', { enum: ['user', 'character'] }).notNull(),
    type: text('type', { enum: ['text', 'voice', 'image'] }).notNull(),
    content: text('content').notNull(),
    audioUri: text('audio_uri'),
    imageUri: text('image_uri'),
    imagePrompt: text('image_prompt'),
    status: text('status', { enum: ['loading', 'done', 'error'] }),
    timestamp: integer('timestamp').notNull(),
  },
  (table) => [
    index('messages_conversation_timestamp_idx').on(table.conversationId, table.timestamp),
  ],
);
