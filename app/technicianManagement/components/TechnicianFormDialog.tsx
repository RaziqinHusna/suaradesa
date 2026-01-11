import React from 'react';
import { Dialog, DialogContent, DialogTitle, DialogActions, TextField, MenuItem, Button } from '@mui/material';
import TechnicianImageUpload from './TechnicianImageUpload';
import { customTextFieldSx, specializationOptions } from '../constants';
import { TechnicianFormState } from '../types';

interface Props {
  open: boolean;
  isEditMode: boolean;
  formData: TechnicianFormState;
  setFormData: React.Dispatch<React.SetStateAction<TechnicianFormState>>;
  onClose: () => void;
  onSave: () => void;
  onDeleteRequest: () => void; // Trigger for the separate delete dialog
  showDeleteButton: boolean;
}

const TechnicianFormDialog: React.FC<Props> = ({ 
  open, isEditMode, formData, setFormData, onClose, onSave, onDeleteRequest, showDeleteButton 
}) => {

  const handleFullNameChange = (value: string) => {
    if (/^[A-Za-z\s]+$/.test(value) || value === '') {
      setFormData({ ...formData, tech_name: value });
    }
  };

  const handlePhoneChange = (value: string) => {
    if (/^(\d{0,3})(-?)(\d{0,7})$/.test(value) || value === '') {
      setFormData({ ...formData, tech_phone: value });
    }
  };

  const handleStaffIdChange = (value: string) => {
    if (/^\d{0,10}$/.test(value)) {
      setFormData({ ...formData, staff_id: value });
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogContent sx={{ padding: '25px' }}>
        <DialogTitle sx={{typography:'h6'}} gutterBottom>
            {isEditMode ? 'Edit Technician' : 'Add New Technician'}
        </DialogTitle>
        
        <TechnicianImageUpload 
            imageUrl={formData.tech_image_url} 
            onImageUpdate={(url) => setFormData(prev => ({ ...prev, tech_image_url: url }))} 
        />

        <TextField label="Full Name" fullWidth margin='normal' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
            value={formData.tech_name} onChange={(e) => handleFullNameChange(e.target.value)}
            helperText="Letters and spaces only. No symbols or numbers." error={!/^[A-Za-z\s]*$/.test(formData.tech_name)} />
        
        <TextField label="Staff ID" fullWidth margin='normal' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
            value={formData.staff_id} onChange={(e) => handleStaffIdChange(e.target.value)}
            helperText="Numbers only, max 10 digits." error={!!(formData.staff_id && !/^\d{1,10}$/.test(formData.staff_id))}
            disabled={isEditMode} />
        
        <TextField label="Phone Number" fullWidth margin='normal' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
            value={formData.tech_phone} onChange={(e) => handlePhoneChange(e.target.value)}
            helperText="Format: 01X-XXXXXXX (e.g., 012-3456789)" error={!!(formData.tech_phone && !/^01\d-\d{7}$/.test(formData.tech_phone))} />
        
        <TextField select label="Specialization" fullWidth margin='normal' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
            value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}>
            {specializationOptions.slice(1).map((option) => (<MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>))}
        </TextField>
        </DialogContent>
        
        <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
        <Button onClick={onClose} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
        {showDeleteButton && (
            <Button onClick={onDeleteRequest} variant="contained" sx={{ bgcolor: 'red', borderRadius: '50px', textTransform: 'none' }}>
            Delete
            </Button>
        )}
        <Button onClick={onSave} variant="contained" sx={{ bgcolor: '#491d74', borderRadius: '50px', textTransform: 'none' }}>{isEditMode ? 'Save' : 'Add'}</Button>
        </DialogActions>
    </Dialog>
  );
};

export default TechnicianFormDialog;