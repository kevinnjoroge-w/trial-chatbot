import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// Mock user context
const mockUser: User = {
  id: 1,
  openId: "test-user",
  email: "test@example.com",
  name: "Test User",
  loginMethod: "manus",
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const mockAdminUser: User = {
  ...mockUser,
  id: 2,
  openId: "admin-user",
  email: "admin@example.com",
  name: "Admin User",
  role: "admin",
};

function createMockContext(user: User | null): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("Chat Router", () => {
  describe("createConversation", () => {
    it("should create a new conversation for authenticated user", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chat.createConversation();

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.userId).toBe(mockUser.id);
      expect(result.title).toBe("New Conversation");
      expect(result.createdAt).toBeInstanceOf(Date);
    });

    it("should reject unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.chat.createConversation()).rejects.toThrow();
    });
  });

  describe("getConversations", () => {
    it("should return user's conversations", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      // Create a conversation first
      await caller.chat.createConversation();

      const result = await caller.chat.getConversations();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]?.userId).toBe(mockUser.id);
    });

    it("should return empty array for user with no conversations", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chat.getConversations();

      expect(Array.isArray(result)).toBe(true);
    });

    it("should reject unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.chat.getConversations()).rejects.toThrow();
    });
  });

  describe("sendMessage", () => {
    it("should send a message and return response", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      // Create a conversation first
      const conv = await caller.chat.createConversation();

      const result = await caller.chat.sendMessage({
        conversationId: conv.id,
        content: "What is the company policy?",
      });

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.role).toBe("assistant");
      expect(result.content).toBeDefined();
      expect(result.sources).toBeDefined();
      expect(Array.isArray(result.sources)).toBe(true);
    });

    it("should reject messages from unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.sendMessage({
          conversationId: "test-id",
          content: "Hello",
        })
      ).rejects.toThrow();
    });

    it("should reject messages for non-existent conversations", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.sendMessage({
          conversationId: "non-existent-id",
          content: "Hello",
        })
      ).rejects.toThrow();
    });
  });

  describe("getMessages", () => {
    it("should return messages from a conversation", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      // Create conversation and send message
      const conv = await caller.chat.createConversation();
      await caller.chat.sendMessage({
        conversationId: conv.id,
        content: "Test question",
      });

      const result = await caller.chat.getMessages({
        conversationId: conv.id,
      });

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it("should reject unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.getMessages({ conversationId: "test-id" })
      ).rejects.toThrow();
    });
  });

  describe("saveFeedback", () => {
    it("should save positive feedback on a message", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      // Create conversation and send message
      const conv = await caller.chat.createConversation();
      const response = await caller.chat.sendMessage({
        conversationId: conv.id,
        content: "Test question",
      });

      const result = await caller.chat.saveFeedback({
        messageId: response.id,
        feedback: "positive",
      });

      expect(result).toBeDefined();
      expect(result.feedback).toBe("positive");
    });

    it("should save negative feedback on a message", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      // Create conversation and send message
      const conv = await caller.chat.createConversation();
      const response = await caller.chat.sendMessage({
        conversationId: conv.id,
        content: "Test question",
      });

      const result = await caller.chat.saveFeedback({
        messageId: response.id,
        feedback: "negative",
      });

      expect(result).toBeDefined();
      expect(result.feedback).toBe("negative");
    });

    it("should reject unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.saveFeedback({
          messageId: "test-id",
          feedback: "positive",
        })
      ).rejects.toThrow();
    });
  });

  describe("deleteConversation", () => {
    it("should delete a user's conversation", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      // Create and delete conversation
      const conv = await caller.chat.createConversation();
      const result = await caller.chat.deleteConversation({
        conversationId: conv.id,
      });

      expect(result).toEqual({ success: true });
    });

    it("should reject unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.deleteConversation({ conversationId: "test-id" })
      ).rejects.toThrow();
    });
  });
});

describe("Admin Router", () => {
  describe("getStats", () => {
    it("should return stats for admin users", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.admin.getStats();

      expect(result).toBeDefined();
      expect(typeof result.totalFiles).toBe("number");
      expect(typeof result.indexedFiles).toBe("number");
      expect(typeof result.totalChunks).toBe("number");
      expect(typeof result.failedFiles).toBe("number");
    });

    it("should reject non-admin users", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.admin.getStats()).rejects.toThrow();
    });

    it("should reject unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.admin.getStats()).rejects.toThrow();
    });
  });

  describe("getFiles", () => {
    it("should return indexed files for admin users", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.admin.getFiles({ page: 1 });

      expect(result).toBeDefined();
      expect(Array.isArray(result.files)).toBe(true);
      expect(typeof result.total).toBe("number");
      expect(typeof result.page).toBe("number");
    });

    it("should reject non-admin users", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.admin.getFiles({ page: 1 })).rejects.toThrow();
    });
  });

  describe("triggerSync", () => {
    it("should trigger sync for admin users", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.admin.triggerSync();

      expect(result).toBeDefined();
      expect(result.syncId).toBeDefined();
      expect(result.status).toBe("running");
    });

    it("should reject non-admin users", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.admin.triggerSync()).rejects.toThrow();
    });
  });

  describe("getSyncHistory", () => {
    it("should return sync history for admin users", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.admin.getSyncHistory();

      expect(Array.isArray(result)).toBe(true);
    });

    it("should reject non-admin users", async () => {
      const ctx = createMockContext(mockUser);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.admin.getSyncHistory()).rejects.toThrow();
    });
  });
});
