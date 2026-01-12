"use client";

import { useRouter } from 'next/navigation'; // Added for redirection
import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient'; // Added for session check
import StudentLayout from '../../components/studentLayout'; // Ensure path is correct
import DashboardFilters from './components/DashboardFilters';
import ComplaintCard from './components/ComplaintCard';
import { useDashboardData } from './useDashboardData';

const DashboardPage: React.FC = () => {
  const router = useRouter(); // Initialize router
  const { 
    loading, processedComplaints, 
    searchTerm, setSearchTerm, 
    filterCategory, setFilterCategory, 
    sortOrder, setSortOrder, 
    handleToggleUpvote, resetFilters 
  } = useDashboardData();

  const [isMobile, setIsMobile] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false); // State to prevent UI flicker

  // --- SECURITY GUARD: PREVENT ADMIN FROM ACCESSING STUDENT DASHBOARD ---
  useEffect(() => {
    const checkAccess = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.replace("/");
        return;
      }

      const role = session.user.user_metadata?.role;
      if (role === "admin") {
        router.replace("/adminDashboard");
        return;
      }

      // If they are not an admin, authorize them to see the content
      setIsAuthorized(true);
    };

    checkAccess();
  }, [router]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check both the data loading state AND the security authorization state
  if (!isAuthorized || loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <StudentLayout>
      <h1 className="text-2xl font-bold mb-4 text-gray-800">Dashboard</h1>

      <DashboardFilters 
        isMobile={isMobile}
        searchTerm={searchTerm} setSearchTerm={setSearchTerm}
        filterCategory={filterCategory} setFilterCategory={setFilterCategory}
        sortOrder={sortOrder} setSortOrder={setSortOrder}
        onReset={resetFilters}
      />

      <div className="flex flex-col">
        {processedComplaints.length === 0 ? (
          <div className="text-center py-10 text-gray-500">No complaints found.</div>
        ) : (
          processedComplaints.map(complaint => (
            <ComplaintCard 
              key={complaint.complaint_id} 
              complaint={complaint} 
              onToggleUpvote={handleToggleUpvote} 
            />
          ))
        )}
      </div>
    </StudentLayout>
  );
};

export default DashboardPage;
