"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

// Define the colors for clarity and reuse (Matching Register.tsx)
const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554'; // Darker shade for hover effect

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // *** UPDATED STATE FOR INLINE ERRORS ***
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [generalMessage, setGeneralMessage] = useState<string | null>(null); // For success or general server errors
  const [isButtonHovered, setIsButtonHovered] = useState(false); // For button hover effect


  // --- VALIDATION FUNCTIONS ---
  // Updated to set field-specific errors
  const validateInputs = () => {
    let isValid = true;
    setEmailError(null);
    setPasswordError(null);

    const emailRegex = /^[A-Za-z0-9._%+-]+@student\.usm\.my$/;

    // 1. Email check (including blank)
    if (!email) {
      setEmailError("❌ USM Email cannot be empty.");
      isValid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError("❌ Please use a valid USM student email (e.g., name@student.usm.my).");
      isValid = false;
    }

    // 2. Password check (including blank)
    if (!password || password.trim() === "") {
      setPasswordError("❌ Password cannot be empty.");
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous general messages and field errors
    setGeneralMessage(null);
    setEmailError(null);
    setPasswordError(null);

    if (!validateInputs()) {
      setGeneralMessage("❌ Please correct the field with error message");
      return;
    }

    try {
      // Query Supabase to check if user exist with matching credentials
      const { data, error } = await supabase
        .from("user")
        .select("user_role") // Only fetch role needed for redirection
        .eq("user_email", email)
        .eq("user_password", password)
        .single(); 

      if (error || !data) {
        // This covers both Supabase error and data not found (invalid credentials)
        setGeneralMessage("❌ Invalid email or password.");
        console.error("Sign-in failed: ", error);
        return;
      }

      setGeneralMessage("✅ Sign-in successful!");
      
      // Redirect based on user_role
      if (data.user_role === "Admin") {
        router.push("/adminDashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Sign-in failed: ", error);
      setGeneralMessage("❌ Sign-in failed. Please try again later.");
    }
  };

  // function to get input border color (Requirement 2 & 3)
  const getInputStyle = (fieldError: string | null) => {
    return `p-2 border rounded-full focus:outline-none focus:ring-2 transition-colors duration-200 ${
      fieldError
        ? "border-red-500 focus:ring-red-500" // Red border for error
        : "border-gray-300 focus:ring-[#491d74] hover:border-black" // Normal border with hover effect
    }`;
  };

  // Define the button style object (Matching Register.tsx button style)
  const buttonStyle: React.CSSProperties = {
    backgroundColor: isButtonHovered ? DARKER_PURPLE : PURPLE,
    color: 'white',
    padding: '12px',
    width: '100%',
    borderRadius: '50px',
    fontWeight: 'bold',
    cursor: 'pointer',
    border: 'none',
    marginTop: 'auto',
    outline: 'none',
    boxShadow: isButtonHovered 
      ? '0px 4px 8px rgba(0, 0, 0, 0.3)'
      : '0px 2px 4px rgba(0, 0, 0, 0.1)',
    transition: 'background-color 0.2s, box-shadow 0.2s',
  };


  return (
    <>
    {/* --- Header (kept original header style) --- */}
    <header className="w-full p-4 bg-[#491d74] flex items-center justify-between">
      {/* Left Logo (Existing logo: /logobw.png) */}
      <img src="/logobw.png" alt="Logo" className="h-8 w-auto" />
      
      {/* Right Logo (USM Logo: /usm_logo.png) */}
      <img 
          src="/usm_logo.png" 
          alt="USM Logo" 
          className="h-9 w-auto" 
      />
    </header>

      {/* Main Container */}
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#f3eef8] px-4">
        {/* Card Container - WIDTH MODIFIED (Requirement 1) */}
        <div className="bg-white rounded-2xl shadow-md w-[500px] max-w-lg">
          {/* Purple Header */}
          <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
            <h1 className="text-lg font-semibold">Sign In</h1>
          </div>

          {/* Sign-In Form */}
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">

            {/* General Feedback Message (For success/server errors/all fields missing) */}
            {generalMessage && (
              <p
                className={`text-center text-sm font-medium p-2 rounded ${
                  generalMessage.includes("successful") || generalMessage.includes("✅")
                    ? "text-green-700 bg-green-100 border border-green-300"
                    : "text-red-700 bg-red-100 border border-red-300"
                }`}
              >
                {/* FIX: Removed .replace("❌ ", "") so the symbol shows for general errors */}
                {generalMessage} 
              </p>
            )}

            {/* Email Field */}
            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">USM Email</label>
              <input
                type="email"
                placeholder="abc@student.usm.my"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={validateInputs} // Add onBlur for instant feedback
                className={getInputStyle(emailError)}
                required
              />
              {/* Field-specific Error Message (Requirement 3) */}
              {emailError && (
                <p className="text-xs text-red-500 mt-1 ml-3 font-medium">{emailError.replace("❌ ", "")}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={validateInputs} // Add onBlur for instant feedback
                className={getInputStyle(passwordError)}
                required
              />
              {/* Field-specific Error Message (Requirement 3) */}
              {passwordError && (
                <p className="text-xs text-red-500 mt-1 ml-3 font-medium">{passwordError.replace("❌ ", "")}</p>
              )}
            </div>

            {/* Sign In Button (Styled with hover effects) */}
            <button
              type="submit"
              style={buttonStyle}
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
            >
              Sign In
            </button>

            {/* Register Link */}
            <p className="text-center text-sm mt-2 text-gray-600">
              Haven't got an account?{" "}
              <Link href="/register" className="text-[#491d74] hover:underline">
                Register Here
              </Link>
            </p>

            {/* Old message area removed/replaced by generalMessage */}
          </form>
        </div>
      </div>
    </>
  );
}