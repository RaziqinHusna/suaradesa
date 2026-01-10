import React from 'react';
import { Card, CardContent, Box, CircularProgress, Stack } from '@mui/material';
import { grey } from '@mui/material/colors';
import { FaTags, FaMapMarkerAlt, FaArrowUp } from 'react-icons/fa';
import { COLORS, Complaint } from '../constants/themeConstants';
import { getTimeAgoString } from '../utils/dashboardHelpers';

interface PopularComplaintsProps {
  complaints: Complaint[];
  loading: boolean;
  onItemClick: (id: number) => void;
}

export const PopularComplaints: React.FC<PopularComplaintsProps> = ({ complaints, loading, onItemClick }) => {
  return (
    <Card sx={{ 
      borderRadius: '25px', 
      boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)', 
      border: `1px solid ${grey[300]}`,
      height: { xs: 'auto', md: 'calc(100% - 115px)'}, // Adjust based on header/layout
      maxHeight: { md: `calc(100vh - 115px)` },
      display: 'flex', flexDirection: 'column'
    }}>
      <Box sx={{ px: 3, pt: 3 }}>
        <h2 style={{ margin: 0 }}>High Popularity</h2>
      </Box>
      
      <CardContent sx={{ pt: 2, overflowY: 'auto', flex: 1 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 5 }}>
            <CircularProgress sx={{ color: COLORS.PURPLE }} />
          </Box>
        ) : (
          <Stack spacing={2}>
            {complaints.length === 0 && (
               <p style={{ color: grey[500], fontStyle: 'italic', textAlign: 'center' }}>No popular public complaints found.</p>
            )}
            
            {complaints.map((item) => (
              <Box 
                key={item.complaint_id} 
                onClick={() => onItemClick(item.complaint_id)}
                sx={{
                  border: '1px solid #ccc', borderRadius: '8px', padding: '15px',
                  cursor: 'pointer', transition: 'background-color 0.2s',
                  '&:hover': { backgroundColor: grey[100] }
                }}
              >
                <h2>{item.complaint_title}</h2>
            
                <div style={{ display: 'flex', gap: '20px', margin: '10px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontStyle: 'italic', color: 'gray' }}>
                    <FaTags size={16} /> <span style={{ fontSize: '12px' }}>{item.complaint_category}</span>
                  </div>
                  {item.complaint_location && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontStyle: 'italic', color: 'gray' }}>
                      <FaMapMarkerAlt size={16} /> <span style={{ fontSize: '12px' }}>{item.complaint_location}</span>
                    </div>
                  )}
                </div>

                <p style={{ marginBottom: '10px' }}>{item.complaint_desc || 'No description available.'}</p>

                {item.complaint_media_url && (
                  <div style={{ borderRadius: '10px', backgroundColor: '#f0f0f0', padding: '10px', display: 'flex', justifyContent: 'center', marginBottom: '10px'}}>
                    <img src={item.complaint_media_url} alt="Evidence" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <div style={{ 
                      display: 'flex', alignItems: 'center', backgroundColor: 'white', 
                      padding: '6px 12px', border: '1px solid #ccc', borderRadius: '50px',
                      color: COLORS.PURPLE, fontWeight: 'bold' 
                   }}>
                     <FaArrowUp style={{ marginRight: '5px' }} /> {item.vote_count || 0}
                   </div>
                   <div style={{ fontSize: '12px', color: 'gray' }}>{getTimeAgoString(item.created_at)}</div>
                </div>
              </Box>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};