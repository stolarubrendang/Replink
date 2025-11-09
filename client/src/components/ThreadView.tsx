import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Paperclip, FileText, Download, X, Image as ImageIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/useWebSocket";
import { ReactionPicker } from "@/components/ReactionPicker";
import { MessageReactions } from "@/components/MessageReactions";
import type { Conversation, Message, Attachment } from "@/data/messages";
import type { Reaction } from "@shared/schema";

interface ThreadViewProps {
  conversation: Conversation | null;
  messages: Message[];
  onSendMessage: (content: string) => void;
}

// Component for displaying document attachments (PDF, Word, Excel)
function AttachmentCard({ attachment, isUser }: { attachment: Attachment; isUser: boolean }) {
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = () => {
    if (attachment.kind === "pdf" || attachment.mime === "application/pdf") {
      return <FileText className="w-8 h-8 text-red-500" />;
    }
    return <FileText className="w-8 h-8 text-blue-500" />;
  };

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-lg border ${
        isUser ? "bg-black/10 border-black/20" : "bg-white/5 border-white/10"
      }`}
      data-testid={`attachment-card-${attachment.id}`}
    >
      <div className="flex-shrink-0">{getFileIcon()}</div>
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium truncate ${isUser ? "text-black" : "text-[#F3F3F3]"}`}
          title={attachment.filename}
        >
          {attachment.filename}
        </p>
        <p className={`text-xs ${isUser ? "text-black/60" : "text-[#9ca3af]"}`}>
          {formatFileSize(attachment.sizeBytes)}
        </p>
      </div>
      <a
        href={attachment.url}
        download={attachment.filename}
        className={`flex-shrink-0 p-2 rounded hover:bg-black/10 transition-colors`}
        data-testid={`button-download-${attachment.id}`}
        aria-label={`Download ${attachment.filename}`}
      >
        <Download className={`w-4 h-4 ${isUser ? "text-black" : "text-[#FF5F1F]"}`} />
      </a>
    </div>
  );
}

// Component for displaying image attachments
function ImageAttachment({ attachment, isUser }: { attachment: Attachment; isUser: boolean }) {
  return (
    <div className="relative group" data-testid={`image-attachment-${attachment.id}`}>
      <img
        src={attachment.url}
        alt={attachment.filename}
        className="max-w-full max-h-64 rounded-lg object-cover cursor-pointer"
        onClick={() => window.open(attachment.url, "_blank")}
      />
      <a
        href={attachment.url}
        download={attachment.filename}
        className={`absolute top-2 right-2 p-2 rounded-full bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity`}
        data-testid={`button-download-image-${attachment.id}`}
        aria-label={`Download ${attachment.filename}`}
        onClick={(e) => e.stopPropagation()}
      >
        <Download className="w-4 h-4 text-white" />
      </a>
    </div>
  );
}

