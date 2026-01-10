import React from 'react';
import { Grid, Card, CardContent, Skeleton, Stack, Box } from '@mui/material';
import { grey } from '@mui/material/colors';

export const DashboardSkeleton: React.FC = () => {
  return (
    <Grid container spacing={2}>
      
      {/* === LEFT COLUMN === */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Stack spacing={2}>
          
          {/* 1. KPI Stats Skeleton (4 Cards) */}
          <Grid container spacing={2}>
            {[1, 2, 3, 4].map((item) => (
              <Grid key={item} size={{ xs: 6 }}>
                <Card sx={{ borderRadius: '25px', height: '100px', border: `1px solid ${grey[200]}`, boxShadow: 'none' }}>
                  <CardContent sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                    {/* Title Placeholder */}
                    <Skeleton variant="text" width="60%" height={20} />
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {/* Number Placeholder */}
                      <Skeleton variant="rectangular" width={40} height={30} sx={{ borderRadius: 1 }} />
                      {/* Icon Circle Placeholder */}
                      <Skeleton variant="circular" width={32} height={32} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* 2. Chart Skeleton */}
          <Card sx={{ borderRadius: '25px', height: '400px', border: `1px solid ${grey[200]}`, boxShadow: 'none' }}>
             <Box sx={{ px: 3, pt: 3 }}>
                <Skeleton variant="text" width={120} height={30} />
             </Box>
             <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
                {/* A big circle to mimic the Pie Chart */}
                <Skeleton variant="circular" width={200} height={200} />
             </CardContent>
          </Card>

        </Stack>
      </Grid>

      {/* === RIGHT COLUMN (Popular List Skeleton) === */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Card sx={{ borderRadius: '25px', height: '100%', minHeight: '500px', border: `1px solid ${grey[200]}`, boxShadow: 'none' }}>
          <Box sx={{ px: 3, pt: 3 }}>
            <Skeleton variant="text" width={150} height={30} />
          </Box>
          <CardContent sx={{ pt: 2 }}>
            <Stack spacing={2}>
              {/* Generate 4 fake list items */}
              {[1, 2, 3, 4].map((i) => (
                <Box key={i} sx={{ border: `1px solid ${grey[200]}`, borderRadius: '8px', p: 2 }}>
                   {/* Title Line */}
                   <Skeleton variant="text" width="80%" height={24} sx={{ mb: 1 }} />
                   {/* Tags Row */}
                   <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <Skeleton variant="rounded" width={80} height={20} />
                      <Skeleton variant="rounded" width={120} height={20} />
                   </Box>
                   {/* Description Lines */}
                   <Skeleton variant="text" width="100%" />
                   <Skeleton variant="text" width="60%" />
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Grid>

    </Grid>
  );
};