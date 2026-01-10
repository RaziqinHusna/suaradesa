import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { getStartDate } from '../utils/dashboardHelpers';
import { CATEGORY_COLORS, KPIStats, ChartDataPoint, Complaint } from '../constants/themeConstants';

export const useAdminDashboard = () => {
  const router = useRouter();
  
  // State
  const [authLoading, setAuthLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState('allTime');
  const [kpiStats, setKpiStats] = useState<KPIStats>({ new: 0, stuck: 0, closed: 0, total: 0 });
  const [pieData, setPieData] = useState<ChartDataPoint[]>([]);
  const [popularComplaints, setPopularComplaints] = useState<Complaint[]>([]);
  
  // NEW: Error State
  const [error, setError] = useState<string | null>(null);

  // 1. Check Admin Access
  useEffect(() => {
    const checkAdminAccess = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      const userRole = session?.user?.user_metadata?.role || session?.user?.app_metadata?.role;

      if (error || !session || userRole !== 'admin') {
        router.push(session ? '/dashboard' : '/');
        return;
      }
      setAuthLoading(false);
    };

    checkAdminAccess();
  }, [router]);

  // 2. Fetch Data Logic
  const fetchDashboardData = useCallback(async () => {
    if (authLoading) return;

    setIsDataLoading(true);
    setError(null); // Reset error before fetching
    const startDate = getStartDate(timePeriod);
    const effectiveDate = startDate ? startDate.toISOString() : '1970-01-01T00:00:00Z';

    try {
      // Parallel Fetching (Optimization #1)
      const [statsResponse, popularResponse] = await Promise.all([
        supabase.rpc('get_dashboard_stats', { start_date: effectiveDate }),
        supabase
          .from('complaint_form')
          .select('*')
          .neq('complaint_status', 'Closed Case')
          .eq('complaint_is_private', false)
          .gte('created_at', effectiveDate)
          .order('vote_count', { ascending: false, nullsFirst: false })
          .limit(5)
      ]);

      if (statsResponse.error) throw statsResponse.error;
      if (popularResponse.error) throw popularResponse.error;

      if (statsResponse.data) {
        setKpiStats(statsResponse.data.kpis);
        const processedPieData = (statsResponse.data.category_counts || []).map((item: any) => ({
          name: item.name || 'Other',
          value: item.value,
          color: CATEGORY_COLORS[item.name] || '#9E9E9E'
        }));
        setPieData(processedPieData);
      }

      setPopularComplaints(popularResponse.data as Complaint[]);

    } catch (err: any) {
      console.error(err);
      // Set the error message string
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setIsDataLoading(false);
    }
  }, [timePeriod, authLoading]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handlePeriodChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTimePeriod(event.target.value);
  };

  const navigateToComplaintStatus = (status: string) => {
      const map: Record<string, string> = { 'new': 'Case Submitted', 'stuck': 'Stuck', 'closed': 'Closed Case', 'total': 'all' };
      if(map[status]) router.push(`/complaintManagement?status=${map[status]}`);
  };

  const navigateToComplaintDetail = (id: number) => {
    router.push(`/complaintManagement?search=${id}`);
  };

  return {
    authLoading,
    isDataLoading,
    error,
    timePeriod,
    kpiStats,
    pieData,
    popularComplaints,
    handlePeriodChange,
    navigateToComplaintStatus,
    navigateToComplaintDetail
  };
};