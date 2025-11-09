import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import ConversationList from "@/components/ConversationList";
import ThreadView from "@/components/ThreadView";
import type { Conversation, Message } from "@/data/messages";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { 
  Conversation as DbConversation, 
  Message as DbMessage,
  User 
} from "@shared/schema";

// Transform database conversation to UI conversation
function transformConversation(
  dbConv: DbConversation & { rep?: User; org?: User; lastMessageContent?: string; unreadCount?: number },
  currentUserId: string
): Conversation {
  // Determine the other participant
  const isRep = dbConv.repId === currentUserId;
  const otherParticipant = isRep ? dbConv.org : dbConv.rep;
  
  return {
    id: dbConv.id,
    participantName: otherParticipant?.displayName || "Unknown User",
    participantOrg: "REPLINK", // TODO: Get from opportunity or org profile
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
    lastMessage: dbConv.lastMessageContent || "",
    lastMessageTime: new Date(dbConv.lastMessageAt),
    unreadCount: dbConv.unreadCount || 0,
    isActive: false
  };
}

// Transform database message to UI message
function transformMessage(dbMsg: DbMessage & { attachments?: any[]; reactions?: any[] }, currentUserId: string): Message {
  const isUser = dbMsg.senderId === currentUserId;
  
  return {
    id: dbMsg.id,
    conversationId: dbMsg.conversationId,
    senderId: dbMsg.senderId,
    content: dbMsg.content || "", // Handle nullable content for attachment-only messages
    timestamp: new Date(dbMsg.createdAt),
    isUser,
    attachments: dbMsg.attachments ?? [],
    reactions: dbMsg.reactions ?? []
  };
}

export default function MessagesPage() {
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Fetch current user
  const { data: currentUser } = useQuery<User>({
    queryKey: ["/api/user"]
  });

  // Fetch conversations with polling every 3 seconds (only when tab is active)
  const { data: conversations = [], isLoading: isLoadingConversations } = useQuery<any[]>({
    queryKey: ["/api/conversations"],
    enabled: !!currentUser,
    refetchInterval: 3000, // Poll every 3 seconds
    refetchIntervalInBackground: false, // Pause polling when tab is inactive
  });

  // Transform conversations for UI
  const uiConversations: Conversation[] = currentUser 
    ? conversations.map(conv => transformConversation(conv, currentUser.id))
    : [];

  // Fetch messages for active conversation with polling every 3 seconds (only when tab is active)
  const { data: messages = [], isLoading: isLoadingMessages } = useQuery<DbMessage[]>({
    queryKey: ["/api/conversations", activeConversationId, "messages"],
    enabled: !!activeConversationId,
    refetchInterval: 3000, // Poll every 3 seconds
    refetchIntervalInBackground: false, // Pause polling when tab is inactive
  });

  // Transform messages for UI
  const uiMessages: Message[] = currentUser && messages
    ? messages.map(msg => transformMessage(msg, currentUser.id))
    : [];

  // Mark conversation as read when messages are viewed
  useEffect(() => {
    if (activeConversationId && messages.length > 0) {
      const markAsRead = async () => {
        try {
          await apiRequest("POST", `/api/conversations/${activeConversationId}/read`, {});
          // Invalidate conversations cache to update unread counts
          queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
        } catch (error) {
          console.error("Failed to mark as read:", error);
        }
      };
      markAsRead();
    }
  }, [activeConversationId, messages.length]);

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!activeConversationId) throw new Error("No active conversation");
      return apiRequest("POST", `/api/conversations/${activeConversationId}/messages`, { content });
    },
    onSuccess: () => {
      // Refetch messages for this conversation
      queryClient.invalidateQueries({ 
        queryKey: ["/api/conversations", activeConversationId, "messages"] 
      });
      // Refetch conversations list to update last message
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    }
  });

  const activeConversation = uiConversations.find(conv => conv.id === activeConversationId) || null;

  const handleConversationSelect = (conversationId: string) => {
    setActiveConversationId(conversationId);
    setIsSidebarOpen(false); // Close sidebar on mobile after selection
  };

  const handleSendMessage = (content: string) => {
    if (!activeConversationId) return;
    sendMessageMutation.mutate(content);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="messages-page">
      <Navigation />
      
      <div className="h-[calc(100vh-64px)] flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden bg-[#1a1a1a] border-b border-[#333] p-4 flex items-center justify-between">
          <h1 className="poster-head text-xl text-[#F3F3F3]">MESSAGES</h1>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-[#F3F3F3] hover:text-[#FF5F1F] transition-colors"
            data-testid="mobile-menu-toggle"
          >
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Main Layout */}
        <div className="flex-1 flex relative">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <ConversationList
            conversations={uiConversations}
            activeConversationId={activeConversationId}
            onConversationSelect={handleConversationSelect}
          />
        </div>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden fixed inset-0 bg-black/50 z-40"
              />
              
              {/* Sidebar */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "tween", duration: 0.2 }}
                className="lg:hidden fixed left-0 top-0 h-full z-50"
              >
                <ConversationList
                  conversations={uiConversations}
                  activeConversationId={activeConversationId}
                  onConversationSelect={handleConversationSelect}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Thread View */}
        <ThreadView
          conversation={activeConversation}
          messages={uiMessages}
          onSendMessage={handleSendMessage}
        />
        </div>
      </div>
    </div>
  );
}