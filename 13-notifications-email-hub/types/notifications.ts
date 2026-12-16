export type NotificationChannel = "in_app" | "email" | "sms";

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  actionUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface TransactionalEmailPayload {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}
