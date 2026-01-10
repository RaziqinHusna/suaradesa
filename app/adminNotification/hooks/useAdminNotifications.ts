import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { DbNotification, NotificationFilterType } from '../types';

export const useAdminNotifications = () => {
  const router = useRouter();
  const hasRunLogic = useRef(false);

  // --- State ---
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [allNotifications, setAllNotifications] = useState<DbNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<DbNotification[]>([]);
  const [filter, setFilter] = useState<NotificationFilterType>('all');

  // --- 1. Check Auth ---
  useEffect(() => {
    const checkAdminAccess = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      const userRole = session?.user?.user_metadata?.role || session?.user?.app_metadata?.role;
      
      if (!session || userRole !== 'admin') {
         router.push(session ? '/dashboard' : '/');
         return;
      }
      setAuthLoading(false); 
    };
    checkAdminAccess();
  }, [router]);

  // --- 2. Load Data ---
  useEffect(() => {
    if (authLoading || hasRunLogic.current) return;

    const loadData = async () => {
        hasRunLogic.current = true;
        setDataLoading(true);

        // A. Trigger the background sync (Server-Side)
        try {
            await fetch('/api/admin/sync-notifications', { method: 'POST' });
        } catch (e) {
            console.error("Background sync failed", e);
        }

        // B. Fetch the fresh data from the database
        // FIX: We define 'data' here using const destructuring
        const { data } = await supabase
            .from('notifications')
            .select('*')
            .is('user_id', null) // Only fetch shared admin notifications
            .order('created_at', { ascending: false });

        // C. Update State
        setAllNotifications(data || []);
        setDataLoading(false);
    };

    loadData();
  }, [authLoading]);

  // --- 3. Filter Logic ---
  useEffect(() => {
    if (filter === 'unread') {
      setFilteredNotifications(allNotifications.filter(n => !n.is_read));
    } else {
      setFilteredNotifications(allNotifications);
    }
  }, [filter, allNotifications]);

  // --- Handlers ---

  const handleFilterChange = (_: any, newFilter: NotificationFilterType | null) => {
    if (newFilter) setFilter(newFilter);
  };

  const markAsReadAndRedirect = async (notif: DbNotification) => {
    // Optimistic Update
    setAllNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));

    if (!notif.is_read) {
       await supabase.from('notifications').update({ is_read: true }).eq('id', notif.id);
    }

    if (notif.complaint_id) {
       router.push(`/complaintManagement?search=${notif.complaint_id}`); 
    }
  };

  const markAllAsRead = async () => {
    // Optimistic Update
    setAllNotifications(prev => prev.map(n => ({ ...n, is_read: true })));

    await supabase.from('notifications')
      .update({ is_read: true })
      .eq('is_read', false)
      .is('user_id', null);
  };

  const hasUnread = allNotifications.some(n => !n.is_read);

  return {
    authLoading,
    dataLoading,
    filteredNotifications,
    filter,
    hasUnread,
    handleFilterChange,
    markAsReadAndRedirect,
    markAllAsRead
  };
};