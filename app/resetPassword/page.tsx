"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Alert, 
  Paper, 
  Container 
} from "@mui/material";
import { supabase } from "@/lib/supabaseClient";

// Theme Constants
const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554';

export default function ResetPasswordPage() {
  const router = useRouter();

  // --- States ---
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [generalMessage, setGeneralMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null);

  // --- Validation Logic ---
  const validatePassword = () => {
    if (!newPassword) {
      setPasswordError("❌ New Password cannot be empty.");
      return false;
    }
    if (newPassword.length < 6) {
      setPasswordError("❌ Password must be at least 6 characters.");
      return false;
    }
    setPasswordError(null);
    return true;
  };

  const validateConfirm = () => {
    if (newPassword !== confirmPassword) {
      setConfirmError("❌ Passwords do not match.");
      return false;
    }
    setConfirmError(null);
    return true;
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralMessage(null);

    const isPassValid = validatePassword();
    const isConfirmValid = validateConfirm();

    if (!isPassValid || !isConfirmValid) return;

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        setGeneralMessage({ text: `❌ ${error.message}`, type: 'error' });
      } else {
        setGeneralMessage({ text: "✅ Password updated! Redirecting to login...", type: 'success' });
        setTimeout(() => router.push('/'), 2000);
      }
    } catch (err) {
      setGeneralMessage({ text: "❌ An unexpected error occurred.", type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Helper for dynamic border colors
  const getDynamicStyle = (hasError: any) => ({
    ...inputStyles,
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: hasError ? '#ef4444' : 'rgba(0, 0, 0, 0.23)',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: hasError ? '#ef4444' : 'black',
    }
  });

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f3eef8', display: 'flex', flexDirection: 'column' }}>
      {/* Header Bar */}
      <Box sx={{ p: 2, bgcolor: PURPLE, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <img src="/logobw.png" alt="Logo" style={{ height: '32px' }} />
        <img src="/usm_logo.png" alt="USM Logo" style={{ height: '36px' }} />
      </Box>

      {/* Centering Wrapper */}
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
        <Container maxWidth="sm">
          <Paper elevation={3} sx={{ borderRadius: '24px', overflow: 'hidden' }}>
            {/* Form Title */}
            <Box sx={{ bgcolor: PURPLE, color: 'white', py: 2, textAlign: 'center' }}>
              <Typography variant="h6" fontWeight="bold">Set New Password</Typography>
            </Box>

            <Box component="form" onSubmit={handleUpdatePassword} noValidate sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {generalMessage && (
                <Alert 
                  severity={generalMessage.type} 
                  sx={{ borderRadius: '12px', mb: 1 }}
                >
                  {generalMessage.text}
                </Alert>
              )}

              {/* New Password */}
              <Box>
                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500, color: '#374151' }}>New Password</Typography>
                <TextField 
                  fullWidth 
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  onBlur={validatePassword}
                  sx={getDynamicStyle(passwordError)}
                />
                {passwordError && <Typography sx={errorTextStyle}>{passwordError.replace("❌ ", "")}</Typography>}
              </Box>

              {/* Confirm Password */}
              <Box>
                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500, color: '#374151' }}>Confirm Password</Typography>
                <TextField 
                  fullWidth 
                  type="password"
                  placeholder="Repeat your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={validateConfirm}
                  sx={getDynamicStyle(confirmError)}
                />
                {confirmError && <Typography sx={errorTextStyle}>{confirmError.replace("❌ ", "")}</Typography>}
              </Box>

              <Button
                type="submit" 
                fullWidth 
                variant="contained"
                disabled={loading}
                sx={submitBtnStyles}
              >
                {loading ? "Updating..." : "Update Password"}
              </Button>

              <Typography variant="body2" textAlign="center" sx={{ mt: 1 }}>
                Back to{" "}
                <Link href="/" style={{ color: PURPLE, textDecoration: 'none', fontWeight: 'bold' }}>
                  Sign In
                </Link>
              </Typography>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
}

// --- Styles ---

const inputStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px',
    fontSize: '0.875rem',
    bgcolor: 'white',
    '& input': {
      padding: '10px 14px', 
    },
    '&.Mui-focused fieldset': { 
      borderColor: PURPLE, 
      borderWidth: '2px' 
    },
  },
};

const errorTextStyle = {
  fontSize: '0.75rem',
  color: '#ef4444',
  mt: 0.5,
  ml: 2
};

const submitBtnStyles = {
  bgcolor: PURPLE,
  py: 1.5,
  borderRadius: '50px',
  fontWeight: 'bold',
  textTransform: 'none',
  mt: 1,
  '&:hover': { bgcolor: DARKER_PURPLE },
  '&.Mui-disabled': { bgcolor: '#ccc' }
};