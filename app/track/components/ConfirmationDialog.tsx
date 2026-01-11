import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';
import { Complaint } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  complaint: Complaint | null;
}

const ConfirmationDialog: React.FC<Props> = ({ open, onClose, onConfirm, complaint }) => {
  const isRequestClose = complaint?.complaint_status === 'Request to Close Case';

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      PaperProps={{ sx: { borderRadius: '15px' } }}
    >
      <DialogTitle>
        {isRequestClose ? "Confirm Resolution" : "Close Case?"}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {isRequestClose 
            ? "The admin has marked this job as done. Confirming this will permanently close the case."
            : "Are you sure you want to close this case? This indicates the issue is resolved or no longer valid."
          }
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button 
          onClick={onClose} 
          sx={{ color: 'gray', borderRadius: '50px', textTransform: 'none' }}
        >
          Cancel
        </Button>
        <Button 
          onClick={onConfirm} 
          color="error" 
          variant="contained" 
          autoFocus
          sx={{ 
            borderRadius: '50px', 
            textTransform: 'none',
            backgroundColor: '#d32f2f',
            '&:hover': { backgroundColor: '#b71c1c' }
          }}
        >
          {isRequestClose ? "Confirm & Close" : "Close Case"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;