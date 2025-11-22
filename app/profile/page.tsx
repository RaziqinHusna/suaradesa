"use client";

import React from 'react';
import StudentLayout from '@/components/studentLayout'; 
import { 
  FaUserEdit, FaKey, FaQuestionCircle, FaSignOutAlt,
  FaBed, FaBuilding, FaEnvelope, FaUniversity, FaPhone, FaIdCard 
} from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import { Box } from '@mui/material';

const ProfilePage: React.FC = () => {
  const router = useRouter();

  // Mock Data
  const userProfile = {
    name: "John Doe",
    room: "A-101, Block A",
    desasiswa: "Indah Kembara",
    email: "john.doe@example.com",
    school: "School of Computer Sciences",
    phone: "+60 (123) 456-7890",
    matricNumber: "159353"
  };

  return (
    <StudentLayout>
      {/* Main Content Box */}
      <Box
          sx={{
            display: 'flex', 
            flexDirection: 'column', 
            height: '100%', 
            width: '100%',
            maxWidth: '100%',
            mt: 0.75, 
          }}
        >
        
        <h1 className="text-left text-xl font-bold mb-5">Profile Settings</h1>

        {/* Profile Content */}
        <div className="flex flex-col lg:flex-row gap-5 max-w-5xl">
          
          {/* Left Column: Personal Info Card */}
          {/* Added min-h-[580px] to make it longer for laptops */}
          <div className="w-full lg:w-1/2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[580px]">
            
            {/* Header Section */}
            <div className="pt-8 pb-6 flex flex-col items-center border-b border-gray-100">
              <div className="h-24 w-24 bg-gray-200 rounded-full flex items-center justify-center mb-3">
                <span className="text-2xl text-gray-500 font-semibold">JD</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900">{userProfile.name}</h2>
            </div>

            {/* Details Section */}
            <div className="p-8 flex-1 flex flex-col justify-between">
              {/* Increased gap-y-8 to spread content vertically in the taller card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-4">
                
                {/* Room */}
                <div>
                  <p className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <FaBed /> Room
                  </p>
                  <p className="text-black font-medium text-base">{userProfile.room}</p>
                </div>

                {/* Desasiswa */}
                <div>
                  <p className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <FaBuilding /> Desasiswa
                  </p>
                  <p className="text-black font-medium text-base">{userProfile.desasiswa}</p>
                </div>

                {/* Email */}
                <div>
                  <p className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <FaEnvelope /> Email
                  </p>
                  <p className="text-black font-medium text-base break-words">{userProfile.email}</p>
                </div>

                {/* School */}
                <div>
                  <p className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <FaUniversity /> School
                  </p>
                  <p className="text-black font-medium text-base">{userProfile.school}</p>
                </div>

                {/* Phone */}
                <div>
                  <p className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <FaPhone /> Phone
                  </p>
                  <p className="text-black font-medium text-base">{userProfile.phone}</p>
                </div>

                {/* Matric Number */}
                <div>
                  <p className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <FaIdCard /> Matric Number
                  </p>
                  <p className="text-black font-medium text-base">{userProfile.matricNumber}</p>
                </div>

              </div>

              {/* Edit Button - Pushed to bottom via justify-between on parent */}
              <div className="mt-8">
                <button 
                  onClick={() => router.push('/profile/edit')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-[50px] text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                >
                  <FaUserEdit /> Edit Profile
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Account Actions */}
          <div className="w-full lg:w-1/2 flex flex-col gap-5">
            
            {/* Account Settings Card */}
            {/* Added min-h-[580px] and h-full to match left card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 h-full min-h-[580px]">
              <h3 className="text-lg font-bold text-gray-900 mb-1">Account Settings</h3>
              <p className="text-gray-500 text-sm mb-8">Manage your account security and support</p>

              {/* Action Buttons Stack */}
              <div className="flex flex-col gap-5">
                
                {/* Change Password */}
                <button 
                  onClick={() => router.push('/settings/password')}
                  className="w-full flex items-center justify-between p-5 border border-gray-200 rounded-[50px] hover:border-purple-500 hover:bg-purple-50 transition-all group text-left"
                >
                  <div className="flex items-center gap-3">
                    <FaKey className="text-black group-hover:text-purple-600" /> 
                    <span className="font-medium text-gray-700 group-hover:text-purple-700">Change Password</span>
                  </div>
                  <span className="text-gray-400 text-sm">&gt;</span>
                </button>

                {/* Help & Support */}
                <button 
                  onClick={() => router.push('/help')}
                  className="w-full flex items-center justify-between p-5 border border-gray-200 rounded-[50px] hover:border-purple-500 hover:bg-purple-50 transition-all group text-left"
                >
                  <div className="flex items-center gap-3">
                    <FaQuestionCircle className="text-black group-hover:text-purple-600" />
                    <span className="font-medium text-gray-700 group-hover:text-purple-700">Help & Support</span>
                  </div>
                  <span className="text-gray-400 text-sm">&gt;</span>
                </button>
                
                {/* Sign Out */}
                <button 
                  onClick={() => router.push('/')}
                  className="w-full flex items-center gap-3 p-5 bg-red-600 text-white rounded-[50px] hover:bg-red-700 transition-colors font-medium"
                >
                  <FaSignOutAlt />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </Box>
    </StudentLayout>
  );
};

export default ProfilePage;