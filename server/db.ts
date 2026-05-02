import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  users,
  conversations,
  messages,
  indexedFiles,
  syncRuns,
  syncFileLogs,
  type InsertUser,
  type InsertConversation,
  type InsertMessage,
  type InsertIndexedFile,
  type InsertSyncRun,
  type InsertSyncFileLog,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && ENV.databaseUrl) {
    try {
      _db = drizzle(ENV.databaseUrl);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// User queries
export async function createOrUpdateUser(user: InsertUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(users).values(user).onDuplicateKeyUpdate({
    set: {
      lastSignedIn: new Date(),
    },
  });
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0] || null;
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return result[0] || null;
}

export async function upsertUser(user: InsertUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(users).values(user).onDuplicateKeyUpdate({
    set: {
      name: user.name,
      email: user.email,
      loginMethod: user.loginMethod,
      lastSignedIn: user.lastSignedIn || new Date(),
      updatedAt: new Date(),
    },
  });
}

// Conversation queries
export async function createConversation(data: InsertConversation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(conversations).values(data);
}

export async function getUserConversations(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.createdAt));
}

export async function getConversation(id: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, id))
    .limit(1);
  return result[0] || null;
}

export async function deleteConversation(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(conversations).where(eq(conversations.id, id));
}

// Message queries
export async function createMessage(data: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(messages).values(data);
}

export async function getConversationMessages(conversationId: string) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(messages.createdAt);
}

export async function updateMessageFeedback(
  messageId: string,
  feedback: "positive" | "negative" | "neutral"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(messages)
    .set({ feedback })
    .where(eq(messages.id, messageId));
}

// IndexedFile queries
export async function createOrUpdateIndexedFile(data: InsertIndexedFile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(indexedFiles).values(data).onDuplicateKeyUpdate({
    set: {
      updatedAt: new Date(),
      status: data.status,
      errorMessage: data.errorMessage,
      indexedAt: data.indexedAt,
      chunkCount: data.chunkCount,
    },
  });
}

export async function getIndexedFiles(status?: string) {
  const db = await getDb();
  if (!db) return [];

  if (status) {
    return db
      .select()
      .from(indexedFiles)
      .where(eq(indexedFiles.status, status as any))
      .orderBy(desc(indexedFiles.updatedAt));
  }

  return db.select().from(indexedFiles).orderBy(desc(indexedFiles.updatedAt));
}

export async function getIndexedFile(oneDriveId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(indexedFiles)
    .where(eq(indexedFiles.oneDriveId, oneDriveId))
    .limit(1);
  return result[0] || null;
}

export async function deleteIndexedFile(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(indexedFiles).where(eq(indexedFiles.id, id));
}

// SyncRun queries
export async function createSyncRun(data: InsertSyncRun) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(syncRuns).values(data);
}

export async function updateSyncRun(
  id: string,
  data: Partial<InsertSyncRun>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(syncRuns).set(data).where(eq(syncRuns.id, id));
}

export async function getSyncRuns() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(syncRuns).orderBy(desc(syncRuns.startedAt));
}

export async function getLatestSyncRun() {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(syncRuns)
    .orderBy(desc(syncRuns.startedAt))
    .limit(1);
  return result[0] || null;
}

// SyncFileLog queries
export async function createSyncFileLog(data: InsertSyncFileLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(syncFileLogs).values(data);
}

export async function getSyncFileLogs(syncRunId: string) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(syncFileLogs)
    .where(eq(syncFileLogs.syncRunId, syncRunId));
}
