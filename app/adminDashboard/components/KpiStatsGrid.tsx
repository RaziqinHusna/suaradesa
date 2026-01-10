import React, { useMemo } from 'react';
import { Grid, Card, CardContent, Box, CircularProgress } from '@mui/material';
import { FaClipboardList, FaExclamationCircle, FaCheckCircle, FaWrench } from 'react-icons/fa';
import { grey } from '@mui/material/colors';
import { COLORS, KPIStats } from '../constants/themeConstants';

interface KpiStatsGridProps {
  stats: KPIStats;
  loading: boolean;
  onCardClick: (key: string) => void;
}

export const KpiStatsGrid: React.FC<KpiStatsGridProps> = ({ stats, loading, onCardClick }) => {
  
  const kpiCards = useMemo(() => [
    { title: 'New Complaints', value: stats.new, icon: <FaExclamationCircle />, color: COLORS.KPI.NEW, key: 'new' },
    { title: 'Stuck Complaints', value: stats.stuck, icon: <FaWrench />, color: COLORS.KPI.STUCK, key: 'stuck' },
    { title: 'Closed Complaints', value: stats.closed, icon: <FaCheckCircle />, color: COLORS.KPI.CLOSED, key: 'closed' },
    { title: 'Total Complaints', value: stats.total, icon: <FaClipboardList />, color: COLORS.PURPLE, key: 'total' },
  ], [stats]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100px' }}>
        <CircularProgress sx={{ color: COLORS.PURPLE }} />
      </Box>
    );
  }

  return (
    <Grid container spacing={2}>
      {kpiCards.map((kpi, index) => (
        // FIX: Removed 'item', changed 'xs={6}' to 'size={{ xs: 6 }}'
        <Grid key={index} size={{ xs: 6 }}>
          <Card sx={{ 
            borderRadius: '25px', 
            height: '100px', 
            boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
            border: `1px solid ${grey[300]}` 
          }}>
            <CardContent sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
              <h2 style={{ fontSize: '14px', margin: 0, color: COLORS.BLACK }}>{kpi.title}</h2>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ margin: 0, lineHeight: '1', fontSize: '36px', color: COLORS.BLACK }}>{kpi.value}</h1>
                
                <Box 
                  onClick={() => onCardClick(kpi.key)}
                  sx={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    bgcolor: COLORS.YELLOW, color: COLORS.BLACK,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'transform 0.2s',
                    '&:hover': { transform: 'scale(1.1)' }
                  }}
                >
                  <span style={{ fontSize: '16px' }}>{kpi.icon}</span>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};