export default function ThreadView({ conversation, messages, onSendMessage }: ThreadViewProps) {
  const [messageInput, setMessageInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const previousConversationIdRef = useRef<string | null>(null);
  const { toast } = useToast();

  // Get current user for reactions
  const { data: currentUser } = useQuery({
    queryKey: ["/api/user"],
  });

  // WebSocket for real-time updates
  const { send: sendWs } = useWebSocket({
    onMessage: (message) => {
      if (message.type === "typing_start" && message.conversationId === conversation?.id) {
        setIsTyping(true);
      } else if (message.type === "typing_stop" && message.conversationId === conversation?.id) {
        setIsTyping(false);
      } else if (message.type === "new_message" && message.conversationId === conversation?.id) {
        // Invalidate messages cache to show new message
        queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversation?.id, "messages"] });
      } else if (message.type === "reaction_added" && message.conversationId === conversation?.id) {
        queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversation?.id, "messages"] });
      } else if (message.type === "reaction_removed" && message.conversationId === conversation?.id) {
        queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversation?.id, "messages"] });
      }
    },
  });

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
      
      // Send typing stop when message is sent
      if (conversation?.id) {
        sendWs({ type: "typing_stop", conversationId: conversation.id });
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Handle typing indicators with debouncing
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessageInput(value);

    if (!conversation?.id) return;

    // Send typing_start on first character
    if (value.length > 0) {
      sendWs({ type: "typing_start", conversationId: conversation.id });

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set new timeout to send typing_stop after 3 seconds
      typingTimeoutRef.current = setTimeout(() => {
        sendWs({ type: "typing_stop", conversationId: conversation.id });
      }, 3000);
    } else {
      // If input is cleared, send typing_stop immediately
      sendWs({ type: "typing_stop", conversationId: conversation.id });
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  // Reset typing indicator and send typing_stop when conversation changes
  useEffect(() => {
    const currentId = conversation?.id || null;
    const previousId = previousConversationIdRef.current;
    
    // Only act if conversation actually changed
    if (previousId && previousId !== currentId) {
      // Send typing_stop to the PREVIOUS conversation
      sendWs({ type: "typing_stop", conversationId: previousId });
      
      // Clear any pending typing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Reset typing indicator
      setIsTyping(false);
    }
    
    // Update the previous conversation ID ref
    previousConversationIdRef.current = currentId;
  }, [conversation?.id, sendWs]);

  const formatMessageTime = (date: Date) => {
    return formatDistanceToNow(date, { addSuffix: true });
  };

  // File upload mutation
  const uploadFileMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch(`/api/conversations/${conversation?.id}/messages/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Upload failed");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate messages cache to refetch with new message
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${conversation?.id}/messages`] });
      setSelectedFile(null);
      setUploadProgress(0);
      toast({
        title: "Success",
        description: "File uploaded successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
      setSelectedFile(null);
      setUploadProgress(0);
    },
  });

  // Add reaction mutation
  const addReactionMutation = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      return apiRequest("POST", `/api/messages/${messageId}/reactions`, { emoji });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversation?.id, "messages"] });
    }
  });

  // Remove reaction mutation
  const removeReactionMutation = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      return apiRequest("DELETE", `/api/messages/${messageId}/reactions`, { emoji });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversation?.id, "messages"] });
    }
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size
    const isImage = file.type.startsWith("image/");
    const maxSize = isImage ? 10 * 1024 * 1024 : 50 * 1024 * 1024;

    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: `Maximum size: ${isImage ? "10MB" : "50MB"}`,
        variant: "destructive",
      });
      return;
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Unsupported file type",
        description: "Allowed: images, PDFs, Word, Excel",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
  };

  const handleUploadFile = () => {
    if (!selectedFile || !conversation) return;

    const formData = new FormData();
    formData.append("file", selectedFile);
    if (messageInput.trim()) {
      formData.append("caption", messageInput.trim());
    }

    uploadFileMutation.mutate(formData);
    setMessageInput("");
  };

  const handleCancelFile = () => {
    setSelectedFile(null);
    setUploadProgress(0);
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
            <div className="group relative">
              <div
                className={`max-w-[70%] rounded-xl px-4 py-3 ${
                  message.isUser
                    ? 'bg-[#FF5F1F] text-black'
                    : 'bg-white/8 text-[#F3F3F3]'
                }`}
              >
                {/* Attachments */}
                {message.attachments && message.attachments.length > 0 && (
                  <div className="mb-3 space-y-2">
                    {message.attachments.map((attachment) =>
                      attachment.kind === "image" ? (
                        <ImageAttachment key={attachment.id} attachment={attachment} isUser={message.isUser} />
                      ) : (
                        <AttachmentCard key={attachment.id} attachment={attachment} isUser={message.isUser} />
                      )
                    )}
                  </div>
                )}

                {/* Message content */}
                {message.content && (
                  <p className="text-sm leading-relaxed" data-testid={`message-content-${message.id}`}>
                    {message.content}
                  </p>
                )}

                <p 
                  className={`text-xs mt-2 ${
                    message.isUser ? 'text-black/70' : 'text-[#9ca3af]'
                  }`}
                  data-testid={`message-timestamp-${message.id}`}
                >
                  {formatMessageTime(message.timestamp)}
                </p>
              </div>

              {/* Add reaction picker - shows on hover */}
              <div className="absolute -top-2 right-2">
                <ReactionPicker onSelectEmoji={(emoji) => addReactionMutation.mutate({ messageId: message.id, emoji })} />
              </div>

              {/* Show reactions below message */}
              {currentUser && (
                <MessageReactions
                  reactions={message.reactions || []}
                  currentUserId={currentUser.id}
                  onReactionClick={(emoji, isUserReaction) => {
                    if (isUserReaction) {
                      removeReactionMutation.mutate({ messageId: message.id, emoji });
                    } else {
                      addReactionMutation.mutate({ messageId: message.id, emoji });
                    }
                  }}
                />
              )}
            </div>
          </div>
        ))}
        
        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-start space-x-3 mb-4 animate-fade-in" data-testid="typing-indicator">
            <div className="w-8 h-8 rounded-full bg-[#FF5F1F]/20 flex items-center justify-center flex-shrink-0">
              <span className="text-xs text-[#FF5F1F] font-medium">
                {conversation?.participantName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="max-w-[70%] bg-white/8 text-[#F3F3F3] rounded-xl px-4 py-3">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-[#9ca3af] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 bg-[#9ca3af] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 bg-[#9ca3af] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Composer */}
      <div className="p-6 border-t border-[#333] bg-[#1a1a1a]">
        {/* File preview */}
        {selectedFile && (
          <div className="mb-3 flex items-center gap-3 p-3 bg-[#0B0B0C] border border-[#333] rounded-lg">
            <FileText className="w-8 h-8 text-[#FF5F1F]" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#F3F3F3] truncate">{selectedFile.name}</p>
              <p className="text-xs text-[#9ca3af]">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={handleCancelFile}
              className="p-2 text-[#9ca3af] hover:text-[#FF5F1F] transition-colors"
              data-testid="button-cancel-file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex items-end space-x-3">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
            className="hidden"
            data-testid="file-input"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-[#9ca3af] hover:text-[#FF5F1F] transition-colors"
            data-testid="button-attach"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={messageInput}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={`Message ${conversation.participantName}...`}
              className="w-full bg-[#0B0B0C] border border-[#333] rounded-lg px-4 py-3 text-[#F3F3F3] placeholder-[#9ca3af] focus:border-[#FF5F1F] focus:outline-none resize-none min-h-[48px] max-h-32"
              rows={1}
              data-testid="message-input"
            />
          </div>

          <button
            onClick={selectedFile ? handleUploadFile : handleSendMessage}
            disabled={selectedFile ? uploadFileMutation.isPending : !messageInput.trim()}
            className={`p-3 rounded-lg transition-colors ${
              selectedFile || messageInput.trim()
                ? 'bg-[#FF5F1F] text-black hover:opacity-90'
                : 'bg-[#333] text-[#9ca3af] cursor-not-allowed'
            }`}
            data-testid="button-send"
          >
            {uploadFileMutation.isPending ? (
              <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
        
        <p className="text-xs text-[#9ca3af] mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}