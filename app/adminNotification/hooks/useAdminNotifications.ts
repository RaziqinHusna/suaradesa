import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { DbNotification, NotificationFilterType } from '../types';

export const useAdminNotifications = () => {
  const router = useRouter();
  const hasRunLogic = useRef(false);

  // state
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [allNotifications, setAllNotifications] = useState<DbNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<DbNotification[]>([]);
  const [filter, setFilter] = useState<NotificationFilterType>('all');

  // check auth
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

  // load data
  useEffect(() => {
    if (authLoading || hasRunLogic.current) return;

    const loadData = async () => {
        hasRunLogic.current = true;
        setDataLoading(true);

        // trigger the background sync
        try {
            await fetch('/api/admin/sync-notifications', { method: 'POST' });
        } catch (e) {
            console.error("Background sync failed", e);
        }

        // fetch the fresh data from the database
        const { data } = await supabase
            .from('notifications')
            .select('*')
            .is('user_id', null)
            .order('created_at', { ascending: false });

        // update State
        setAllNotifications(data || []);
        setDataLoading(false);
    };

    loadData();
  }, [authLoading]);

  // filter logic
  useEffect(() => {
    if (filter === 'unread') {
      setFilteredNotifications(allNotifications.filter(n => !n.is_read));
    } else {
      setFilteredNotifications(allNotifications);
    }
  }, [filter, allNotifications]);

  // handlers
  const handleFilterChange = (_: any, newFilter: NotificationFilterType | null) => {
    if (newFilter) setFilter(newFilter);
  };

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