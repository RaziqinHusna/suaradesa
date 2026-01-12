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
import { supabase } from "../../lib/supabaseClient";

// Theme Constants
const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554';

export default function Register() {
  const router = useRouter();

  // --- States ---
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [nameError, setNameError] = useState<string | null>(null);
  const [studentIdError, setStudentIdError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [generalMessage, setGeneralMessage] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- VALIDATION LOGIC ---
  const validateName = () => {
    if (!name) { 
      setNameError("❌ Full Name cannot be empty."); 
      return false; 
    }
    if (!/^[A-Za-z\s/]+$/.test(name)) { 
      setNameError("❌ Full Name must only contain letters (A-Z, a-z), spaces, or the '/' symbol."); 
      return false; 
    }
    setNameError(null); 
    return true;
  };

  const validateStudentId = () => {
    if (!studentId) { 
      setStudentIdError("❌ Student ID cannot be empty."); 
      return false; 
    }
    if (!/^[0-9]+$/.test(studentId)) { 
      setStudentIdError("❌ Student ID must only contain numbers (0-9). Please remove any letters or symbols."); 
      return false; 
    }
    setStudentIdError(null); 
    return true;
  };

  const validateEmail = () => {
    if (!email) { 
      setEmailError("❌ USM Email cannot be empty."); 
      return false; 
    }
    if (!/^[A-Za-z0-9._%+-]+@(student\.)?usm\.my$/.test(email)) { 
      setEmailError("❌ Please enter a valid USM email (e.g., name@student.usm.my or name@usm.my)"); 
      return false; 
    }
    setEmailError(null); 
    return true;
  };

  const validatePassword = () => {
    if (!password) {
      setPasswordError("❌ Password cannot be empty.");
      return false;
    }
    if (password.length <= 6) { 
      setPasswordError("❌ Password must be longer than 6 characters."); 
      return false; 
    }
    setPasswordError(null); 
    return true;
  };

  const validateAllInputs = () => {
    const v1 = validateName(); 
    const v2 = validateStudentId();
    const v3 = validateEmail(); 
    const v4 = validatePassword();
    return v1 && v2 && v3 && v4;
  };

  // --- SUBMIT HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralMessage(null); 

    if (!validateAllInputs()) {
      setGeneralMessage("❌ Please fix errors below."); 
      return; 
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name, student_id: studentId } },
      });

      if (error) {
        setGeneralMessage("❌ " + error.message);
        return;
      }

      if (data.user && !data.session) {
        setGeneralMessage("✅ Success! Please check your email inbox to confirm your account.");
      } else {
        setGeneralMessage("✅ Registration successful! Redirecting...");
      }

      setName(""); setStudentId(""); setEmail(""); setPassword("");
      setTimeout(() => router.push("/"), 3000);
    } catch (err) {
      setGeneralMessage("❌ An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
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

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        bgcolor: '#f3eef8',
        display: 'flex',       // Added for centering
        flexDirection: 'column' 
      }}
    >
      {/* Header Bar */}
      <Box sx={{ p: 2, bgcolor: PURPLE, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <img src="/logobw.png" alt="Logo" style={{ height: '32px' }} />
        <img src="/usm_logo.png" alt="USM Logo" style={{ height: '36px' }} />
      </Box>

      {/* Centering Wrapper */}
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
        <Container maxWidth="sm">
          <Paper elevation={3} sx={{ borderRadius: '24px', overflow: 'hidden' }}>
            <Box sx={{ bgcolor: PURPLE, color: 'white', py: 2, textAlign: 'center' }}>
              <Typography variant="h6" fontWeight="bold">Register</Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit} noValidate sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {generalMessage && (
                <Alert 
                  severity={generalMessage.includes("✅") ? "success" : "error"} 
                  sx={{ borderRadius: '12px', mb: 1 }}
                >
                  {generalMessage}
                </Alert>
              )}

              {/* Full Name */}
              <Box>
                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500, color: '#374151' }}>Full Name</Typography>
                <TextField 
                  fullWidth placeholder="Enter your full name"
                  value={name} onChange={(e) => setName(e.target.value)}
                  onBlur={validateName}
                  sx={getDynamicStyle(nameError)}
                />
                {nameError && <Typography sx={errorTextStyle}>{nameError.replace("❌ ", "")}</Typography>}
              </Box>

              {/* Student ID */}
              <Box>
                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500, color: '#374151' }}>Student ID</Typography>
                <TextField 
                  fullWidth placeholder="Enter your student ID"
                  value={studentId} onChange={(e) => setStudentId(e.target.value)}
                  onBlur={validateStudentId}
                  sx={getDynamicStyle(studentIdError)}
                />
                {studentIdError && <Typography sx={errorTextStyle}>{studentIdError.replace("❌ ", "")}</Typography>}
              </Box>

              {/* Email */}
              <Box>
                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500, color: '#374151' }}>USM Email</Typography>
                <TextField 
                  fullWidth placeholder="abc@student.usm.my"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  onBlur={validateEmail}
                  sx={getDynamicStyle(emailError)}
                />
                {emailError && <Typography sx={errorTextStyle}>{emailError.replace("❌ ", "")}</Typography>}
              </Box>

              {/* Password */}
              <Box>
                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500, color: '#374151' }}>Password</Typography>
                <TextField 
                  fullWidth type="password" placeholder="Enter your password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  onBlur={validatePassword}
                  sx={getDynamicStyle(passwordError)}
                />
                {passwordError && <Typography sx={errorTextStyle}>{passwordError.replace("❌ ", "")}</Typography>}
              </Box>

              <Button
                type="submit" fullWidth variant="contained"
                disabled={isSubmitting}
                sx={submitBtnStyles}
              >
                {isSubmitting ? "Registering..." : "Register"}
              </Button>

              <Typography variant="body2" textAlign="center" sx={{ mt: 1 }}>
                Already have an account?{" "}
                <Link href="/" style={{ color: PURPLE, textDecoration: 'none', fontWeight: 'bold' }}>
                  Sign in here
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
