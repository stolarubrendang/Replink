import { formatDistanceToNow } from "date-fns";
import { AvatarWithFallback } from "@/components/profile/AvatarWithFallback";
import type { Conversation } from "@/data/messages";

interface ConversationListProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onConversationSelect: (conversationId: string) => void;
}

export default function ConversationList({ 
  conversations, 
  activeConversationId, 
  onConversationSelect 
}: ConversationListProps) {

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffHours < 1) {
      return `${Math.floor(diffHours * 60)}m ago`;
    } else if (diffHours < 24) {
      return `${Math.floor(diffHours)}h ago`;
    } else if (diffHours < 48) {
      return "Yesterday";
    } else {
      return formatDistanceToNow(date, { addSuffix: true });
    }
  };

  const truncateMessage = (message: string, maxLength: number = 45) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + "...";
  };

  return (
    <div className="w-80 bg-[#1a1a1a] border-r border-[#333] h-full flex flex-col" data-testid="conversation-list">
      {/* Sidebar Header */}
      <div className="p-6 border-b border-[#333]">
        <h2 className="poster-head text-xl text-[#F3F3F3] uppercase">RECENT MESSAGES</h2>
        <p className="text-[#9ca3af] text-sm mt-1">Connect with sales leaders and D2D pros</p>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            onClick={() => onConversationSelect(conversation.id)}
            className={`p-4 border-b border-[#333] cursor-pointer transition-colors hover:bg-white/5 ${
              activeConversationId === conversation.id ? 'bg-white/5' : ''
            }`}
            data-testid={`conversation-item-${conversation.id}`}
          >
            <div className="flex items-start space-x-3">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <AvatarWithFallback
                  src={conversation.avatar}
                  name={conversation.participantName}
                  className="w-12 h-12"
                  testId={`avatar-${conversation.id}`}
                />
                {conversation.unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#FF5F1F] rounded-full flex items-center justify-center">
                    <span className="text-black text-xs font-bold">
                      {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                    </span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="poster-head text-sm text-[#F3F3F3] truncate" data-testid={`participant-name-${conversation.id}`}>
                    {conversation.participantName}
                  </h3>
                  <span className="text-xs text-[#9ca3af] flex-shrink-0" data-testid={`timestamp-${conversation.id}`}>
                    {formatTime(conversation.lastMessageTime)}
                  </span>
                </div>
                
                <p className="text-xs text-[#9ca3af] uppercase tracking-wide mb-2" data-testid={`org-${conversation.id}`}>
                  {conversation.participantOrg}
                </p>
                
                <p 
                  className={`text-sm leading-relaxed ${
                    conversation.unreadCount > 0 ? 'text-[#F3F3F3] font-medium' : 'text-[#9ca3af]'
                  }`}
                  data-testid={`last-message-${conversation.id}`}
                >
                  {truncateMessage(conversation.lastMessage)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}