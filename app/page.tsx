"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  Paper,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { supabase } from "@/lib/supabaseClient";

// Theme Constants
const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554';

export default function SignIn() {
  const router = useRouter();

  // --- Form States ---
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [generalMessage, setGeneralMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Modal State ---
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

   // --- AUTO-LOGOUT ON BACK NAVIGATION ---
  // This effect runs whenever the user lands on the Sign In page.
  useEffect(() => {
    const clearSessionIfPresent = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        await supabase.auth.signOut();
        // Force a router refresh to clear any cached user state
        router.refresh();
      }
    };
    clearSessionIfPresent();
  }, [router]);


  // --- Validation Helpers ---
  const isEmailValid = (emailStr: string) => /^[A-Za-z0-9._%+-]+@(student\.)?usm\.my$/.test(emailStr);
  
  const validateInputs = () => {
    let isValid = true;
    setEmailError(null);
    setPasswordError(null);

    if (!email) {
      setEmailError("USM Email cannot be empty.");
      isValid = false;
    } else if (!isEmailValid(email)) {
      setEmailError("Please use a valid USM student email.");
      isValid = false;
    }

    if (!password || password.trim() === "") {
      setPasswordError("Password cannot be empty.");
      isValid = false;
    }
    return isValid;
  };

  // --- Event Handlers ---
  const handleOpenResetModal = () => {
    setEmailError(null);
    if (!email || !isEmailValid(email)) {
      setEmailError("Please enter a valid USM email first to reset password.");
      return;
    }
    setShowResetModal(true);
  };

  const handleForgotPassword = async () => {
    setResetLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/resetPassword`,
    });

    if (error) {
      setGeneralMessage(`❌ ${error.message}`);
    } else {
      setGeneralMessage("✅ Reset link sent! Please check your email inbox.");
    }
    setResetLoading(false);
    setShowResetModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralMessage(null);
    if (!validateInputs()) return;

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setGeneralMessage(`❌ ${error.message}`);
        return;
      }
      
      const role = data.user?.user_metadata?.role || "Student";
      setGeneralMessage("✅ Sign-in successful! Redirecting...");
      setTimeout(() => {
        router.push(role === "admin" ? "/adminDashboard" : "/dashboard");
      }, 1500);
    } catch (err) {
      setGeneralMessage("❌ An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f3eef8', display: 'flex', flexDirection: 'column' }}>
      {/* Header Bar */}
      <Box sx={{ p: 2, bgcolor: PURPLE, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <img src="/logobw.png" alt="Logo" style={{ height: '32px' }} />
        <img src="/usm_logo.png" alt="USM Logo" style={{ height: '36px' }} />
      </Box>

      {/* Centered Login Card */}
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
        <Container maxWidth="sm">
          <Paper elevation={3} sx={{ borderRadius: '24px', overflow: 'hidden' }}>
            <Box sx={{ bgcolor: PURPLE, color: 'white', py: 2, textAlign: 'center' }}>
              <Typography variant="h6" fontWeight="bold">Sign In</Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit} noValidate sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {generalMessage && (
                <Alert 
                  severity={generalMessage.includes("✅") ? "success" : "error"} 
                  sx={{ borderRadius: '12px', mb: 1 }}
                >
                  {generalMessage}
                </Alert>
              )}

              {/* Email Field */}
              <Box>
                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500, color: '#374151' }}>USM Email</Typography>
                <TextField 
                  fullWidth placeholder="abc@student.usm.my"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  sx={getDynamicStyle(emailError)}
                />
                {emailError && <Typography sx={errorTextStyle}>{emailError}</Typography>}
              </Box>

              {/* Password Field */}
              <Box>
                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500, color: '#374151' }}>Password</Typography>
                <TextField 
                  fullWidth type="password" placeholder="Enter your password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  sx={getDynamicStyle(passwordError)}
                />
                {passwordError && <Typography sx={errorTextStyle}>{passwordError}</Typography>}
              </Box>

              {/* Forgot Password Link */}
              <Box sx={{ textAlign: 'right' }}>
                <Typography 
                  variant="caption" 
                  onClick={handleOpenResetModal}
                  sx={{ color: PURPLE, cursor: 'pointer', fontWeight: 'bold', '&:hover': { textDecoration: 'underline' } }}
                >
                  Forgot Password?
                </Typography>
              </Box>

              <Button
                type="submit" fullWidth variant="contained"
                disabled={isSubmitting}
                sx={submitBtnStyles}
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
              </Button>

              <Typography variant="body2" textAlign="center" sx={{ mt: 1 }}>
                Haven't got an account?{" "}
                <Link href="/register" style={{ color: PURPLE, textDecoration: 'none', fontWeight: 'bold' }}>
                  Register Here
                </Link>
              </Typography>
            </Box>
          </Paper>
        </Container>
      </Box>

      {/* Password Reset Confirmation Modal */}
      <Dialog 
        open={showResetModal} 
        onClose={() => setShowResetModal(false)}
        PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: PURPLE }}>Reset Password?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            A password reset link will be sent to <b>{email}</b>. Do you wish to proceed?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button 
            onClick={() => setShowResetModal(false)} 
            sx={{ borderRadius: '50px', textTransform: 'none', color: 'gray' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleForgotPassword} 
            variant="contained" 
            disabled={resetLoading}
            sx={{ borderRadius: '50px', textTransform: 'none', bgcolor: PURPLE, '&:hover': { bgcolor: DARKER_PURPLE } }}
          >
            {resetLoading ? "Sending..." : "Yes, Send"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// --- Shared Styles ---

const inputStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px',
    fontSize: '0.875rem',
    bgcolor: 'white',
    '& input': { padding: '10px 14px' },
    '&.Mui-focused fieldset': { borderColor: PURPLE, borderWidth: '2px' },
  },
};

const getDynamicStyle = (hasError: any) => ({
  ...inputStyles,
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: hasError ? '#ef4444' : 'rgba(0, 0, 0, 0.23)',
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: hasError ? '#ef4444' : 'black',
  }
});

const errorTextStyle = {
  fontSize: '0.75rem',
  color: '#ef4444',
  mt: 0.5,
  ml: 2,
  fontWeight: 500
};

const submitBtnStyles = {
  bgcolor: PURPLE,
  py: 1.5,
  borderRadius: '50px',
  fontWeight: 'bold',
  textTransform: 'none',
  '&:hover': { bgcolor: DARKER_PURPLE },
  '&.Mui-disabled': { bgcolor: '#ccc' }
};
