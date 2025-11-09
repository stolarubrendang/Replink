import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import { parse } from "cookie";
import type { SessionData } from "express-session";
import { storage } from "./storage";

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private connections = new Map<string, Set<AuthenticatedWebSocket>>();
  private sessionParser: any;

  initialize(server: Server, sessionParser: any) {
    this.sessionParser = sessionParser;
    
    this.wss = new WebSocketServer({ 
      server,
      path: "/ws"
    });

    this.wss.on("connection", this.handleConnection.bind(this));

    const interval = setInterval(() => {
      this.wss?.clients.forEach((ws: AuthenticatedWebSocket) => {
        if (ws.isAlive === false) {
          return ws.terminate();
        }
        ws.isAlive = false;
        ws.ping();
      });
    }, 30000);

    this.wss.on("close", () => {
      clearInterval(interval);
    });

    console.log("WebSocket server initialized on /ws");
  }

  private handleConnection(ws: AuthenticatedWebSocket, req: any) {
    const cookies = parse(req.headers.cookie || "");
    const sessionId = cookies["connect.sid"];

    if (!sessionId) {
      ws.close(1008, "No session");
      return;
    }

    this.sessionParser(req, {} as any, () => {
      const session = (req as any).session as SessionData & { passport?: { user?: string } };
      const userId = session?.passport?.user;

      if (!userId) {
        ws.close(1008, "Not authenticated");
        return;
      }

      ws.userId = userId;
      ws.isAlive = true;

      if (!this.connections.has(userId)) {
        this.connections.set(userId, new Set());
      }
      this.connections.get(userId)!.add(ws);

      console.log(`WebSocket connected: user ${userId}`);

      ws.on("pong", () => {
        ws.isAlive = true;
      });

      ws.on("message", (data: Buffer) => {
        this.handleMessage(ws, data);
      });

      ws.on("close", () => {
        this.removeConnection(userId, ws);
        console.log(`WebSocket disconnected: user ${userId}`);
      });

      ws.on("error", (error) => {
        console.error("WebSocket error:", error);
        this.removeConnection(userId, ws);
      });
    });
  }

  private handleMessage(ws: AuthenticatedWebSocket, data: Buffer) {
    try {
      const message = JSON.parse(data.toString());
      
      switch (message.type) {
        case "typing_start":
          this.broadcastToConversation(
            message.conversationId,
            ws.userId!,
            {
              type: "typing_start",
              conversationId: message.conversationId,
              userId: ws.userId
            }
          );
          break;

        case "typing_stop":
          this.broadcastToConversation(
            message.conversationId,
            ws.userId!,
            {
              type: "typing_stop",
              conversationId: message.conversationId,
              userId: ws.userId
            }
          );
          break;

        default:
          console.warn("Unknown WebSocket message type:", message.type);
      }
    } catch (error) {
      console.error("Error handling WebSocket message:", error);
    }
  }

  private removeConnection(userId: string, ws: AuthenticatedWebSocket) {
    const userConnections = this.connections.get(userId);
    if (userConnections) {
      userConnections.delete(ws);
      if (userConnections.size === 0) {
        this.connections.delete(userId);
      }
    }
  }

  async broadcastNewMessage(conversationId: string, message: any) {
    try {
      const conversation = await storage.getConversationById(conversationId);
      if (!conversation) return;

      const participantIds = [conversation.repId, conversation.orgId].filter(Boolean) as string[];
      
      const data = {
        type: "new_message",
        conversationId,
        message
      };

      this.sendToUsers(participantIds, data);
    } catch (error) {
      console.error("Failed to broadcast new message:", error);
    }
  }

  async broadcastReaction(conversationId: string, messageId: string, reaction: any, action: "add" | "remove") {
    try {
      const conversation = await storage.getConversationById(conversationId);
      if (!conversation) return;

      const participantIds = [conversation.repId, conversation.orgId].filter(Boolean) as string[];
      
      const data = {
        type: action === "add" ? "reaction_added" : "reaction_removed",
        conversationId,
        messageId,
        reaction
      };

      this.sendToUsers(participantIds, data);
    } catch (error) {
      console.error("Failed to broadcast reaction:", error);
    }
  }

  async broadcastToConversation(
    conversationId: string,
    excludeUserId: string,
    data: any
  ) {
    try {
      const conversation = await storage.getConversationById(conversationId);
      if (!conversation) return;

      const participantIds = [conversation.repId, conversation.orgId]
        .filter(Boolean)
        .filter((id) => id !== excludeUserId) as string[];

      this.sendToUsers(participantIds, data);
    } catch (error) {
      console.error("Failed to broadcast to conversation:", error);
    }
  }

  private sendToUsers(userIds: string[], data: any) {
    const message = JSON.stringify(data);
    userIds.forEach((userId) => {
      const userSockets = this.connections.get(userId);
      if (userSockets) {
        userSockets.forEach((socket) => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(message);
          }
        });
      }
    });
  }

  sendToUser(userId: string, data: any) {
    const userSockets = this.connections.get(userId);
    if (userSockets) {
      const message = JSON.stringify(data);
      userSockets.forEach((socket) => {
        if (socket.readyState === WebSocket.OPEN) {
          socket.send(message);
        }
      });
    }
  }

  getConnectedUserIds(): string[] {
    return Array.from(this.connections.keys());
  }

  isUserOnline(userId: string): boolean {
    return this.connections.has(userId);
  }
}

export const wsManager = new WebSocketManager();
