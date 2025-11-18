"use client";

import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaPlus, FaHistory, FaClipboardList, FaCogs } from 'react-icons/fa';

const CreatePage: React.FC = () => {
  const router = useRouter();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60;

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [hostelLocation, setHostelLocation] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [images, setImages] = useState<FileList | null>(null);
  const [message, setMessage] = useState("");

  const toggleSidebar = () => setSidebarOpen(prev => !prev);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsMobile(true);
        setSidebarOpen(false);
      } else {
        setIsMobile(false);
        setSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      // 1️⃣ Get current session and user
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) {
        setMessage("User not authenticated. Please sign in again.");
        return;
      }

      const userEmail = session.user.email;

      // 2️⃣ Get user_matric from 'user' table
      const { data: userData, error: userError } = await supabase
        .from("user")
        .select("user_matric")
        .eq("user_email", userEmail)
        .single();

      if (userError || !userData) {
        setMessage("Cannot find user information in database.");
        return;
      }

      const studentMatric = userData.user_matric;

      // 3️⃣ Upload images to Supabase Storage (if any)
      let mediaUrls: string[] = [];
      if (images) {
        for (let i = 0; i < images.length; i++) {
          const file = images[i];
          const fileName = `${Date.now()}_${file.name}`;

          const { data: uploadData, error: uploadError } = await supabase
            .storage
            .from("complaints")
            .upload(fileName, file);

          if (uploadError) {
            console.error("Upload error:", uploadError);
            continue;
          }

          const { data: publicUrlData } = supabase
            .storage
            .from("complaints")
            .getPublicUrl(fileName);

          if (publicUrlData?.publicUrl) {
            mediaUrls.push(publicUrlData.publicUrl);
          }
        }
      }

      // 4️⃣ Insert new complaint into 'complaint_form' table
      const { error: insertError } = await supabase
        .from("complaint_form")
        .insert({
          complaint_title: title,
          complaint_desc: description,
          complaint_category: category,
          complaint_location: hostelLocation,
          complaint_is_private: !isPublic, // store TRUE if private
          complaint_media_url: mediaUrls,
          student: studentMatric
        });

      if (insertError) {
        console.error("Insert error:", insertError);
        setMessage("Failed to submit complaint. Please try again.");
        return;
      }

      setMessage("✅ Complaint submitted successfully!");
      // Reset form fields
      setTitle("");
      setDescription("");
      setCategory("");
      setHostelLocation("");
      setIsPublic(false);
      setImages(null);

    } catch (err) {
      console.error("Unexpected error:", err);
      setMessage("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <>
      {/* Header */}
      <header
        style={{
          backgroundColor: '#491d74',
          display: 'flex',
          alignItems: 'center',
          padding: '10px 20px',
        }}
        className="w-full fixed top-0 left-0 z-50"
      >
        {isMobile && (
          <div style={{ cursor: 'pointer', marginRight: '10px' }} onClick={toggleSidebar}>
            <FaBars size={24} color="white" />
          </div>
        )}

        <img
          src="/logobw.png"
          alt="Logo"
          className="h-8 w-auto"
          style={{ cursor: 'pointer' }}
          onClick={() => {
            if (isMobile) toggleSidebar();
          }}
        />

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div
            style={{ cursor: 'pointer', color: 'white', fontSize: '10px' }}
            onClick={() => router.push('/adminDashboard')}
          >
            Admin Page
          </div>
          <FaBell size={20} style={{ cursor: 'pointer', color: 'white' }} onClick={() => router.push('/notification')} />
          <FaUserCircle size={24} style={{ cursor: 'pointer', color: 'white' }} onClick={() => router.push('/profile')} />
        </div>
      </header>

      {/* Container */}
      <div style={{ display: 'flex', minHeight: '100vh', position: 'relative', paddingTop: `${headerHeight}px` }}>
        {/* Sidebar */}
        {(isSidebarOpen || !isMobile) && (
          <div
            style={{
              position: 'fixed',
              top: `${headerHeight}px`,
              left: 0,
              width: '250px',
              height: `calc(100vh - ${headerHeight}px)`,
              backgroundColor: '#fff',
              color: '#000',
              paddingTop: '10px',
              boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
              overflowY: 'auto',
              zIndex: 1000,
            }}
          >
            <div style={{ paddingBottom: '50px' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <li style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => router.push('/dashboard')}>
                  <FaTachometerAlt style={{ marginRight: '10px' }} /> Dashboard
                </li>
                <li style={{ padding: '15px', margin: "7px", cursor: 'pointer', display: 'flex', alignItems: 'center', backgroundColor: '#491d74', color: 'white', borderRadius: '5px' }} onClick={() => router.push('/create')}>
                  <FaPlus style={{ marginRight: '10px' }} /> New Complaint
                </li>
                <li style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => router.push('/track')}>
                  <FaClipboardList style={{ marginRight: '10px' }} /> Track Complaint
                </li>
                <li style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => router.push('/history')}>
                  <FaHistory style={{ marginRight: '10px' }} /> Complaint History
                </li>
              </ul>
            </div>

            <div style={{ position: 'absolute', bottom: '10px', left: 0, width: '250px', padding: '0 15px' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <li style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => router.push('/settings')}>
                  <FaCogs style={{ marginRight: '10px' }} /> Setting
                </li>
                <li style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red' }} onClick={() => router.push('/')}>
                  <FaSignOutAlt style={{ marginRight: '10px' }} /> Logout
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '20px',
            marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
            transition: 'margin-left 0.3s ease',
          }}
        >
          {/* Title and description */}
          <div style={{ maxWidth: '600px', width: '100%', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '5px' }}>New Complaint</h2>
            <p style={{ color: '#555' }}>Report any facilities that are spoilt or not working properly in the hostel</p>
          </div>

          {/* Complaint Form */}
          <form
            onSubmit={handleSubmit}
            style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '8px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
              maxWidth: '600px',
              width: '100%',
            }}
          >
            {/* Feedback Message */}
            {message && (
              <p style={{ color: message.includes("successfully") ? "green" : "red", marginBottom: '15px' }}>
                {message}
              </p>
            )}

            {/* Title */}
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Title</label>
              <input
                type="text"
                placeholder="e.g., Broken fan in room 205"
                value={title}
                onChange={e => setTitle(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                required
              />
            </div>

            {/* Description */}
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Description</label>
              <textarea
                placeholder="Provide detailed information about the issue..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', minHeight: '100px' }}
                required
              />
            </div>

            {/* Hostel Location */}
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Hostel Location</label>
              <input
                type="text"
                placeholder="e.g., L06: Level 2"
                value={hostelLocation}
                onChange={e => setHostelLocation(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                required
              />
            </div>

            {/* Category */}
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                required
              >
                <option value="">Select category</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Furniture">Furniture</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Complaint Visibility */}
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Set as Public Complaint</label>
              <select
                value={isPublic ? "TRUE" : "FALSE"}
                onChange={e => setIsPublic(e.target.value === "TRUE")}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                required
              >
                <option value="TRUE">TRUE</option>
                <option value="FALSE">FALSE</option>
              </select>
            </div>

            {/* Image Upload */}
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Upload Images</label>
              <input
                type="file"
                multiple
                onChange={e => setImages(e.target.files)}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              style={{
                backgroundColor: '#491d74',
                color: 'white',
                padding: '12px',
                width: '100%',
                borderRadius: '6px',
                fontWeight: 'bold',
                cursor: 'pointer',
                border: 'none',
              }}
            >
              Submit Complaint
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreatePage;