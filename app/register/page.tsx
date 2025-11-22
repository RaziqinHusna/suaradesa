"use client";

import {supabase } from '../../lib/supabaseClient';
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Register() {
  
  const router = useRouter();
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errorField, setErrorField] = useState<string | null>(null); // track which field is invalid
  

  const validateInputs = () => {
    const nameRegex = /^[A-Za-z\s/]+$/;
    if (!nameRegex.test(name)) {
      setMessage("Full Name can only contain letters, spaces, or '/'.");
      setErrorField("name");
      return false;
    }

    const idRegex = /^[0-9]+$/;
    if (!idRegex.test(studentId)) {
      setMessage("Student ID must contain only numbers.");
      setErrorField("studentId");
      return false;
    }

    const emailRegex = /^[A-Za-z0-9._%+-]+@student\.usm\.my$/;
    if (!emailRegex.test(email)) {
      setMessage("Please use a valid USM student email (e.g., name@student.usm.my).");
      setErrorField("email");
      return false;
    }

    if (password.length <= 6) {
      setMessage("Password must be longer than 6 characters.");
      setErrorField("password");
      return false;
    }

    // clear errors if all valid
    setErrorField(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !studentId || !email || !password) {
      setMessage("Please fill in all required fields.");
      setErrorField(null);
      return;
    }

    if (!validateInputs()) return;

    try {
      //Insert new reocrd into Supabase tabel
      const {data, error} = await supabase
      .from("user")
      .insert([
        {
          user_name: name,
          user_matric: studentId,
          user_email: email,
          user_password: password,
        },
      ]);

      if(error){
        setMessage("Registration failed: " + error.message);
        return;
      }

      setMessage("Registration successful!");
      setErrorField(null);

      //Clear input field after success
      setName("");
      setStudentId("");
      setEmail("");
      setPassword("");

      //Wait 1.5 seconds so user sees mesage, then redirect
      setTimeout(() =>{
        router.push("/");
      }, 1500);
    } catch(error){
      setMessage("Unexpected error occurred. Please try again.")
    }

    // try {
    //   setMessage("Registration successful!");
    //   setErrorField(null);
    // } catch (error) {
    //   setMessage("Registration failed. Please try again.");
    // }
  };

  // function to get input border color
  const getInputStyle = (field: string) => {
    return `p-2 border rounded-md focus:outline-none focus:ring-2 ${
      errorField === field
        ? "border-red-500 focus:ring-red-500"
        : "border-gray-300 focus:ring-[#491d74]"
    }`;
  };

  return (
    <>
      {/* Header */}
      <header className="w-full p-4 bg-[#491d74] flex items-center">
        <img src="/logobw.png" alt="Logo" className="h-8 w-auto" />
      </header>

    <div className="flex flex-col min-h-screen items-center justify-center bg-[#f3eef8]">
      {/* Card Container */}
      <div className="bg-white rounded-2xl shadow-md w-[400px]">
       
      {/* Purple Header */}
        <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
          <h1 className="text-lg font-semibold">Register</h1>
          {/* <img src="/logobw.png" alt="Logo" className="h-6 w-auto mr-2" /> */}
          {/* <h1 className="text-lg font-semibold">SUARA DESA</h1> */}
        </div>
        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {/* Full Name */}
          <div className="flex flex-col text-sm">
            <label className="mb-1 font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={getInputStyle("name")}
              required
            />
          </div>

          {/* Student ID */}
          <div className="flex flex-col text-sm">
            <label className="mb-1 font-medium text-gray-700">Student ID</label>
            <input
              type="text"
              placeholder="Enter your student ID"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className={getInputStyle("studentId")}
              required
            />
          </div>

          {/* USM Email */}
          <div className="flex flex-col text-sm">
            <label className="mb-1 font-medium text-gray-700">USM Email</label>
            <input
              type="email"
              placeholder="abc@student.usm.my"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={getInputStyle("email")}
              required
            />
          </div>

          {/* Password */}
          <div className="flex flex-col text-sm">
            <label className="mb-1 font-medium text-gray-700">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={getInputStyle("password")}
              required
            />
          </div>

          {/* Register Button */}
          <button
            type="submit"
            className="bg-[#491d74] text-white font-medium py-2 rounded-md hover:bg-[#3c1660] transition-colors"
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

          {/* Feedback Message */}
          {message && (
            <p
              className={`text-center text-sm mt-3 font-medium ${
                message.includes("successful")
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {message}
            </p>
          )}
        </form>
      </div>
    </div>
    </>
  );
}

// Code with authentication - but fail honestly T^T
// "use client";

// import { supabase } from '../../lib/supabaseClient';
// import { useState } from "react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";

// export default function Register() {
//   const router = useRouter();
//   const [name, setName] = useState("");
//   const [studentId, setStudentId] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [message, setMessage] = useState("");
//   const [errorField, setErrorField] = useState<string | null>(null);

//   const validateInputs = () => {
//     const nameRegex = /^[A-Za-z\s/]+$/;
//     if (!nameRegex.test(name)) {
//       setMessage("Full Name can only contain letters, spaces, or '/'.");
//       setErrorField("name");
//       return false;
//     }

//     const idRegex = /^[0-9]+$/;
//     if (!idRegex.test(studentId)) {
//       setMessage("Student ID must contain only numbers.");
//       setErrorField("studentId");
//       return false;
//     }

//     const emailRegex = /^[A-Za-z0-9._%+-]+@student\.usm\.my$/;
//     if (!emailRegex.test(email)) {
//       setMessage("Please use a valid USM student email (e.g., name@student.usm.my).");
//       setErrorField("email");
//       return false;
//     }

//     if (password.length <= 6) {
//       setMessage("Password must be longer than 6 characters.");
//       setErrorField("password");
//       return false;
//     }

//     setErrorField(null);
//     return true;
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!name || !studentId || !email || !password) {
//       setMessage("Please fill in all required fields.");
//       setErrorField(null);
//       return;
//     }

//     if (!validateInputs()) return;

//     try {
//       // 1. Sign up user with Supabase Auth
//       const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
//         email,
//         password,
//       });

//       if (signUpError || !signUpData.user) {
//         setMessage("Registration failed: " + signUpError.message);
//         return;
//       }

//       const userId = signUpData.user.id;

//       // 2. Insert user profile info into 'profiles' table
//       const { error: profileError } = await supabase
//         .from("user")
//         .insert([
//           {
//             user_name: name,
//             user_matric: studentId,
//             user_email: email,
//             user_password: password,
//             // user_role: "Student", // or assign based on your logic
//           },
//         ]);

//       if (profileError) {
//         setMessage("Failed to save user profile: " + profileError.message);
//         // Optional: delete the user if profile insertion fails
//         // await supabase.auth.admin.deleteUser(userId);
//         return;
//       }

//       setMessage("Registration successful! You can now log in.");
      
//       // Clear inputs
//       setName("");
//       setStudentId("");
//       setEmail("");
//       setPassword("");

//       // Redirect to login page after delay
//       setTimeout(() => {
//         router.push("/");
//       }, 1500);
      
//     } catch (error) {
//       setMessage("Unexpected error occurred. Please try again.");
//     }
//   };

//   const getInputStyle = (field: string) => {
//     return `p-2 border rounded-md focus:outline-none focus:ring-2 ${
//       errorField === field
//         ? "border-red-500 focus:ring-red-500"
//         : "border-gray-300 focus:ring-[#491d74]"
//     }`;
//   };

//   return (
//     <>
//       {/* Header */}
//       <header className="w-full p-4 bg-[#491d74] flex items-center">
//         <img src="/logobw.png" alt="Logo" className="h-8 w-auto" />
//       </header>

//       <div className="flex flex-col min-h-screen items-center justify-center bg-[#f3eef8]">
//         {/* Card Container */}
//         <div className="bg-white rounded-2xl shadow-md w-[400px]">
//           {/* Purple Header */}
//           <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
//             <img src="/logobw.png" alt="Logo" className="h-6 w-auto mr-2" />
//           </div>
//           {/* Registration Form */}
//           <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
//             {/* Full Name */}
//             <div className="flex flex-col text-sm">
//               <label className="mb-1 font-medium text-gray-700">Full Name</label>
//               <input
//                 type="text"
//                 placeholder="Enter your full name"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 className={getInputStyle("name")}
//                 required
//               />
//             </div>
//             {/* Student ID */}
//             <div className="flex flex-col text-sm">
//               <label className="mb-1 font-medium text-gray-700">Student ID</label>
//               <input
//                 type="text"
//                 placeholder="Enter your student ID"
//                 value={studentId}
//                 onChange={(e) => setStudentId(e.target.value)}
//                 className={getInputStyle("studentId")}
//                 required
//               />
//             </div>
//             {/* USM Email */}
//             <div className="flex flex-col text-sm">
//               <label className="mb-1 font-medium text-gray-700">USM Email</label>
//               <input
//                 type="email"
//                 placeholder="abc@student.usm.my"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className={getInputStyle("email")}
//                 required
//               />
//             </div>
//             {/* Password */}
//             <div className="flex flex-col text-sm">
//               <label className="mb-1 font-medium text-gray-700">Password</label>
//               <input
//                 type="password"
//                 placeholder="Enter your password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className={getInputStyle("password")}
//                 required
//               />
//             </div>
//             {/* Register Button */}
//             <button
//               type="submit"
//               className="bg-[#491d74] text-white font-medium py-2 rounded-md hover:bg-[#3c1660] transition-colors"
//             >
//               Register
//             </button>
//             {/* Redirect Link */}
//             <p className="text-center text-sm mt-2 text-gray-600">
//               Already have an account?{" "}
//               <Link href="/" className="text-[#491d74] hover:underline">
//                 Sign in here
//               </Link>
//             </p>
//             {/* Feedback Message */}
//             {message && (
//               <p
//                 className={`text-center text-sm mt-3 font-medium ${
//                   message.includes("successful")
//                     ? "text-green-600"
//                     : "text-red-600"
//                 }`}
//               >
//                 {message}
//               </p>
//             )}
//           </form>
//         </div>
//       </div>
//     </>
//   );
// }