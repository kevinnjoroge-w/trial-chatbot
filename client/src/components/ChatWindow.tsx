import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Send,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  BookOpen,
} from "lucide-react";
import { trpc } from "@/lib/trpc";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Array<{
    fileId: string;
    fileName: string;
    chunkText: string;
    score: number;
  }>;
  feedback?: "positive" | "negative" | "neutral";
  createdAt: Date;
}

interface ChatWindowProps {
  conversationId: string;
  onConversationUpdate?: () => void;
}

export function ChatWindow({
  conversationId,
  onConversationUpdate,
}: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getMessages = trpc.chat.getMessages.useQuery({ conversationId });
  const sendMessage = trpc.chat.sendMessage.useMutation();
  const saveFeedback = trpc.chat.saveFeedback.useMutation();

  // Load messages
  useEffect(() => {
    if (getMessages.data) {
      setMessages(getMessages.data as Message[]);
    }
  }, [getMessages.data]);


  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue;
    setInputValue("");
    setIsLoading(true);

    try {
      const result = await sendMessage.mutateAsync({
        conversationId,
        content: userMessage,
      });

      // Add user message
      setMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}`,
          role: "user",
          content: userMessage,
          createdAt: new Date(),
        },
      ]);

      // Add assistant message
      setMessages((prev) => [
        ...prev,
        {
          id: result.messageId,
          role: "assistant",
          content: result.content,
          sources: result.sources,
          createdAt: new Date(),
        },
      ]);

      onConversationUpdate?.();
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (
    messageId: string,
    feedback: "positive" | "negative"
  ) => {
    try {
      await saveFeedback.mutateAsync({
        messageId,
        feedback,
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, feedback } : m
        )
      );
    } catch (error) {
      console.error("Failed to save feedback:", error);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Messages Area */}
      <ScrollArea className="flex-1 p-6" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <BookOpen className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold mb-2">
              What would you like to know?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-md">
              Ask questions about our company documents and get instant,
              source-cited answers.
            </p>
            <div className="grid grid-cols-1 gap-2 w-full max-w-md">
              {[
                "What is our leave policy?",
                "Summarise the Q3 financial report",
                "Who is the contact for IT support?",
                "What are our data retention policies?",
              ].map((suggestion, i) => (
                <Button
                  key={i}
                  variant="outline"
                  className="text-left justify-start h-auto py-3 px-4"
                  onClick={() => setInputValue(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id}>
                <div
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-2xl ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-lg rounded-tr-none"
                        : "bg-card border border-border rounded-lg rounded-tl-none"
                    } p-4`}
                  >
                    <p className="text-sm whitespace-pre-wrap">
                      {message.content}
                    </p>

                    {message.role === "assistant" && (
                      <div className="mt-3 space-y-2">
                        {message.sources && message.sources.length > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setSelectedMessageId(
                                selectedMessageId === message.id
                                  ? null
                                  : message.id
                              )
                            }
                            className="text-xs"
                          >
                            Based on {message.sources.length} document
                            {message.sources.length > 1 ? "s" : ""} ↓
                          </Button>
                        )}

                        <div className="flex gap-2 pt-2 border-t border-border">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopy(message.content)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleFeedback(message.id, "positive")
                            }
                            className={
                              message.feedback === "positive"
                                ? "text-secondary"
                                : ""
                            }
                          >
                            <ThumbsUp className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleFeedback(message.id, "negative")
                            }
                            className={
                              message.feedback === "negative"
                                ? "text-destructive"
                                : ""
                            }
                          >
                            <ThumbsDown className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sources Panel */}
                {selectedMessageId === message.id &&
                  message.sources &&
                  message.sources.length > 0 && (
                    <div className="ml-4 mt-2 space-y-2">
                      {message.sources.map((source, i) => (
                        <Card key={i} className="p-3 bg-muted">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm truncate">
                                {source.fileName}
                              </p>
                              <Badge
                                variant="secondary"
                                className="text-xs mt-1"
                              >
                                {Math.round(source.score * 100)}% match
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                                {source.chunkText}
                              </p>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="flex gap-2 items-center">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">
                      Thinking...
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-border p-6 bg-card">
        <div className="flex gap-2">
          <Textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Ask a question about our company documents..."
            className="resize-none max-h-32"
            disabled={isLoading}
            rows={3}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="self-end"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {inputValue.length}/1000 characters
        </p>
      </div>
    </div>
  );
}
