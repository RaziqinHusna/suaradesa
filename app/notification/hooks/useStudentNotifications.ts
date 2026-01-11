import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { DbNotification, NotificationFilterType } from '../types';

export const useStudentNotifications = () => {
  const router = useRouter();
  const hasRunLogic = useRef(false);

  // State
  const [loading, setLoading] = useState(true);
  const [allNotifications, setAllNotifications] = useState<DbNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<DbNotification[]>([]);
  const [filter, setFilter] = useState<NotificationFilterType>('all');
  const [userId, setUserId] = useState<string | null>(null);

  // 1. Auth Check
  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/");
        return;
      }
      setUserId(session.user.id);
    };
    init();
  }, [router]);

  // 2. Sync & Fetch Data
  useEffect(() => {
    if (!userId || hasRunLogic.current) return;

    const syncAndFetch = async () => {
      hasRunLogic.current = true;
      setLoading(true);

      // A. Trigger Server-Side Rules
      try {
        await fetch('/api/student/sync-notifications', { 
            method: 'POST',
            body: JSON.stringify({ userId }),
            headers: { 'Content-Type': 'application/json' }
        });
      } catch (e) {
        console.error("Sync failed", e);
      }

      // B. Fetch Fresh Data
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      setAllNotifications(data || []);
      setLoading(false);
    };

    syncAndFetch();
  }, [userId]);

  // 3. Filter Logic
  useEffect(() => {
    setFilteredNotifications(
      filter === 'unread' ? allNotifications.filter(n => !n.is_read) : allNotifications
    );
  }, [filter, allNotifications]);

  // Handlers
  const handleFilterChange = (_: any, newFilter: NotificationFilterType | null) => {
    if (newFilter) setFilter(newFilter);
  };

  const markAsRead = async (notif: DbNotification) => {
    // Optimistic Update
    setAllNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
    
    // Database Update
    if (!notif.is_read) {
        await supabase.from('notifications').update({ is_read: true }).eq('id', notif.id);
    }
    // Navigate if linked to a complaint
    if (notif.complaint_id) router.push(`/track?id=${notif.complaint_id}`);
  };

  const markAllRead = async () => {
    setAllNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId);
  };

  const hasUnread = allNotifications.some(n => !n.is_read);

  return { 
    loading, 
    filteredNotifications, 
    filter, 
    hasUnread, 
    handleFilterChange, 
    markAsRead, 
    markAllRead 
  };
};