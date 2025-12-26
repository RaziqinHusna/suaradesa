"use client";

import { supabase } from '../../lib/supabaseClient';
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554';

export default function Register() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [nameError, setNameError] = useState<string | null>(null);
  const [studentIdError, setStudentIdError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [generalMessage, setGeneralMessage] = useState<string | null>(null);

  const [isButtonHovered, setIsButtonHovered] = useState(false);

  // --- VALIDATORS ---
  const validateName = () => {
    if (!name) { 
      setNameError("❌ Full Name cannot be empty."); 
      return false; 
    }
    const nameRegex = /^[A-Za-z\s/]+$/;
    if (!nameRegex.test(name)) { 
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
    if (!/^[A-Za-z0-9._%+-]+@student\.usm\.my$/.test(email)) { 
      setEmailError("❌ Please enter a valid USM student email (name@student.usm.my)"); 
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

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            full_name: name,
            student_id: studentId,
          },
        },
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

      // Clear fields
      setName(""); setStudentId(""); setEmail(""); setPassword("");

      setTimeout(() => {
        router.push("/");
      }, 3000);

    } catch (err) {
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
    color: 'white', padding: '12px', width: '100%', borderRadius: '50px',
    fontWeight: 'bold', cursor: 'pointer', border: 'none', marginTop: '10px'
  };

  return (
    <>
      <header className="w-full p-4 bg-[#491d74] flex items-center justify-between">
        <img src="/logobw.png" alt="Logo" className="h-8 w-auto" />
        <img src="/usm_logo.png" alt="USM Logo" className="h-9 w-auto" />
      </header>
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#f3eef8]">
        <div className="bg-white rounded-2xl shadow-md w-[500px] max-w-lg">
          <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
            <h1 className="text-lg font-semibold">Register</h1>
          </div>
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            {generalMessage && (
              <p className={`text-center text-sm p-2 rounded ${generalMessage.includes("✅") ? "text-green-700 bg-green-100 border-green-300" : "text-red-700 bg-red-100 border-red-300"}`}>
                {generalMessage}
              </p>
            )}

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Full Name</label>
              <input 
                type="text" 
                placeholder="Enter your full name"
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                onBlur={validateName} 
                className={getInputStyle(nameError)} 
              />
              {nameError && <p className="text-xs text-red-500 mt-1 ml-3">{nameError.replace("❌ ", "")}</p>}
            </div>

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Student ID</label>
              <input 
                type="text" 
                placeholder="Enter your student ID"
                value={studentId} 
                onChange={(e) => setStudentId(e.target.value)} 
                onBlur={validateStudentId} 
                className={getInputStyle(studentIdError)} 
              />
              {studentIdError && <p className="text-xs text-red-500 mt-1 ml-3">{studentIdError.replace("❌ ", "")}</p>}
            </div>

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">USM Email</label>
              <input 
                type="email" 
                placeholder="abc@student.usm.my"
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                onBlur={validateEmail} 
                className={getInputStyle(emailError)} 
              />
              {emailError && <p className="text-xs text-red-500 mt-1 ml-3">{emailError.replace("❌ ", "")}</p>}
            </div>

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Password</label>
              <input 
                type="password" 
                placeholder="Enter your password"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                onBlur={validatePassword} 
                className={getInputStyle(passwordError)} 
              />
              {passwordError && <p className="text-xs text-red-500 mt-1 ml-3">{passwordError.replace("❌ ", "")}</p>}
            </div>

            <button type="submit" style={buttonStyle} onMouseEnter={() => setIsButtonHovered(true)} onMouseLeave={() => setIsButtonHovered(false)}>Register</button>
            <p className="text-center text-sm mt-2 text-gray-600">Already have an account? <Link href="/" className="text-[#491d74] hover:underline">Sign in here</Link></p>
          </form>
        </div>
      </div>
    </>
  );
}