import { useState, useEffect, useRef, useCallback } from 'react'; // Added useCallback
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { DbNotification, NotificationFilterType } from '../types';

export const useAdminNotifications = () => {
  const router = useRouter();
  
  // State
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [allNotifications, setAllNotifications] = useState<DbNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<DbNotification[]>([]);
  const [filter, setFilter] = useState<NotificationFilterType>('all');

  // 1. Check Auth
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

  // 2. Define Data Fetching Logic (Refactored to be reusable)
  const fetchAndSync = useCallback(async () => {
    setDataLoading(true);
    
    // A. Run Logic Calculation (The Sync)
    try {
        await fetch('api/admin/sync-notifications', { method: 'POST' });
      } catch (e) {
        console.error("Background sync failed", e);
    }

    // B. Fetch Result
    const { data } = await supabase
        .from('notifications')
        .select('*')
        .is('user_id', null)
        .order('created_at', { ascending: false });

    setAllNotifications(data || []);
    setDataLoading(false);
  }, []);

  // 3. Initial Load + Realtime Subscription
  useEffect(() => {
    if (authLoading) return;

    // Initial Fetch
    fetchAndSync();

    // Subscribe to Realtime Changes
    const channel = supabase
      .channel('admin-dashboard-changes')
      // Trigger 1: If a NEW complaint is created, run sync logic
      .on(
        'postgres_changes', 
        { event: '*', schema: 'public', table: 'complaint_form' }, 
        (payload) => {
            console.log('Complaint change detected:', payload);
            fetchAndSync();
        }
      )
      // Trigger 2: If a notification is updated, refresh list
      .on(
        'postgres_changes', 
        { event: '*', schema: 'public', table: 'notifications' }, 
        () => {
            fetchAndSync();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authLoading, fetchAndSync]);

  // 4. Filter Logic
  useEffect(() => {
    if (filter === 'unread') {
      setFilteredNotifications(allNotifications.filter(n => !n.is_read));
    } else {
      setFilteredNotifications(allNotifications);
    }
  }, [filter, allNotifications]);

  const handleFilterChange = (_: any, newFilter: NotificationFilterType | null) => {
    if (newFilter) setFilter(newFilter);
  };

  // 5. Actions
  const markAsReadAndRedirect = async (notif: DbNotification) => {
    setAllNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
    if (!notif.is_read) {
       await supabase.from('notifications').update({ is_read: true }).eq('id', notif.id);
    }
    if (notif.complaint_id) {
       router.push(`/complaintManagement?search=${notif.complaint_id}`); 
    }
  };

  const markAllAsRead = async () => {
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