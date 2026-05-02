import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  json,
  bigint,
  foreignKey,
  index,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Conversations table: stores chat sessions for each user
 */
export const conversations = mysqlTable(
  "conversations",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    userId: int("userId").notNull(),
    title: text("title"), // auto-generated from first message
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("conversations_userId_idx").on(table.userId),
    userFk: foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
    }).onDelete("cascade"),
  })
);

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

/**
 * Messages table: stores individual messages in conversations
 */
export const messages = mysqlTable(
  "messages",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    conversationId: varchar("conversationId", { length: 64 }).notNull(),
    role: mysqlEnum("role", ["user", "assistant"]).notNull(),
    content: text("content").notNull(),
    sources: json("sources"), // array of { fileId, fileName, chunkText, score }
    tokensUsed: int("tokensUsed"),
    feedback: mysqlEnum("feedback", ["positive", "negative", "neutral"]),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    conversationIdIdx: index("messages_conversationId_idx").on(
      table.conversationId
    ),
    conversationFk: foreignKey({
      columns: [table.conversationId],
      foreignColumns: [conversations.id],
    }).onDelete("cascade"),
  })
);

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * IndexedFile table: tracks files from OneDrive that have been indexed
 */
export const indexedFiles = mysqlTable(
  "indexedFiles",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    oneDriveId: varchar("oneDriveId", { length: 256 }).notNull().unique(),
    name: varchar("name", { length: 512 }).notNull(),
    path: varchar("path", { length: 1024 }).notNull(),
    mimeType: varchar("mimeType", { length: 128 }).notNull(),
    sizeBytes: bigint("sizeBytes", { mode: "number" }).notNull(),
    lastModifiedAt: timestamp("lastModifiedAt").notNull(),
    indexedAt: timestamp("indexedAt"),
    chunkCount: int("chunkCount").default(0),
    status: mysqlEnum("status", [
      "pending",
      "indexing",
      "indexed",
      "failed",
      "skipped",
    ]).default("pending"),
    errorMessage: text("errorMessage"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    oneDriveIdIdx: index("indexedFiles_oneDriveId_idx").on(table.oneDriveId),
    statusIdx: index("indexedFiles_status_idx").on(table.status),
  })
);

export type IndexedFile = typeof indexedFiles.$inferSelect;
export type InsertIndexedFile = typeof indexedFiles.$inferInsert;

/**
 * SyncRun table: tracks each sync operation
 */
export const syncRuns = mysqlTable(
  "syncRuns",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    startedAt: timestamp("startedAt").defaultNow().notNull(),
    completedAt: timestamp("completedAt"),
    status: mysqlEnum("status", ["running", "completed", "failed"]).default(
      "running"
    ),
    filesFound: int("filesFound").default(0),
    filesIndexed: int("filesIndexed").default(0),
    filesSkipped: int("filesSkipped").default(0),
    filesFailed: int("filesFailed").default(0),
    errorMessage: text("errorMessage"),
  },
  (table) => ({
    statusIdx: index("syncRuns_status_idx").on(table.status),
    startedAtIdx: index("syncRuns_startedAt_idx").on(table.startedAt),
  })
);

export type SyncRun = typeof syncRuns.$inferSelect;
export type InsertSyncRun = typeof syncRuns.$inferInsert;

/**
 * SyncFileLog table: tracks individual file actions during sync
 */
export const syncFileLogs = mysqlTable(
  "syncFileLogs",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    syncRunId: varchar("syncRunId", { length: 64 }).notNull(),
    indexedFileId: varchar("indexedFileId", { length: 64 }).notNull(),
    action: mysqlEnum("action", [
      "created",
      "updated",
      "skipped",
      "failed",
      "deleted",
    ]).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    syncRunIdIdx: index("syncFileLogs_syncRunId_idx").on(table.syncRunId),
    indexedFileIdIdx: index("syncFileLogs_indexedFileId_idx").on(
      table.indexedFileId
    ),
    syncRunFk: foreignKey({
      columns: [table.syncRunId],
      foreignColumns: [syncRuns.id],
    }).onDelete("cascade"),
    indexedFileFk: foreignKey({
      columns: [table.indexedFileId],
      foreignColumns: [indexedFiles.id],
    }).onDelete("cascade"),
  })
);

export type SyncFileLog = typeof syncFileLogs.$inferSelect;
export type InsertSyncFileLog = typeof syncFileLogs.$inferInsert;

/**
 * Relations for Drizzle ORM
 */
export const usersRelations = relations(users, ({ many }) => ({
  conversations: many(conversations),
}));

export const conversationsRelations = relations(
  conversations,
  ({ one, many }) => ({
    user: one(users, {
      fields: [conversations.userId],
      references: [users.id],
    }),
    messages: many(messages),
  })
);

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

export const syncRunsRelations = relations(syncRuns, ({ many }) => ({
  fileLogs: many(syncFileLogs),
}));

export const syncFileLogsRelations = relations(syncFileLogs, ({ one }) => ({
  syncRun: one(syncRuns, {
    fields: [syncFileLogs.syncRunId],
    references: [syncRuns.id],
  }),
  indexedFile: one(indexedFiles, {
    fields: [syncFileLogs.indexedFileId],
    references: [indexedFiles.id],
  }),
}));

export const indexedFilesRelations = relations(indexedFiles, ({ many }) => ({
  syncLogs: many(syncFileLogs),
}));
