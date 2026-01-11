import React from 'react';
import { Dialog, DialogContent, Box, Typography, Alert, TextField, DialogActions, Button } from '@mui/material';
import moment from 'moment';
import StatusChip from '@/components/statusButton';
import { Complaint } from '../types';
import { VAR_PURPLE, VAR_HOVER_PURPLE } from '../constants';

interface Props {
  open: boolean;
  complaint: Complaint | null;
  onClose: () => void;
  onRequestCloseCase: () => void;
}

const ComplaintDetailsDialog: React.FC<Props> = ({ open, complaint, onClose, onRequestCloseCase }) => {
  
  const purpleReadonlySx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '30px', 
      '&:hover fieldset': { borderColor: `${VAR_PURPLE} !important` },
      '&.Mui-focused fieldset': { borderColor: `${VAR_PURPLE} !important` },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: `${VAR_PURPLE} !important` }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogContent sx={{ padding: '25px' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography style={{fontSize: '18px'}} fontWeight="bold">Complaint Details</Typography>
          {complaint && <StatusChip status={complaint.complaint_status} />}
        </Box>

        {/* --- ADMIN REQUEST ALERT BANNER --- */}
        {complaint?.complaint_status === 'Request to Close Case' && (
          <Alert 
            severity="info" 
            sx={{ 
              mb: 2, 
              borderRadius: '12px',
              backgroundColor: '#e3f2fd', 
              color: '#0d47a1',
              border: '1px solid #bbdefb',
              '& .MuiAlert-icon': { color: '#0d47a1' }
            }}
          >
            <Typography variant="body2" fontWeight="bold">Admin Request:</Typography>
            <Typography variant="caption">The admin believes this issue is resolved. Please click "Close Case" below to confirm.</Typography>
          </Alert>
        )}

        <TextField label="Complaint Title" fullWidth margin="normal" size="small" value={complaint?.complaint_title || ''} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />
        <TextField label="Category" fullWidth margin="normal" size="small" value={complaint?.complaint_category || ''} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />
        <TextField label="Location" fullWidth margin="normal" size="small" value={complaint?.complaint_location || 'N/A'} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />
        <TextField label="Date Submitted" fullWidth margin="normal" size="small" value={complaint ? moment(complaint.created_at).format('LLL') : ''} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />
        <TextField label="Description" fullWidth margin="normal" size="small" multiline rows={4} value={complaint?.complaint_desc || 'No description provided.'} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />

        {complaint?.complaint_media_url && (
            <Box sx={{ mt: 1 }}>
                <Typography variant="caption" display="block" gutterBottom>Attached Media</Typography>
                <img src={complaint.complaint_media_url} alt="Complaint Media" style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px', cursor: 'pointer' }} />
            </Box>
        )}
      </DialogContent>
      
      <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
        {complaint?.complaint_status !== 'Closed Case' && (
          <Button 
            variant="contained" 
            onClick={onRequestCloseCase} 
            sx={{ 
              borderRadius: '50px', 
              textTransform: 'none', 
              backgroundColor: '#d32f2f',
              color: 'white',
              '&:hover': { backgroundColor: '#b71c1c' } 
            }}
          >
            Close Case
          </Button>
        )}
        
        {complaint?.complaint_status === 'Closed Case' && <Box />}

        <Button onClick={onClose} sx={{ backgroundColor: VAR_PURPLE, color: 'white', borderRadius: '50px', paddingLeft: '20px', paddingRight: '20px', textTransform: 'none', '&:hover': { backgroundColor: VAR_HOVER_PURPLE } }} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ComplaintDetailsDialog;