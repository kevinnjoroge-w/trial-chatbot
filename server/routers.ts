import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { nanoid } from "nanoid";
import * as db from "./db";
import { generateQueryEmbedding, generateAnswer } from "../lib/retrieval/llm";
import { searchChunks } from "../lib/retrieval/qdrant";
import { logger } from "../lib/logger";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Chat procedures
  chat: router({
    // Create a new conversation
    createConversation: protectedProcedure.mutation(async ({ ctx }) => {
      const conversationId = nanoid();
      await db.createConversation({
        id: conversationId,
        userId: ctx.user.id,
        title: "New Conversation",
      });

      return { id: conversationId };
    }),

    // Get user's conversations
    getConversations: protectedProcedure.query(async ({ ctx }) => {
      const conversations = await db.getUserConversations(ctx.user.id);
      return conversations.map((c) => ({
        id: c.id,
        title: c.title || "Untitled",
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      }));
    }),

    // Get messages in a conversation
    getMessages: protectedProcedure
      .input(z.object({ conversationId: z.string() }))
      .query(async ({ ctx, input }) => {
        const conversation = await db.getConversation(input.conversationId);
        if (!conversation || conversation.userId !== ctx.user.id) {
          throw new Error("Conversation not found or unauthorized");
        }

        const messages = await db.getConversationMessages(input.conversationId);
        return messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          sources: m.sources,
          feedback: m.feedback,
          createdAt: m.createdAt,
        }));
      }),

    // Send a message and get a streamed response
    sendMessage: protectedProcedure
      .input(
        z.object({
          conversationId: z.string(),
          content: z.string().min(1).max(1000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const conversation = await db.getConversation(input.conversationId);
        if (!conversation || conversation.userId !== ctx.user.id) {
          throw new Error("Conversation not found or unauthorized");
        }

        // Save user message
        const userMessageId = nanoid();
        await db.createMessage({
          id: userMessageId,
          conversationId: input.conversationId,
          role: "user",
          content: input.content,
        });

        // Update conversation title if it's the first message
        if (!conversation.title || conversation.title === "New Conversation") {
          const title = input.content.substring(0, 40);
          // Update title in DB
        }

        // Generate query embedding
        const queryEmbedding = generateQueryEmbedding(input.content);

        // Search for relevant chunks
        const searchResults = await searchChunks(queryEmbedding, 8);

        // Generate answer
        const answer = await generateAnswer(input.content, searchResults);

        // Save assistant message
        const assistantMessageId = nanoid();
        await db.createMessage({
          id: assistantMessageId,
          conversationId: input.conversationId,
          role: "assistant",
          content: answer.content,
          sources: answer.sources as any,
          tokensUsed: answer.tokensUsed,
        });

        return {
          messageId: assistantMessageId,
          content: answer.content,
          sources: answer.sources,
          tokensUsed: answer.tokensUsed,
        };
      }),

    // Delete a conversation
    deleteConversation: protectedProcedure
      .input(z.object({ conversationId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const conversation = await db.getConversation(input.conversationId);
        if (!conversation || conversation.userId !== ctx.user.id) {
          throw new Error("Conversation not found or unauthorized");
        }

        await db.deleteConversation(input.conversationId);
        return { success: true };
      }),

    // Save feedback on a message
    saveFeedback: protectedProcedure
      .input(
        z.object({
          messageId: z.string(),
          feedback: z.enum(["positive", "negative", "neutral"]),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateMessageFeedback(input.messageId, input.feedback);
        return { success: true };
      }),
  }),

  // Admin procedures
  admin: router({
    // Get admin stats
    getStats: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized: admin role required");
      }

      const indexedFiles = await db.getIndexedFiles();
      const totalChunks = indexedFiles.reduce((sum, f) => sum + (f.chunkCount ?? 0), 0);
      const failedFiles = indexedFiles.filter((f) => f.status === "failed");
      const latestSync = await db.getLatestSyncRun();

      return {
        totalFiles: indexedFiles.length,
        indexedFiles: indexedFiles.filter((f) => f.status === "indexed").length,
        failedFiles: failedFiles.length,
        totalChunks,
        lastSyncAt: latestSync?.completedAt,
        nextSyncAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Mock: 24 hours from now
      };
    }),

    // Get indexed files with pagination
    getFiles: protectedProcedure
      .input(
        z.object({
          status: z.string().optional(),
          search: z.string().optional(),
          page: z.number().default(1),
        })
      )
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized: admin role required");
        }

        let files = await db.getIndexedFiles(input.status);

        if (input.search) {
          files = files.filter(
            (f) =>
              f.name.toLowerCase().includes(input.search!.toLowerCase()) ||
              f.path.toLowerCase().includes(input.search!.toLowerCase())
          );
        }

        const pageSize = 20;
        const start = (input.page - 1) * pageSize;
        const paginatedFiles = files.slice(start, start + pageSize);

        return {
          files: paginatedFiles.map((f) => ({
            id: f.id,
            name: f.name,
            path: f.path,
            mimeType: f.mimeType,
            sizeBytes: f.sizeBytes,
            status: f.status,
            chunkCount: f.chunkCount,
            indexedAt: f.indexedAt,
            errorMessage: f.errorMessage,
          })),
          total: files.length,
          page: input.page,
          pageSize,
        };
      }),

    // Trigger a manual sync
    triggerSync: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized: admin role required");
      }

      const syncRunId = nanoid();
      await db.createSyncRun({
        id: syncRunId,
        status: "running",
      });

      // Mock sync completion
      setTimeout(async () => {
        await db.updateSyncRun(syncRunId, {
          status: "completed",
          completedAt: new Date(),
          filesFound: 5,
          filesIndexed: 4,
          filesSkipped: 1,
          filesFailed: 0,
        });
      }, 2000);

      return { syncRunId };
    }),

    // Get sync history
    getSyncHistory: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized: admin role required");
      }

      const syncs = await db.getSyncRuns();
      return syncs.map((s) => ({
        id: s.id,
        startedAt: s.startedAt,
        completedAt: s.completedAt,
        status: s.status,
        filesFound: s.filesFound,
        filesIndexed: s.filesIndexed,
        filesSkipped: s.filesSkipped,
        filesFailed: s.filesFailed,
      }));
    }),
  }),
});

export type AppRouter = typeof appRouter;
