import { primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const feedback = sqliteTable('member_feedback', {
  member: text('member').notNull(),
  voter: text('voter').notNull(),
  topic: text('topic').notNull(),
}, table => [primaryKey({ columns: [table.member, table.voter] })]);
