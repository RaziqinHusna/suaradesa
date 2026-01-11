export interface DbNotification {
    id: number;
    created_at: string;
    message: string;
    is_read: boolean;
    complaint_id: number | null;
    user_id: string; 
}
  
export type NotificationFilterType = 'all' | 'unread';