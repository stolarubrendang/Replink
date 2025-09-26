import { useState, useRef, useEffect } from "react";
import { Send, Paperclip } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Conversation, Message } from "@/data/messages";

interface ThreadViewProps {
  conversation: Conversation | null;
  messages: Message[];
  onSendMessage: (content: string) => void;
}

export default function ThreadView({ conversation, messages, onSendMessage }: ThreadViewProps) {
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [messageInput]);

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      onSendMessage(messageInput.trim());
      setMessageInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatMessageTime = (date: Date) => {
    return formatDistanceToNow(date, { addSuffix: true });
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#0B0B0C]" data-testid="thread-view-empty">
        <div className="text-center">
          <h3 className="poster-head text-2xl text-[#9ca3af] mb-4">SELECT A CONVERSATION</h3>
          <p className="text-[#9ca3af]">Choose a conversation from the sidebar to start messaging.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0B0B0C]" data-testid="thread-view">
      {/* Thread Header */}
      <div className="p-6 border-b border-[#333] bg-[#1a1a1a]">
        <div className="flex items-center space-x-3">
          <img
            src={conversation.avatar}
            alt={conversation.participantName}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <h2 className="poster-head text-lg text-[#F3F3F3]" data-testid="thread-participant-name">
              {conversation.participantName}
            </h2>
            <p className="text-[#9ca3af] text-sm uppercase tracking-wide" data-testid="thread-participant-org">
              {conversation.participantOrg}
            </p>
          </div>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
            data-testid={`message-${message.id}`}
          >
            <div
              className={`max-w-[70%] rounded-xl px-4 py-3 ${
                message.isUser
                  ? 'bg-[#FF5F1F] text-black'
                  : 'bg-white/8 text-[#F3F3F3]'
              }`}
            >
              <p className="text-sm leading-relaxed" data-testid={`message-content-${message.id}`}>
                {message.content}
              </p>
              <p 
                className={`text-xs mt-2 ${
                  message.isUser ? 'text-black/70' : 'text-[#9ca3af]'
                }`}
                data-testid={`message-timestamp-${message.id}`}
              >
                {formatMessageTime(message.timestamp)}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Composer */}
      <div className="p-6 border-t border-[#333] bg-[#1a1a1a]">
        <div className="flex items-end space-x-3">
          <button
            className="p-3 text-[#9ca3af] hover:text-[#FF5F1F] transition-colors"
            data-testid="button-attach"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Message ${conversation.participantName}...`}
              className="w-full bg-[#0B0B0C] border border-[#333] rounded-lg px-4 py-3 text-[#F3F3F3] placeholder-[#9ca3af] focus:border-[#FF5F1F] focus:outline-none resize-none min-h-[48px] max-h-32"
              rows={1}
              data-testid="message-input"
            />
          </div>

          <button
            onClick={handleSendMessage}
            disabled={!messageInput.trim()}
            className={`p-3 rounded-lg transition-colors ${
              messageInput.trim()
                ? 'bg-[#FF5F1F] text-black hover:opacity-90'
                : 'bg-[#333] text-[#9ca3af] cursor-not-allowed'
            }`}
            data-testid="button-send"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        <p className="text-xs text-[#9ca3af] mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}