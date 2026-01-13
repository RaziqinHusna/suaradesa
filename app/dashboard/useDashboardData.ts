import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient'; // Ensure path is correct
import { Complaint } from './types';

export const useDashboardData = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  
  // Filtering & Sorting State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('All');

  // 1. Initial Fetch
  useEffect(() => {
    let mounted = true;
    const initialize = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.replace("/"); return; }

      const userId = session.user.id;
      if (mounted) setCurrentUserId(userId);

      const { data, error } = await supabase
        .from('complaint_form')
        .select(`*, complaint_votes (user_id)`)
        .eq('complaint_is_private', false)
        .order('created_at', { ascending: false });

      // Check if the current user's ID exists in the vote relation array
      if (!error && data && mounted) {
        const formatted: Complaint[] = data.map((c: any) => ({
          ...c,
          hasUpvoted: c.complaint_votes?.some((v: any) => v.user_id === userId)
        }));
        setComplaints(formatted);
      }
      if (mounted) setLoading(false);
    };
    initialize();
    return () => { mounted = false; };
  }, [router]);

  // 2. Real-time Subscription
  useEffect(() => {
    if (!currentUserId) return;
    const channel = supabase.channel('dashboard_updates')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'complaint_form' }, (payload) => {
        const newComplaint = payload.new as Complaint;
        setComplaints(prev => prev.map(c => {
          if (c.complaint_id === newComplaint.complaint_id) {
            return { ...c, vote_count: newComplaint.vote_count, hasUpvoted: c.hasUpvoted };
          }
          return c;
        }));
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'complaint_form' }, (payload) => {
        if (!payload.new.complaint_is_private) {
            setComplaints(prev => [{ ...payload.new, hasUpvoted: false } as Complaint, ...prev]);
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [currentUserId]);

  // 3. Upvote Logic
  const handleToggleUpvote = async (complaintId: number, currentHasUpvoted: boolean) => {
    if (!currentUserId) return;

    // IMMEDIATE LOCAL UPDATE
    setComplaints(prev => prev.map(c => {
      if (c.complaint_id === complaintId) {
        // Adjust count based on the toggle direction
        return { ...c, hasUpvoted: !currentHasUpvoted, 
          vote_count: currentHasUpvoted ? c.vote_count - 1 : c.vote_count + 1 };
      }
      return c;
    }));

    // ASYNC BACKEND SYNC
    if (currentHasUpvoted) {
      // Remove upvote
      await supabase.from('complaint_votes').delete()
      .eq('complaint_id', complaintId).eq('user_id', currentUserId);
    } else {
      // Add upvote
      await supabase.from('complaint_votes')
      .insert({ complaint_id: complaintId, user_id: currentUserId });
    }
  };

  // 4. Processed List (Filtered & Sorted)
  const processedComplaints = useMemo(() => {
    let result = complaints.filter(c => {
      const matchesSearch = 
        (c.complaint_title || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
        (c.complaint_desc || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'All' || c.complaint_category === filterCategory;
      return matchesSearch && matchesCategory;
    });

    return result.sort((a, b) => {
      if (sortOrder === 'most_upvoted') return b.vote_count - a.vote_count;
      if (sortOrder === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [complaints, searchTerm, filterCategory, sortOrder]);

  
  return {
    loading,
    processedComplaints,
    searchTerm, setSearchTerm,
    filterCategory, setFilterCategory,
    sortOrder, setSortOrder,
    handleToggleUpvote,
    resetFilters: () => { setSearchTerm(""); setFilterCategory("All"); setSortOrder("All"); }
  };
};