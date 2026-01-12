"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Box, 
  Typography, 
  TextField, 
  MenuItem, 
  Button, 
  CircularProgress, 
  Alert, 
  Modal, 
  Paper,
  IconButton
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloseIcon from '@mui/icons-material/Close';

import StudentLayout from '../../components/studentLayout';
import { supabase } from '../../lib/supabaseClient';

// Theme Constants
const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554';

const CreatePage = () => {
  const router = useRouter();
  
  // --- UI State ---
  const [authLoading, setAuthLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [generalMessage, setGeneralMessage] = useState({ text: '', type: 'error' as 'error' | 'success' });

  // --- Form Data State ---
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    category: '',
    visibility: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<FileList | null>(null);

  // Security: Check user session on page load
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/");
      } else {
        const role = session.user.user_metadata?.role || session.user.app_metadata?.role;
        if (role === 'admin') {
          router.push("/adminDashboard");
        } else {
          setAuthLoading(false);
        }
      }
    };
    checkUser();
  }, [router]);

  // Validation Logic
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (!formData.location.trim()) newErrors.location = "Hostel Location is required";
    if (!formData.category) newErrors.category = "Please select a category";
    if (!formData.visibility) newErrors.visibility = "Please select visibility";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setGeneralMessage({ text: '', type: 'error' });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Session expired. Please log in again.");

      let publicImageUrl = null;

      // 1. Upload Image to Supabase Storage
      if (images && images.length > 0) {
        const file = images[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${session.user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('complaint_media')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('complaint_media')
          .getPublicUrl(filePath);
        
        publicImageUrl = urlData.publicUrl;
      }

      // 2. Insert Data into Database
      const { error: dbError } = await supabase
        .from('complaint_form')
        .insert([{
          complaint_title: formData.title,
          complaint_desc: formData.description,
          complaint_location: formData.location,
          complaint_category: formData.category,
          complaint_is_private: formData.visibility === 'TRUE',
          user_uuid: session.user.id,
          complaint_status: 'Case Submitted',
          vote_count: 0, 
          complaint_media_url: publicImageUrl
        }]);

      if (dbError) throw dbError;

      // 3. Clear form and show success
      setShowSuccess(true);
      setFormData({ title: '', description: '', location: '', category: '', visibility: '' });
      setImages(null);
    } catch (err: any) {
      setGeneralMessage({ text: err.message || "Failed to submit complaint", type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress sx={{ color: PURPLE }} />
      </Box>
    );
  }

  return (
    <StudentLayout>
      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: '800px', mx: 'auto' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3, color: 'text.primary' }}>
          Create New Complaint
        </Typography>

        {generalMessage.text && (
          <Alert severity={generalMessage.type} sx={{ mb: 3, borderRadius: '8px' }}>
            {generalMessage.text}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            fullWidth label="Title" name="title" margin="normal"
            placeholder="e.g., Broken fan in room 205"
            value={formData.title} onChange={handleInputChange}
            error={!!errors.title} helperText={errors.title}
            sx={inputStyles}
          />

          <TextField
            fullWidth multiline rows={4} label="Description" name="description" margin="normal"
            placeholder="Detailed information about the issue..."
            value={formData.description} onChange={handleInputChange}
            error={!!errors.description} helperText={errors.description}
            sx={descriptionStyles}
          />

          <TextField
            fullWidth label="Hostel Location" name="location" margin="normal"
            placeholder="e.g., L06: Level 2"
            value={formData.location} onChange={handleInputChange}
            error={!!errors.location} helperText={errors.location}
            sx={inputStyles}
          />

          <Box sx={{ display: 'flex', gap: 2, mt: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
            <TextField
              select fullWidth label="Category" name="category"
              value={formData.category} onChange={handleInputChange}
              error={!!errors.category} helperText={errors.category}
              sx={inputStyles}
            >
              {['Electrical', 'Plumbing', 'Furniture', 'Locksmith', 'Network', 'Pest', 'General'].map((cat) => (
                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
              ))}
            </TextField>

            <TextField
              select fullWidth label="Visibility" name="visibility"
              value={formData.visibility} onChange={handleInputChange}
              error={!!errors.visibility} helperText={errors.visibility}
              sx={inputStyles}
            >
              <MenuItem value="FALSE">Public</MenuItem>
              <MenuItem value="TRUE">Private</MenuItem>
            </TextField>
          </Box>

          <Button
            variant="outlined" component="label" fullWidth
            startIcon={<CloudUploadIcon />}
            sx={uploadBtnStyles}
          >
            {images && images.length > 0 ? `${images.length} file(s) selected` : "Upload Photos (Optional)"}
            <input type="file" hidden multiple accept="image/*" onChange={(e) => setImages(e.target.files)} />
          </Button>

          <Button
            type="submit" fullWidth variant="contained"
            disabled={isSubmitting}
            sx={submitBtnStyles}
          >
            {isSubmitting ? <CircularProgress size={24} color="inherit" /> : "Submit Complaint"}
          </Button>
        </Box>
      </Box>

      <Modal open={showSuccess} onClose={() => setShowSuccess(false)}>
        <Paper sx={modalStyles}>
          <IconButton onClick={() => setShowSuccess(false)} sx={{ position: 'absolute', right: 8, top: 8 }}>
            <CloseIcon />
          </IconButton>
          <CheckCircleOutlineIcon sx={{ fontSize: 64, color: '#10B981', mb: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1, color: PURPLE }}>
            Submitted!
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
            Your complaint has been recorded and is awaiting review.
          </Typography>
          <Button 
            fullWidth variant="contained" 
            onClick={() => setShowSuccess(false)}
            sx={{ bgcolor: PURPLE, borderRadius: '50px', '&:hover': { bgcolor: DARKER_PURPLE } }}
          >
            Close
          </Button>
        </Paper>
      </Modal>
    </StudentLayout>
  );
};

// --- STYLES (Rounded Corners Applied Here) ---

const inputStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px', // Full rounded pill shape
    paddingLeft: '10px',
    '&.Mui-focused fieldset': { borderColor: PURPLE },
  },
  '& .MuiInputLabel-root': { marginLeft: '12px' },
  '& .MuiInputLabel-root.Mui-focused': { color: PURPLE },
};

const descriptionStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '24px', // Slightly less round for the large text area so it looks better
    '&.Mui-focused fieldset': { borderColor: PURPLE },
  },
  '& .MuiInputLabel-root': { marginLeft: '12px' },
  '& .MuiInputLabel-root.Mui-focused': { color: PURPLE },
};

const uploadBtnStyles = { 
  mt: 3, mb: 4, py: 2, 
  borderRadius: '50px',
  borderStyle: 'dashed', 
  color: PURPLE, 
  borderColor: PURPLE,
  textTransform: 'none',
  '&:hover': { borderColor: DARKER_PURPLE, borderStyle: 'dashed', bgcolor: '#f9f5fb' }
};

const submitBtnStyles = {
  bgcolor: PURPLE,
  py: 1.5,
  borderRadius: '50px',
  fontSize: '1rem',
  fontWeight: 'bold',
  textTransform: 'none',
  '&:hover': { bgcolor: DARKER_PURPLE },
  '&.Mui-disabled': { bgcolor: '#ccc' }
};

const modalStyles = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '90%', sm: 400 },
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: '25px',
  textAlign: 'center',
  outline: 'none'
};

export default CreatePage;
