import React, { useState, useEffect } from 'react';
import { 
  Dialog, DialogContent, DialogActions, Box, Typography, 
  TextField, MenuItem, Divider, Button, CircularProgress 
} from '@mui/material';
import moment from 'moment';
import StatusChip from '@/components/statusButton';
import { Complaint, Student, Technician } from '../types';
import { VAR_PURPLE, VAR_WHITE, dialogStatusOptions } from '../constants';

interface Props {
  open: boolean;
  onClose: () => void;
  complaint: Complaint | null;
  loading: boolean;
  studentInfo: Student | null;
  technicians: Technician[];
  onUpdate: (techId: string, status: string, reason: string) => Promise<void>;
  visibility: 'public' | 'private';
}

export const ComplaintDetailsDialog: React.FC<Props> = ({
  open, onClose, complaint, loading, studentInfo, technicians, onUpdate, visibility
}) => {
  const [selectedTech, setSelectedTech] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [stuckReason, setStuckReason] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isImageZoomed, setIsImageZoomed] = useState(false);

  useEffect(() => {
    if (complaint) {
      setSelectedTech(complaint.technician_id || '');
      setSelectedStatus(complaint.complaint_status);
      setStuckReason(complaint.complaint_reason_stuck || '');
    }
  }, [complaint]);

  const handleSave = async () => {
    setIsUpdating(true);
    await onUpdate(selectedTech, selectedStatus, stuckReason);
    setIsUpdating(false);
  };

  const dialogInputSx = {
    '& .MuiOutlinedInput-root': { 
      borderRadius: '30px',
      '&:hover fieldset': { borderColor: `${VAR_PURPLE} !important` },
      '&.Mui-focused fieldset': { borderColor: `${VAR_PURPLE} !important` },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: `${VAR_PURPLE} !important` }
  };

  const grayMenuItemSx = {
    '&.Mui-selected': {
      backgroundColor: 'rgba(0, 0, 0, 0.08) !important', 
      color: 'black',
      '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.12) !important' },
    },
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" scroll="paper">
      <DialogContent sx={{ padding: '25px', bgcolor: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography style={{fontSize: '18px'}} fontWeight="bold">Complaint Details</Typography>
            {complaint && <StatusChip status={complaint.complaint_status} />}
        </Box>

        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
            <CircularProgress />
          </Box>
        ) : (
          <>
             <TextField label="Complaint Title" fullWidth margin="normal" size="small" value={complaint?.complaint_title || ''} InputProps={{ readOnly: true }} sx={dialogInputSx} />
             <TextField label="Category" fullWidth margin="normal" size="small" value={complaint?.complaint_category || ''} InputProps={{ readOnly: true }} sx={dialogInputSx} />
             <TextField label="Location" fullWidth margin="normal" size="small" value={complaint?.complaint_location || ''} InputProps={{ readOnly: true }} sx={dialogInputSx} />
             <TextField label="Date Submitted" fullWidth margin="normal" size="small" value={complaint ? moment(complaint.created_at).format('LLL') : ''} InputProps={{ readOnly: true }} sx={dialogInputSx} />
             
             <TextField
                label={visibility === 'public' ? "Popularity" : "Priority"}
                fullWidth margin="normal" size="small"
                value={complaint ? (visibility === 'public' ? String(complaint.complaint_upvote ?? 0) : (complaint.complaint_priority || 'N/A')) : ''}
                InputProps={{ readOnly: true }} sx={dialogInputSx} 
             />

             <TextField label="Description" fullWidth margin="normal" size="small" multiline rows={4} value={complaint?.complaint_desc || 'No description provided.'} InputProps={{ readOnly: true }} sx={dialogInputSx} />

             {complaint?.complaint_media_url && (
                <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" display="block" gutterBottom>Attached Media</Typography>
                    <img
                        src={complaint.complaint_media_url} alt="Complaint Media"
                        onClick={() => setIsImageZoomed(true)}
                        style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px', border: '1px solid #e0e0e0', cursor: 'pointer' }}
                    />
                </Box>
             )}

             <Divider sx={{ my: 2 }} />

             <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Admin Actions</Typography>
             
             <TextField select fullWidth margin="normal" size="small" label="Assign Technician" value={selectedTech} onChange={(e) => setSelectedTech(e.target.value)} sx={dialogInputSx}>
                <MenuItem value="" sx={grayMenuItemSx}><em>None (Unassign)</em></MenuItem>
                {technicians.map((tech) => (
                  <MenuItem key={tech.id} value={String(tech.id)} sx={grayMenuItemSx}>{tech.tech_name}</MenuItem>
                ))}
             </TextField>

             <TextField select fullWidth margin="normal" size="small" label="Update Status" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} sx={dialogInputSx}>
                {dialogStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value} sx={grayMenuItemSx}>{option.label}</MenuItem>
                ))}
             </TextField>

             {selectedStatus === 'Stuck' && (
               <TextField fullWidth margin="normal" size="small" label="Reason for 'Stuck' Status" value={stuckReason} onChange={(e) => setStuckReason(e.target.value)} multiline rows={2} placeholder="Why is this case stuck?" sx={dialogInputSx} />
             )}

             <Divider sx={{ my: 2 }} />

             <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Student Information</Typography>
             <TextField label="Name" fullWidth margin="normal" size="small" value={studentInfo?.user_name || 'N/A'} InputProps={{ readOnly: true }} sx={dialogInputSx} />
             <TextField label="Matric No" fullWidth margin="normal" size="small" value={studentInfo?.user_matric || 'N/A'} InputProps={{ readOnly: true }} sx={dialogInputSx} />
             <TextField label="Email" fullWidth margin="normal" size="small" value={studentInfo?.user_email || 'N/A'} InputProps={{ readOnly: true }} sx={dialogInputSx} />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: 'white', borderTop: '1px solid #e0e0e0' }}>
        <Button onClick={onClose} sx={{ color: 'gray', fontWeight: 'bold', textTransform: 'none', borderRadius: '50px', px: 3 }}>Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={isUpdating} sx={{ backgroundColor: VAR_PURPLE, color: VAR_WHITE, px: 4, textTransform: 'none', borderRadius: '50px', '&:hover': { backgroundColor: '#371554' } }} startIcon={isUpdating && <CircularProgress size={20} color="inherit" />}>
          {isUpdating ? 'Updating...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};