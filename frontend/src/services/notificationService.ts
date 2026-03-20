import api from "@/lib/apiClient";
import type { BackendNotification } from "./donorService";

export interface NotificationsResponse {
  notifications: BackendNotification[];
  unreadCount: number;
}

export const notificationService = {
  getAll: (unreadOnly = false) =>
    api.get<NotificationsResponse>(
      `/api/notifications${unreadOnly ? "?unreadOnly=true" : ""}`
    ),

  markAsRead: (id: string) =>
    api.put<BackendNotification>(`/api/notifications/${id}/read`),

  markAllAsRead: () => api.put<void>("/api/notifications/read-all"),
};
