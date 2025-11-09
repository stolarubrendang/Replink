export interface Attachment {
  id: string;
  messageId: string;
  kind: string; // "image" | "pdf" | "doc"
  mime: string;
  sizeBytes: number;
  url: string;
  thumbUrl?: string | null;
  filename: string;
  width?: number | null;
  height?: number | null;
  uploadedAt: string;
}

export interface Reaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  timestamp: Date;
  isUser: boolean;
  attachments?: Attachment[];
  reactions?: Reaction[];
}

export interface Conversation {
  id: string;
  participantName: string;
  participantOrg: string;
  avatar: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  isActive?: boolean;
}

export const conversationsData: Conversation[] = [
  {
    id: "conv-1",
    participantName: "Sarah Chen",
    participantOrg: "RIPPLE FIBER",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b742?w=40&h=40&fit=crop&crop=face",
    lastMessage: "Thoughts on this presentation?",
    lastMessageTime: new Date(Date.now() - 5 * 60000), // 5 minutes ago
    unreadCount: 2,
    isActive: true
  },
  {
    id: "conv-2", 
    participantName: "Jess Mackey",
    participantOrg: "TESLA ENERGY",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
    lastMessage: "Their sales script tears it all down, then slowly bu...",
    lastMessageTime: new Date(Date.now() - 30 * 60000), // 30 minutes ago
    unreadCount: 0
  },
  {
    id: "conv-3",
    participantName: "Will Hernandez", 
    participantOrg: "SUNRUN",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
    lastMessage: "Top-shelf stuff. Jess.",
    lastMessageTime: new Date(Date.now() - 2 * 60 * 60000), // 2 hours ago
    unreadCount: 0
  },
  {
    id: "conv-4",
    participantName: "Chad Evans",
    participantOrg: "VIVINT",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face",
    lastMessage: "That's all I needed to hear. Talk soon!",
    lastMessageTime: new Date(Date.now() - 24 * 60 * 60000), // Yesterday
    unreadCount: 0
  },
  {
    id: "conv-5",
    participantName: "Tyler Watts",
    participantOrg: "ADT SECURITY",
    avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=40&h=40&fit=crop&crop=face",
    lastMessage: "Can I use some of your talk track on this appointment?",
    lastMessageTime: new Date(Date.now() - 24 * 60 * 60000), // Yesterday
    unreadCount: 0
  },
  {
    id: "conv-6",
    participantName: "Katie Yuja",
    participantOrg: "ENPHASE",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
    lastMessage: "I just uploaded the edited video!",
    lastMessageTime: new Date(Date.now() - 24 * 60 * 60000), // Yesterday
    unreadCount: 0
  },
  {
    id: "conv-7",
    participantName: "Sorah Chen",
    participantOrg: "RIPPLE FIBER",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b742?w=40&h=40&fit=crop&crop=face",
    lastMessage: "Shoughts on this presentation?",
    lastMessageTime: new Date(Date.now() - 24 * 60 * 60000), // Yesterday
    unreadCount: 0
  },
  {
    id: "conv-8",
    participantName: "Devin Simmons",
    participantOrg: "TESLA ENERGY", 
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
    lastMessage: "Great work on the Austin campaign!",
    lastMessageTime: new Date(Date.now() - 2 * 24 * 60 * 60000), // 2 days ago
    unreadCount: 0
  }
];

export const messagesData: Message[] = [
  // Sarah Chen conversation
  {
    id: "msg-1",
    conversationId: "conv-1",
    senderId: "sarah-chen",
    content: "Thoughts on this presentation?",
    timestamp: new Date(Date.now() - 5 * 60000),
    isUser: false
  },
  {
    id: "msg-2", 
    conversationId: "conv-1",
    senderId: "user",
    content: "Super clear. A-to-Z game-plan for setting appointments. How's your close rate?",
    timestamp: new Date(Date.now() - 3 * 60000),
    isUser: true
  },
  {
    id: "msg-3",
    conversationId: "conv-1", 
    senderId: "sarah-chen",
    content: "Can't complain! 40-50% range on a good week",
    timestamp: new Date(Date.now() - 2 * 60000),
    isUser: false
  },
  {
    id: "msg-4",
    conversationId: "conv-1",
    senderId: "user", 
    content: "I'm making a couple of tweaks on the back half. Sky's the limit. Gotta get reps hyped.",
    timestamp: new Date(Date.now() - 1 * 60000),
    isUser: true
  },
  {
    id: "msg-5",
    conversationId: "conv-1",
    senderId: "sarah-chen",
    content: "Thoughts on this presentation?",
    timestamp: new Date(Date.now() - 30000),
    isUser: false
  },

  // Jess Mackey conversation
  {
    id: "msg-6",
    conversationId: "conv-2",
    senderId: "jess-mackey", 
    content: "Their sales script tears it all down, then slowly builds back up. Really effective approach.",
    timestamp: new Date(Date.now() - 30 * 60000),
    isUser: false
  },
  {
    id: "msg-7",
    conversationId: "conv-2",
    senderId: "user",
    content: "Yeah I've seen that methodology work well. The key is timing the rebuild perfectly.",
    timestamp: new Date(Date.now() - 25 * 60000),
    isUser: true
  }
];