/**
 * types.ts
 * Shared interfaces for the Admin Notification module.
 */

export interface DbNotification {
  id: number;
  created_at: string;
  message: string;
  is_read: boolean;
  complaint_id: number | null;
  user_id: string;
}

export interface ComplaintData {
  complaint_id: number;
  created_at: string;
  complaint_status: string;
  technician_id: string | null;
  complaint_category: string;
}

export type NotificationFilterType = 'all' | 'unread';