"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [generalMessage, setGeneralMessage] = useState<string | null>(null);
  const [isButtonHovered, setIsButtonHovered] = useState(false);

  // Modal State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  // Helper for Email Validation
  const isEmailValid = (emailStr: string) => {
    const emailRegex = /^[A-Za-z0-9._%+-]+@student\.usm\.my$/;
    return emailRegex.test(emailStr);
  };

  const validateInputs = () => {
    let isValid = true;
    setEmailError(null);
    setPasswordError(null);

    if (!email) {
      setEmailError("❌ USM Email cannot be empty.");
      isValid = false;
    } else if (!isEmailValid(email)) {
      setEmailError("❌ Please use a valid USM student email.");
      isValid = false;
    }
    
    if (!password || password.trim() === "") {
      setPasswordError("❌ Password cannot be empty.");
      isValid = false;
    }
    return isValid;
  };

  // NEW: Logic to open modal only if email is filled correctly
  const handleOpenResetModal = () => {
    setEmailError(null);
    if (!email) {
      setEmailError("❌ Please enter your USM email first.");
      return;
    }
    if (!isEmailValid(email)) {
      setEmailError("❌ Please enter a valid USM student email to reset.");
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
    } catch (error) {
      setGeneralMessage("❌ An unexpected error occurred.");
    }
  };

  const getInputStyle = (fieldError: string | null) => {
    return `p-2 border rounded-full focus:outline-none focus:ring-2 transition-colors duration-200 ${
      fieldError ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-[#491d74] hover:border-black"
    }`;
  };

  const buttonStyle: React.CSSProperties = {
    backgroundColor: isButtonHovered ? DARKER_PURPLE : PURPLE,
    color: 'white',
    padding: '12px',
    width: '100%',
    borderRadius: '50px',
    fontWeight: 'bold',
    cursor: 'pointer',
    border: 'none',
    marginTop: '10px',
    transition: 'background-color 0.2s, box-shadow 0.2s',
  };

  return (
    <>
      <header className="w-full p-4 bg-[#491d74] flex items-center justify-between">
        <img src="/logobw.png" alt="Logo" className="h-8 w-auto" />
        <img src="/usm_logo.png" alt="USM Logo" className="h-9 w-auto" />
      </header>

      <div className="flex flex-col min-h-screen items-center justify-center bg-[#f3eef8] px-4">
        <div className="bg-white rounded-2xl shadow-md w-[500px] max-w-lg">
          <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
            <h1 className="text-lg font-semibold">Sign In</h1>
          </div>

          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            {generalMessage && (
              <p className={`text-center text-sm font-medium p-2 rounded ${
                generalMessage.includes("✅") ? "text-green-700 bg-green-100 border border-green-300" : "text-red-700 bg-red-100 border border-red-300"
              }`}>
                {generalMessage} 
              </p>
            )}

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">USM Email</label>
              <input
                type="email"
                placeholder="abc@student.usm.my"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={getInputStyle(emailError)}
              />
              {emailError && <p className="text-xs text-red-500 mt-1 ml-3 font-medium">{emailError.replace("❌ ", "")}</p>}
            </div>

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={getInputStyle(passwordError)}
              />
              {passwordError && <p className="text-xs text-red-500 mt-1 ml-3 font-medium">{passwordError.replace("❌ ", "")}</p>}
            </div>

            <div className="text-right">
              <button 
                type="button"
                onClick={handleOpenResetModal}
                className="text-xs text-[#491d74] hover:underline font-medium"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              style={buttonStyle}
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
            >
              Sign In
            </button>

            <p className="text-center text-sm mt-2 text-gray-600">
              Haven't got an account?{" "}
              <Link href="/register" className="text-[#491d74] hover:underline">
                Register Here
              </Link>
            </p>
          </form>
        </div>
      </div>

      {/* Confirmation Modal with Blur */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl scale-100 animate-in fade-in zoom-in duration-200">
            <h2 className="text-lg font-bold text-[#491d74] mb-2">Reset Password?</h2>
            <p className="text-sm text-gray-600 mb-6">
              A password reset link will be sent to <span className="font-semibold">{email}</span>. Do you wish to proceed?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetModal(false)}
                className="flex-1 py-2 border border-gray-300 rounded-full text-sm font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleForgotPassword}
                disabled={resetLoading}
                className="flex-1 py-2 bg-[#491d74] text-white rounded-full text-sm font-semibold hover:bg-[#371554] transition-colors"
              >
                {resetLoading ? "Sending..." : "Yes, Send"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
