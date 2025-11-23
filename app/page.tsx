"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errorField, setErrorField] = useState<string | null>(null);
  const router = useRouter();

  const validateInputs = () => {
    // Email: must end with @student.usm.my
    const emailRegex = /^[A-Za-z0-9._%+-]+@student\.usm\.my$/;
    if (!emailRegex.test(email)) {
      setMessage("Please use a valid USM student email (e.g., name@student.usm.my).");
      setErrorField("email");
      return false;
    }

    // Password: must not be empty
    if (password.trim() === "") {
      setMessage("Password cannot be empty.");
      setErrorField("password");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setErrorField(null);

    if (!validateInputs()) return;

    try {
      // Query Supabase to check if user exist with matching credentials
      const { data, error } = await supabase
        .from("user")
        .select("*")
        .eq("user_email", email)
        .eq("user_password", password)
        .single(); // Expect only one user

      if (error) {
        setMessage("Invalid email or password.");
        console.error("Supabase error: ", error);
        return;
      }

      if (data) {
        setMessage("Sign-in successful!");
        console.log("User found: ", data);
        // router.push("/dashboard");

        // Redirect based on user_role
        if (data.user_role === "Admin") {
          router.push("/adminDashboard");
        } else {
          router.push("/dashboard");
        }
      } else {
        setMessage("Invalid email or password.");
      }
    } catch (error) {
      console.error("Sign-in failed: ", error);
      setMessage("Sign-in failed. Please try again later.");
    }
  };

  const inputBaseStyle = "p-2 border focus:outline-none focus:ring-2 rounded-full";

  return (
    <>
    {/* --- MODIFIED HEADER --- */}
    {/* Added 'justify-between' to push items to the edges */}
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
        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-md w-full max-w-[400px]">
          {/* Purple Header */}
          <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
            <h1 className="text-lg font-semibold">Sign In</h1>
          </div>

          {/* Sign-In Form */}
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">USM Email</label>
              <input
                type="email"
                placeholder="abc@student.usm.my"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                
                className={`${inputBaseStyle} ${ // <-- New base style applied here
                  errorField === "email"
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-[#491d74]"
                }`}
                required
              />
            </div>

            <div className="flex flex-col text-sm">
              <label className="mb-1 font-medium text-gray-700">Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputBaseStyle} ${ // <-- New base style applied here
                  errorField === "password"
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-[#491d74]"
                }`}
                required
              />
            </div>

            <button
              type="submit"
                        style={{
                            backgroundColor: '#491d74',
                            color: 'white',
                            padding: '12px',
                            width: '100%',
                            borderRadius: '50px', // <--- THE SUBMIT BUTTON FIX
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            border: 'none',
                            marginTop: 'auto', 
                            outline: 'none',
                            boxShadow: '1px',
                        }}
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

            {/* Feedback Message */}
            {message && (
              <p
                className={`text-center text-sm mt-3 font-medium ${
                  message.includes("successful") ? "text-green-600" : "text-red-600"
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

// import { useState, useEffect } from "react";
// import Link from "next/link";
// import { supabase } from "@/lib/supabaseClient";
// import { useRouter } from "next/navigation";

// export default function SignIn() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [message, setMessage] = useState("");
//   const [errorField, setErrorField] = useState<string | null>(null);
//   const router = useRouter();

//   // Optional: Check if user is already logged in
//   useEffect(() => {
//     const checkUser = async () => {
//       const { data: { session } } = await supabase.auth.getSession();
//       if (session) {
//         // Redirect to dashboard if already logged in
//         router.push("/dashboard");
//       }
//     };
//     checkUser();
//   }, []);

//   const validateInputs = () => {
//     const emailRegex = /^[A-Za-z0-9._%+-]+@student\.usm\.my$/;
//     if (!emailRegex.test(email)) {
//       setMessage("Please use a valid USM student email (e.g., name@student.usm.my).");
//       setErrorField("email");
//       return false;
//     }
//     if (password.trim() === "") {
//       setMessage("Password cannot be empty.");
//       setErrorField("password");
//       return false;
//     }
//     return true;
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//   e.preventDefault();
//   setMessage("");
//   setErrorField(null);

//   if (!validateInputs()) return;

//   try {
//     // Sign in with Supabase Auth
//     const { data, error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });

//     if (error || !data.user) {
//       setMessage("Invalid email or password.");
//       console.error("Auth error:", error);
//       return;
//     }

//     const userId = data.user.id; // UID from Supabase Auth

//     // Fetch user profile info from your custom "user" table
//     const { data: profile, error: profileError } = await supabase
//       .from("user")
//       .select("user_matric, user_role") // fetch the info you want
//       .eq("UID", userId)
//       .single();

//     if (profileError || !profile) {
//       setMessage("Failed to retrieve user profile.");
//       return;
//     }

//     // Optional: Save profile info in local storage or context if needed

//     setMessage("Sign-in successful!");

//     // Redirect based on role
//     if (profile.user_role === "Admin") {
//       router.push("/adminDashboard");
//     } else {
//       router.push("/dashboard");
//     }
//   } catch (err) {
//     console.error("Sign-in failed:", err);
//     setMessage("Sign-in failed. Please try again later.");
//   }
// };

//   return (
//     <>
//       {/* Header */}
//       <header className="w-full p-4 bg-[#491d74] flex items-center">
//         <img src="/logobw.png" alt="Logo" className="h-8 w-A" />
//       </header>

//       {/* Main Container */}
//       <div className="flex flex-col min-h-screen items-center justify-center bg-[#f3eef8] px-4">
//         {/* Card Container */}
//         <div className="bg-white rounded-2xl shadow-md w-full max-w-[400px]">
//           {/* Purple Header */}
//           <div className="bg-[#491d74] text-white flex items-center justify-center py-4 rounded-t-2xl">
//             <h1 className="text-lg font-semibold">Sign In</h1>
//           </div>

//           {/* Sign-In Form */}
//           <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
//             <div className="flex flex-col text-sm">
//               <label className="mb-1 font-medium text-gray-700">USM Email</label>
//               <input
//                 type="email"
//                 placeholder="abc@student.usm.my"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className={`p-2 border rounded-md focus:outline-none focus:ring-2 ${
//                   errorField === "email"
//                     ? "border-red-500 focus:ring-red-500"
//                     : "border-gray-300 focus:ring-[#491d74]"
//                 }`}
//                 required
//               />
//             </div>

//             <div className="flex flex-col text-sm">
//               <label className="mb-1 font-medium text-gray-700">Password</label>
//               <input
//                 type="password"
//                 placeholder="Enter your password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className={`p-2 border rounded-md focus:outline-none focus:ring-2 ${
//                   errorField === "password"
//                     ? "border-red-500 focus:ring-red-500"
//                     : "border-gray-300 focus:ring-[#491d74]"
//                 }`}
//                 required
//               />
//             </div>

//             <button
//               type="submit"
//               className="bg-[#491d74] text-white font-medium py-2 rounded-md hover:bg-[#3c1660] transition-colors"
//             >
//               Sign In
//             </button>

//             {/* Register Link */}
//             <p className="text-center text-sm mt-2 text-gray-600">
//               Haven't got an account?{" "}
//               <Link href="/register" className="text-[#491d74] hover:underline">
//                 Register Here
//               </Link>
//             </p>

//             {/* Feedback Message */}
//             {message && (
//               <p
//                 className={`text-center text-sm mt-3 font-medium ${
//                   message.includes("successful") ? "text-green-600" : "text-red-600"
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
