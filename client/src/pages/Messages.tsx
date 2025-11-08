import { useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/navigation";
import ConversationList from "@/components/ConversationList";
import ThreadView from "@/components/ThreadView";
import { conversationsData, messagesData, type Message } from "@/data/messages";

export default function MessagesPage() {
  const [activeConversationId, setActiveConversationId] = useState<string | null>("conv-1");
  const [messages, setMessages] = useState<Message[]>(messagesData);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const activeConversation = conversationsData.find(conv => conv.id === activeConversationId) || null;
  const threadMessages = messages.filter(msg => msg.conversationId === activeConversationId);

  const handleConversationSelect = (conversationId: string) => {
    setActiveConversationId(conversationId);
    setIsSidebarOpen(false); // Close sidebar on mobile after selection
  };

  const handleSendMessage = (content: string) => {
    if (!activeConversationId) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId: activeConversationId,
      senderId: "user",
      content,
      timestamp: new Date(),
      isUser: true
    };

    setMessages(prev => [...prev, newMessage]);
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
            conversations={conversationsData}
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
                  conversations={conversationsData}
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
          messages={threadMessages}
          onSendMessage={handleSendMessage}
        />
        </div>
      </div>
    </div>
  );
}