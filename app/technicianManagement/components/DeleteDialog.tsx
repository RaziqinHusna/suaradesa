import React from 'react';
import { Dialog, DialogContent, DialogActions, Button, Typography } from '@mui/material';

interface Props {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

const DeleteDialog: React.FC<Props> = ({ open, onClose, onConfirm }) => (
    <Dialog open={open} onClose={onClose}>
        <DialogContent sx={{ padding: '20px' }}>
            <Typography>Are you sure you want to delete this technician? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose} sx={{ color: 'gray', borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
            <Button onClick={onConfirm} variant="contained" sx={{ bgcolor: 'red', borderRadius: '50px', textTransform: 'none' }}>Delete</Button>
        </DialogActions>
    </Dialog>
);

export default DeleteDialog;