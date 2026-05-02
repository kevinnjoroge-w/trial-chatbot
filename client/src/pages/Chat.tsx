import { useState, useEffect, useRef } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  Plus,
  LogOut,
  Settings,
  Send,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  MessageCircle,
  FileText,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Array<{ name: string; excerpt: string; url?: string }>;
  feedback?: "positive" | "negative" | "neutral";
  createdAt: Date;
}

export default function Chat() {
  const { user, logout } = useAuth();
  const [, params] = useRoute("/chat/:conversationId");
  const [conversationId, setConversationId] = useState<string | null>(
    params?.conversationId || null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSources, setShowSources] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getConversations = trpc.chat.getConversations.useQuery();
  const createConversation = trpc.chat.createConversation.useMutation();
  const sendMessage = trpc.chat.sendMessage.useMutation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleNewChat = async () => {
    try {
      const result = await createConversation.mutateAsync();
      setConversationId(result.id);
      setMessages([]);
      getConversations.refetch();
    } catch (error) {
      console.error("Failed to create conversation:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !conversationId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      createdAt: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await sendMessage.mutateAsync({
        conversationId,
        content: inputValue,
      });

      const assistantMessage: Message = {
        id: response.messageId,
        role: "assistant",
        content: response.content,
        sources: response.sources.map((s) => ({
          name: s.fileName,
          excerpt: s.chunkText,
          url: undefined,
        })),
        createdAt: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-200 bg-gray-50 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <img
              src="/manus-storage/jossie_logo_46c22d68.webp"
              alt="Jossie"
              className="h-7"
            />
            <h1 className="font-bold text-gray-900">Jossie</h1>
          </div>

          <Button
            onClick={handleNewChat}
            className="w-full bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-semibold"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>

        {/* Conversations List */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-2">
            {getConversations.data?.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setConversationId(conv.id)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                  conversationId === conv.id
                    ? "bg-blue-100 text-blue-900"
                    : "text-gray-700 hover:bg-gray-200"
                }`}
              >
                <div className="truncate font-medium text-sm">{conv.title}</div>
                <div className="text-xs opacity-75 mt-1">
                  {formatDistanceToNow(new Date(conv.createdAt), {
                    addSuffix: true,
                  })}
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>

          {user.role === "admin" && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-gray-700 hover:bg-gray-200"
            >
              <Settings className="w-4 h-4 mr-2" />
              Admin Panel
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout()}
            className="w-full justify-start text-gray-700 hover:bg-gray-200"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {conversationId ? (
          <>
            {/* Messages Area */}
            <ScrollArea className="flex-1 p-8">
              <div className="max-w-4xl mx-auto space-y-6">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-96 text-center">
                    <MessageCircle className="w-16 h-16 text-gray-300 mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Start a Conversation
                    </h2>
                    <p className="text-gray-500 max-w-md">
                      Ask questions about company policies, financial reports,
                      or any documents in your knowledge base.
                    </p>
                  </div>
                )}

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-2xl ${
                        msg.role === "user"
                          ? "bg-blue-600 text-white rounded-2xl rounded-tr-none"
                          : "bg-gray-100 text-gray-900 rounded-2xl rounded-tl-none"
                      } px-6 py-4`}
                    >
                      <p className="leading-relaxed">{msg.content}</p>

                      {msg.role === "assistant" && (
                        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-300">
                          <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                            <Copy className="w-4 h-4 text-gray-600" />
                          </button>
                          <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                            <ThumbsUp className="w-4 h-4 text-gray-600" />
                          </button>
                          <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                            <ThumbsDown className="w-4 h-4 text-gray-600" />
                          </button>
                        </div>
                      )}

                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-300 space-y-2">
                          <p className="text-sm font-semibold opacity-75">
                            Sources:
                          </p>
                          {msg.sources.map((source, i) => (
                            <div
                              key={i}
                              className="text-sm opacity-75 hover:opacity-100 transition-opacity"
                            >
                              <FileText className="w-3 h-3 inline mr-2" />
                              {source.name}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 text-gray-900 rounded-2xl rounded-tl-none px-6 py-4">
                      <div className="flex gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="border-t border-gray-200 bg-white p-6">
              <div className="max-w-4xl mx-auto flex gap-4">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Ask a question about your company knowledge base..."
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  disabled={isLoading}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={isLoading || !inputValue.trim()}
                  className="bg-blue-600 text-white hover:bg-blue-700 rounded-lg px-6"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-6">No conversation selected</p>
              <Button
                onClick={handleNewChat}
                className="bg-blue-600 text-white hover:bg-blue-700 rounded-lg px-6"
              >
                <Plus className="w-4 h-4 mr-2" />
                Start a New Chat
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
