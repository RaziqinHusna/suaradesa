import React from 'react';
import { Dialog, DialogContent, DialogActions, Button } from '@mui/material';

interface Props {
    open: boolean;
    techName?: string;
    newAvailability: boolean | null;
    onClose: () => void;
    onConfirm: () => void;
}

const AvailabilityDialog: React.FC<Props> = ({ open, techName, newAvailability, onClose, onConfirm }) => (
    <Dialog open={open} onClose={onClose}>
        <DialogContent style={{ padding: '25px' }}>
            <p>Change {techName}'s availability to {newAvailability ? 'Available' : 'Unavailable'}?</p>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
            <Button onClick={onClose} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
            <Button onClick={onConfirm} variant="contained" sx={{ bgcolor: '#491d74', borderRadius: '50px', textTransform: 'none' }}>Yes</Button>
        </DialogActions>
    </Dialog>
);

export default AvailabilityDialog;