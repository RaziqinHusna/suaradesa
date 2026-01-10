"use client";

import React, { useState, useEffect } from 'react';
// FIX: Added Box, Alert, Button to imports
import { Grid, CircularProgress, Typography, Stack, Box, Alert, Button } from '@mui/material';
import AdminLayout from '@/components/adminLayout';

// Logic & Data
import { useAdminDashboard } from './hooks/useAdminDashboard';
import { COLORS } from './constants/themeConstants';

// UI Components
import { DashboardHeader } from './components/DashboardHeader';
import { KpiStatsGrid } from './components/KpiStatsGrid';
import { CategoryPieChart } from './components/CategoryPieChart';
import { PopularComplaints } from './components/PopularComplaints';
import { DashboardSkeleton } from './components/DashboardSkeleton';

const AdminDashboardPage: React.FC = () => {
  const { 
    authLoading, 
    isDataLoading,
    error, // <--- Destructure error here
    timePeriod, 
    kpiStats, 
    pieData, 
    popularComplaints,
    handlePeriodChange,
    navigateToComplaintStatus,
    navigateToComplaintDetail
  } = useAdminDashboard();

  // --- HYDRATION FIX ---
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  // 1. Auth Loading
  if (authLoading) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <CircularProgress sx={{ color: COLORS.PURPLE, mb: 2 }} />
        <Typography sx={{ color: COLORS.PURPLE, fontWeight: 'bold' }}>Validating Admin Access...</Typography>
      </div>
    );
  }

  // 2. Error State (Optimzation #2)
  if (error) {
    return (
      <AdminLayout>
        <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mt: 5 }}>
          <Alert severity="error" sx={{ width: '100%', maxWidth: '600px' }}>
            {error}
          </Alert>
          <Button 
            variant="contained" 
            onClick={() => window.location.reload()} 
            sx={{ bgcolor: COLORS.PURPLE }}
          >
            Retry
          </Button>
        </Box>
      </AdminLayout>
    );
  }

  // 3. Main Dashboard
  return (
    <AdminLayout>
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', marginTop: '6px' }}>
        
        <DashboardHeader 
          timePeriod={timePeriod} 
          onPeriodChange={handlePeriodChange} 
        />

        {isDataLoading ? (
          <DashboardSkeleton />
        ) : (
          <Grid container spacing={2} sx={{ overflow: 'visible' }}>
            
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
              <Stack spacing={2}>
                <KpiStatsGrid 
                  stats={kpiStats} 
                  loading={false} 
                  onCardClick={navigateToComplaintStatus} 
                />
                <CategoryPieChart 
                  data={pieData} 
                />
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
              <PopularComplaints 
                complaints={popularComplaints} 
                loading={false} 
                onItemClick={navigateToComplaintDetail} 
              />
            </Grid>
          </Grid>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;