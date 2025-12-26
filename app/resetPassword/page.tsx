"use client";

import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from "next/link";

const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554';

export default function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null);
  const [isButtonHovered, setIsButtonHovered] = useState(false);
  
  const router = useRouter();

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setMessage({ text: "❌ Passwords do not match.", type: 'error' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ text: "❌ Password must be at least 6 characters.", type: 'error' });
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setMessage({ text: `❌ ${error.message}`, type: 'error' });
    } else {
      setMessage({ text: "✅ Password updated! Redirecting to login...", type: 'success' });
      setTimeout(() => {
        router.push('/');
      }, 2000);
    }
    setLoading(false);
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
    opacity: loading ? 0.7 : 1
  };

  const inputStyle = `p-2 border rounded-full border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#491d74] hover:border-black transition-colors duration-200`;

  return (
    <>
      <header className="w-full p-4 bg-[#491d74] flex items-center justify-between">
        <img src="/logobw.png" alt="Logo" className="h-8 w-auto" />
        <img src="/usm_logo.png" alt="USM Logo" className="h-9 w-auto" />
      </header>

      <div className="flex flex-col min-h-screen items-center justify-center bg-[#f3eef8] px-4">
        <div className="bg-white rounded-2xl shadow-md w-[500px] max-w-lg">
          <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
            <h1 className="text-[16px] font-semibold">Set New Password</h1>
          </div>

          <form onSubmit={handleUpdatePassword} className="p-6 flex flex-col gap-4">
            {message && (
              <p className={`text-center text-sm font-medium p-2 rounded ${
                message.type === 'success' 
                  ? "text-green-700 bg-green-100 border border-green-300" 
                  : "text-red-700 bg-red-100 border border-red-300"
              }`}>
                {message.text}
              </p>
            )}

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">New Password</label>
              <input
                type="password"
                placeholder="Minimum 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputStyle}
                required
              />
            </div>

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Confirm Password</label>
              <input
                type="password"
                placeholder="Repeat your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputStyle}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={buttonStyle}
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
            >
              {loading ? "Updating..." : "Update Password"}
            </button>

            <p className="text-center text-sm mt-2 text-gray-600">
              Back to{" "}
              <Link href="/" className="text-[#491d74] hover:underline">
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}