//REGISTER PAGE - one by one validation

"use client";

import { supabase } from '../../lib/supabaseClient';
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Define the colors for clarity and reuse
const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554'; // Darker shade for hover effect

export default function Register() {

  const router = useRouter();
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // State for field-specific errors
  const [nameError, setNameError] = useState<string | null>(null);
  const [studentIdError, setStudentIdError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [generalMessage, setGeneralMessage] = useState<string | null>(null); // For success or general form errors

  // Track button hover state
  const [isButtonHovered, setIsButtonHovered] = useState(false);

  // --- MODIFIED INDIVIDUAL VALIDATION FUNCTIONS ---
  // Checks for empty first, then checks for specific rules.

  const validateName = () => {
    if (!name) {
      setNameError("❌ Full Name cannot be empty."); // <--- ADDED BLANK CHECK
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
      setStudentIdError("❌ Student ID cannot be empty."); // <--- ADDED BLANK CHECK
      return false;
    }
    const idRegex = /^[0-9]+$/;
    if (!idRegex.test(studentId)) {
      setStudentIdError("❌ Student ID must only contain numbers (0-9). Please remove any letters or symbols.");
      return false;
    }
    setStudentIdError(null);
    return true;
  };

  const validateEmail = () => {
    if (!email) {
      setEmailError("❌ USM Email cannot be empty."); // <--- ADDED BLANK CHECK
      return false;
    }
    const emailRegex = /^[A-Za-z0-9._%+-]+@student\.usm\.my$/;
    if (!emailRegex.test(email)) {
      setEmailError("❌ Please enter a valid USM student email (name@student.usm.my)");
      return false;
    }
    setEmailError(null);
    return true;
  };

  const validatePassword = () => {
    if (!password) {
      setPasswordError("❌ Password cannot be empty."); // <--- ADDED BLANK CHECK
      return false;
    }
    if (password.length <= 6) {
      setPasswordError("❌ Password must be longer than 6 characters.");
      return false;
    }
    setPasswordError(null);
    return true;
  };

  // Main validation check for submission
  // We run all validators to display all relevant error messages simultaneously
  const validateAllInputs = () => {
    const isPasswordValid = validatePassword();
    const isEmailValid = validateEmail();
    const isStudentIdValid = validateStudentId();
    const isNameValid = validateName();

    return isNameValid && isStudentIdValid && isEmailValid && isPasswordValid;
  };

  // --- SIMPLIFIED SUBMIT HANDLER ---

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous general messages
    setGeneralMessage(null); 

    // Run full validation on submit. Individual errors (empty or invalid) are set here.
    if (!validateAllInputs()) {
      // General error for any validation failure (empty or invalid)
      setGeneralMessage("❌ Please correct the field with error message"); 
      return; 
    }

    try {
      //Insert new record into Supabase table
      const { data, error } = await supabase
        .from("user")
        .insert([
          {
            user_name: name,
            user_matric: studentId,
            user_email: email,
            user_password: password,
          },
        ]);

      if (error) {
        // Clear all field-specific errors on a server error
        setNameError(null);
        setStudentIdError(null);
        setEmailError(null);
        setPasswordError(null);
        setGeneralMessage("❌ Registration failed: " + error.message);
        return;
      }

      setGeneralMessage("✅ Registration successful! Redirecting...");

      //Clear input field after success
      setName("");
      setStudentId("");
      setEmail("");
      setPassword("");

      //Wait 1.5 seconds so user sees mesage, then redirect
      setTimeout(() => {
        router.push("/");
      }, 1500);
    } catch (error) {
      setGeneralMessage("❌ Unexpected error occurred. Please try again.")
    }
  };

  // function to get input border color (simplified as the error is shown via message)
  const getInputStyle = (fieldError: string | null) => {
    return `p-2 border rounded-full focus:outline-none focus:ring-2 transition-colors duration-200 ${
      fieldError
        ? "border-red-500 focus:ring-red-500" // Red border for error
        : "border-gray-300 focus:ring-[#491d74] hover:border-black" // Normal border
    }`;
  };

  // Define the button style object for hover/non-hover states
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
      <header className="w-full p-4 bg-[#491d74] flex items-center justify-between">
        {/* Left Logo (Existing logo: /logobw.png) */}
        {/* NOTE: If /logobw.png is not available, you might see a placeholder */}
        <img src="/logobw.png" alt="Logo" className="h-8 w-auto" onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src="https://placehold.co/80x32/491d74/ffffff?text=LOGO" }} />

        {/* Right Logo (USM Logo: /usm_logo.png) */}
        {/* NOTE: If /usm_logo.png is not available, you might see a placeholder */}
        <img
          src="/usm_logo.png"
          alt="USM Logo"
          className="h-9 w-auto"
          onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src="https://placehold.co/90x36/ffffff/491d74?text=USM" }}
        />
      </header>
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#f3eef8]">
        {/* Card Container - WIDTH MODIFIED FROM w-[400px] TO w-[500px] */}
        <div className="bg-white rounded-2xl shadow-md w-[500px] max-w-lg">

          {/* Purple Header */}
          <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
            <h1 className="text-lg font-semibold">Register</h1>
          </div>
          {/* Registration Form */}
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
                {generalMessage}
              </p>
            )}

            {/* Full Name */}
            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={validateName} 
                className={getInputStyle(nameError)}
                required
              />
              {/* Field-specific Error Message */}
              {nameError && (
                <p className="text-xs text-red-500 mt-1 ml-3 font-medium">{nameError.replace("❌ ", "")}</p>
              )}
            </div>

            {/* Student ID */}
            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Student ID</label>
              <input
                type="text"
                placeholder="Enter your student ID"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                onBlur={validateStudentId} 
                className={getInputStyle(studentIdError)}
                required
              />
              {/* Field-specific Error Message */}
              {studentIdError && (
                <p className="text-xs text-red-500 mt-1 ml-3 font-medium">{studentIdError.replace("❌ ", "")}</p>
              )}
            </div>

            {/* USM Email */}
            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">USM Email</label>
              <input
                type="email"
                placeholder="abc@student.usm.my"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={validateEmail} 
                className={getInputStyle(emailError)}
                required
              />
              {/* Field-specific Error Message */}
              {emailError && (
                <p className="text-xs text-red-500 mt-1 ml-3 font-medium">{emailError.replace("❌ ", "")}</p>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={validatePassword} 
                className={getInputStyle(passwordError)}
                required
              />
              {/* Field-specific Error Message */}
              {passwordError && (
                <p className="text-xs text-red-500 mt-1 ml-3 font-medium">{passwordError.replace("❌ ", "")}</p>
              )}
            </div>

            {/* Register Button */}
            <button
              type="submit"
              style={buttonStyle}
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
            >
              Register
            </button>

            {/* Redirect Link */}
            <p className="text-center text-sm mt-2 text-gray-600">
              Already have an account?{" "}
              <Link href="/" className="text-[#491d74] hover:underline">
                Sign in here
              </Link>
            </p>

          </form>
        </div>
      </div>
    </>
  );
}