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
    setFormData({ ...formData, tech_name: value });
  };

  const handlePhoneChange = (value: string) => {
    setFormData({ ...formData, tech_phone: value });
  };

  const handleStaffIdChange = (value: string) => {
    setFormData({ ...formData, staff_id: value });
  };

  const isNameInvalid = formData.tech_name !== '' && !/^[A-Za-z\s]+$/.test(formData.tech_name);
  const isStaffIdInvalid = formData.staff_id !== '' && !/^\d{1,10}$/.test(formData.staff_id);
  const isPhoneInvalid = formData.tech_phone !== '' && !/^01\d-\d{7}$/.test(formData.tech_phone);

  // Check if any field is empty
  const isFormIncomplete = !formData.tech_name || !formData.staff_id || !formData.tech_phone || !formData.specialization;
  
  // Combine all errors to decide if we should disable the button
  const isSaveDisabled = isNameInvalid || isStaffIdInvalid || isPhoneInvalid || isFormIncomplete;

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

        <TextField 
            label="Full Name" 
            fullWidth 
            margin= 'dense' 
            size='small' 
            sx={{ ...customTextFieldSx, width: '100%' }}
            value={formData.tech_name} 
            onChange={(e) => handleFullNameChange(e.target.value)}
            helperText={isNameInvalid ? "Letters and spaces only." : " "} // Show specific error message
            error={isNameInvalid} 
        />
        
        <TextField 
            label="Staff ID" 
            fullWidth 
            margin='none'
            size='small' 
            sx={{ ...customTextFieldSx, width: '100%' }}
            value={formData.staff_id} 
            onChange={(e) => handleStaffIdChange(e.target.value)}
            helperText={isStaffIdInvalid ? "Numbers only, max 10 digits." : " "}
            error={isStaffIdInvalid}
            disabled={isEditMode} 
        />
        
        <TextField 
            label="Phone Number" 
            fullWidth 
            margin='none' 
            size='small' 
            sx={{ ...customTextFieldSx, width: '100%' }}
            value={formData.tech_phone} 
            onChange={(e) => handlePhoneChange(e.target.value)}
            helperText={isPhoneInvalid ? "Format: 01X-XXXXXXX" : " "}
            error={isPhoneInvalid} 
        />

        <TextField select label="Specialization" fullWidth margin='none' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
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
        <Button onClick={onSave} variant="contained" disabled={isSaveDisabled}sx={{ bgcolor: '#491d74', borderRadius: '50px', textTransform: 'none' }}>{isEditMode ? 'Save' : 'Add'}</Button>
        </DialogActions>
    </Dialog>
  );
};

export default TechnicianFormDialog;