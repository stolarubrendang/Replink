import { useState, useRef, useEffect } from "react";
import { Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import type { Notification } from "@shared/schema";

export default function NotificationBell() {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get unread count
  const { data: unreadData } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
    queryFn: async () => {
      const res = await fetch("/api/notifications/unread-count", { credentials: "include" });
      if (!res.ok) return { count: 0 };
      return res.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Get notifications
  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    queryFn: async () => {
      const res = await fetch("/api/notifications", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: showDropdown,
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown]);

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await apiRequest("PATCH", `/api/notifications/${notificationId}/read`, {});
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await apiRequest("PATCH", "/api/notifications/mark-all-read", {});
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const unreadCount = unreadData?.count || 0;
  const recentNotifications = notifications.slice(0, 5);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative text-[#9ca3af] hover:text-[#28D1B4] transition-colors"
        data-testid="button-notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span 
            className="absolute -top-1 -right-1 bg-[#FF5F1F] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-pulse"
            data-testid="notification-badge"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div 
          className="absolute right-0 mt-2 w-80 bg-[#1a1a1a] border border-[#333] rounded-lg shadow-xl z-50"
          data-testid="notification-dropdown"
        >
          <div className="flex items-center justify-between p-4 border-b border-[#333]">
            <h3 className="poster-head text-lg text-[#F3F3F3]">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs text-[#28D1B4] hover:underline"
                data-testid="button-mark-all-read"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {recentNotifications.length === 0 ? (
              <div className="p-8 text-center text-[#9ca3af]">
                <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-[#333]">
                {recentNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                    className={`p-4 cursor-pointer transition-colors ${
                      !notification.read 
                        ? "bg-[#28D1B4]/5 hover:bg-[#28D1B4]/10 border-l-2 border-[#28D1B4]" 
                        : "hover:bg-[#0B0B0C]"
                    }`}
                    data-testid={`notification-${notification.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        {notification.type === "application_received" ? (
                          <div className="w-8 h-8 bg-[#28D1B4]/20 rounded-full flex items-center justify-center">
                            <span className="text-[#28D1B4] text-lg">✉️</span>
                          </div>
                        ) : (
                          <div className="w-8 h-8 bg-[#FF5F1F]/20 rounded-full flex items-center justify-center">
                            <span className="text-[#FF5F1F] text-lg">📋</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#F3F3F3] mb-1">
                          {notification.title}
                        </p>
                        <p className="text-xs text-[#9ca3af] mb-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-[#9ca3af]">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-[#28D1B4] rounded-full flex-shrink-0 mt-2" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {notifications.length > 5 && (
            <div className="p-3 border-t border-[#333] text-center">
              <button className="text-sm text-[#28D1B4] hover:underline" data-testid="button-view-all">
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
