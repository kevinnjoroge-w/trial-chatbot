import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatWindow } from "@/components/ChatWindow";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Plus, LogOut, Settings, MoreVertical } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Chat() {
  const { user, logout } = useAuth();
  const [, params] = useRoute("/chat/:conversationId");
  const [conversationId, setConversationId] = useState<string | null>(
    params?.conversationId || null
  );

  const getConversations = trpc.chat.getConversations.useQuery();
  const createConversation = trpc.chat.createConversation.useMutation();

  const handleNewChat = async () => {
    try {
      const result = await createConversation.mutateAsync();
      setConversationId(result.id);
      getConversations.refetch();
    } catch (error) {
      console.error("Failed to create conversation:", error);
    }
  };

  useEffect(() => {
    if (!conversationId && getConversations.data && getConversations.data.length > 0) {
      setConversationId(getConversations.data[0].id);
    }
  }, [getConversations.data, conversationId]);

  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-sidebar text-sidebar-foreground flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-sidebar-border">
          <img
            src="/manus-storage/jossie_logo_46c22d68.webp"
            alt="Jossie Virtual Employee"
            className="h-8 mb-2"
          />
          <h1 className="text-sm font-semibold">Knowledge Base</h1>
        </div>

        {/* New Chat Button */}
        <div className="p-4 border-b border-sidebar-border">
          <Button
            onClick={handleNewChat}
            className="w-full bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>

        {/* Conversations List */}
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-2">
            {getConversations.data?.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setConversationId(conv.id)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  conversationId === conv.id
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "hover:bg-sidebar-accent/20"
                }`}
              >
                <div className="truncate font-medium">{conv.title}</div>
                <div className="text-xs opacity-75">
                  {formatDistanceToNow(new Date(conv.createdAt), {
                    addSuffix: true,
                  })}
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border space-y-2">
          <div className="flex items-center gap-2 px-2">
            <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center text-xs font-semibold">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs opacity-75 truncate">{user.email}</p>
            </div>
          </div>

          {user.role === "admin" && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20"
            >
              <Settings className="w-4 h-4 mr-2" />
              Admin Panel
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout()}
            className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {conversationId ? (
          <ChatWindow
            key={conversationId}
            conversationId={conversationId}
            onConversationUpdate={() => getConversations.refetch()}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-muted-foreground mb-4">
                No conversation selected
              </p>
              <Button onClick={handleNewChat}>Start a New Chat</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
