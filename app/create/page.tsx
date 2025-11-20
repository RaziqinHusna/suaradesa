"use client";

import { useRouter } from 'next/navigation';
import React, { useEffect, useState, FormEvent } from 'react'; // Import FormEvent for the handler
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaPlus, FaHistory, FaClipboardList, FaCogs } from 'react-icons/fa';
import { usePathname } from 'next/navigation';

const CreatePage: React.FC = () => {
    const router = useRouter(); 
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    // --- CHANGED: Header height is now 60px ---
    const headerHeight = 60; 
    const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
    const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);
    
    // --- START: ADDED STATE FOR FORM AND MESSAGE ---
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [hostelLocation, setHostelLocation] = useState('');
    const [category, setCategory] = useState('');
    const [isPublic, setIsPublic] = useState(false); // Default to private
    const [images, setImages] = useState<FileList | null>(null);
    const [message, setMessage] = useState('');
    // --- END: ADDED STATE FOR FORM AND MESSAGE ---

    // Toggle sidebar on small screens
    const toggleSidebar = () => {
        setSidebarOpen(prev => !prev);
    };
    const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
    const pathname = usePathname();

    const [gridKey, setGridKey] = useState(0);

    const handleSidebarToggle = () => {
        setSidebarOpen(prev => !prev);
        setGridKey(prev => prev + 1); // force remount
    };

    // --- START: ADDED SUBMISSION HANDLER ---
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        // In a real application, you would handle API submission here
        console.log({ title, description, hostelLocation, category, isPublic, images });
        setMessage("Complaint submitted successfully! (This is a placeholder message)");

        // Optionally, clear the form after submission
        setTitle('');
        setDescription('');
        setHostelLocation('');
        setCategory('');
        setIsPublic(false);
        setImages(null);
    };
    // --- END: ADDED SUBMISSION HANDLER ---

    // Detect window size for responsiveness
    useEffect(() => {
        // Handle resize
        const handleResize = () => {
            const width = window.innerWidth;
            if (width < 768) {
                setIsMobile(true);
            } else {
                setIsMobile(false);
            }
            // Close sidebar when transitioning from mobile to desktop view
            if (width >= 768 && isSidebarOpen) {
                setSidebarOpen(false);
            }
            setIsVerySmallScreen(width < 480); // For example, less than 480px is very small
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [isSidebarOpen]); // Added isSidebarOpen to dependencies

    return (
        <>
            {/* Header */}
            <header
                style={{
                    backgroundColor: '#491d74',
                    display: 'flex',
                    position: 'fixed',
                    top: 0,
                    // Use headerHeight variable
                    height: 55, 
                    width: '100%',
                    alignItems: 'center',
                    padding: '10px 20px',
                    zIndex: 1000,
                }}
                className="w-full"
            >
                {isMobile && (
                    <div style={{ cursor: 'pointer', marginRight: '10px' }} onClick={toggleSidebar}>
                        <FaBars size={20} color="white" style={{color: hoveredIcon === 'sidebar' ? '#ccc' : 'white', }} 
                        onMouseEnter={() => setHoveredIcon('sidebar')}
                        onMouseLeave={() => setHoveredIcon(null)}
                        /> 
                    </div>
                )}
                <img
                    src="/logobw.png"
                    alt="Logo"
                    className="h-8 w-auto"
                    style={{ cursor: 'pointer'}}
                    onClick={() => {
                        // Removed toggleSidebar logic here as it seemed misplaced for a logo click
                    }}
                />

                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div
                        style={{ cursor: 'pointer', color: 'white', fontSize: '10px' }}
                        onClick={() => router.push('/adminDashboard')}
                    >
                        Admin Page
                    </div>
                    <FaBell size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} 
                        onMouseEnter={() => setHoveredIcon('bell')}
                        onMouseLeave={() => setHoveredIcon(null)}
                        onClick={() => router.push('/notification')} />
                    <FaUserCircle size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : 'white' }} 
                        onMouseEnter={() => setHoveredIcon('profile')}
                        onMouseLeave={() => setHoveredIcon(null)}
                        onClick={() => router.push('/profile')} />
                </div>
            </header>


            {/* Container for sidebar and content */}
            {/* Note: minHeight calc(100vh - 60px) is correct for the container */}
            <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)', position: 'relative' }}>
                {/* Sidebar */}
                {(isSidebarOpen || !isMobile) && (
                    <div
                        style={{
                            // Updated height to use headerHeight
                            position: 'fixed', 
                            top: `${headerHeight}px`,
                            left: 0,
                            width: (isMobile && isSidebarOpen) ? '100%' : '250px',
                            height: `calc(100vh - ${headerHeight}px)`,
                            backgroundColor: '#fff',
                            color: '#000',
                            paddingTop: '10px',
                            boxShadow: (isMobile && isSidebarOpen) ? 'none' : '2px 0 5px rgba(0,0,0,0.1)',
                            overflowY: 'auto',
                            zIndex: 1000,
                        }}
                    >
                        {/* Top menu items */}
                        <div style={{ paddingBottom: '150px' }}> {/* Adjusted padding to avoid overlap */}
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                <li
                                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    backgroundColor: pathname === '/dashboard'
                                            ? '#491d74' // active page: purple background
                                            : hoveredMenuItem === 'Dashboard'
                                            ? '#e0e0e0' // hover: gray background
                                            : 'transparent',  
                                        color: pathname === '/dashboard' ? 'white' : 'black',              
                                        fontWeight: pathname === '/dashboard' ? 'bold' : 'normal',
                                    }}
                                    onMouseEnter={() => setHoveredMenuItem('Dashboard')}
                                    onMouseLeave={() => setHoveredMenuItem(null)}
                                    onClick={() => router.push('/dashboard')}
                                >
                                    <FaTachometerAlt size={20} style={{ marginRight: '10px' }} /> Dashboard
                                </li>
                                <li
                                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    backgroundColor: pathname === '/create'
                                            ? '#491d74' // active page: purple background
                                            : hoveredMenuItem === 'Create Complaint'
                                            ? '#e0e0e0' // hover: gray background
                                            : 'transparent',  
                                        color: pathname === '/create' ? 'white' : 'black',              
                                        fontWeight: pathname === '/create' ? 'bold' : 'normal',
                                    }}
                                    onMouseEnter={() => setHoveredMenuItem('Create Complaint')}
                                    onMouseLeave={() => setHoveredMenuItem(null)}
                                    onClick={() => router.push('/create')}
                                >
                                    <FaPlus size={20} style={{ marginRight: '10px' }} /> Create Complaint
                                </li>
                                <li
                                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    backgroundColor: pathname === '/track'
                                            ? '#491d74' // active page: purple background
                                            : hoveredMenuItem === 'Track Complaint'
                                            ? '#e0e0e0' // hover: gray background
                                            : 'transparent',  
                                        color: pathname === '/track' ? 'white' : 'black',              
                                        fontWeight: pathname === '/track' ? 'bold' : 'normal',
                                    }}
                                    onMouseEnter={() => setHoveredMenuItem('Track Complaint')}
                                    onMouseLeave={() => setHoveredMenuItem(null)}
                                    onClick={() => router.push('/track')}
                                >
                                    <FaClipboardList size={20} style={{ marginRight: '10px' }} /> Track Complaint
                                </li>
                                <li
                                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    backgroundColor: pathname === '/history'
                                            ? '#491d74' // active page: purple background
                                            : hoveredMenuItem === 'Complaint History'
                                            ? '#e0e0e0' // hover: gray background
                                            : 'transparent',  
                                        color: pathname === '/history' ? 'white' : 'black',              
                                        fontWeight: pathname === '/history' ? 'bold' : 'normal',
                                    }}
                                    onMouseEnter={() => setHoveredMenuItem('Complaint History')}
                                    onMouseLeave={() => setHoveredMenuItem(null)}
                                    onClick={() => router.push('/history')}
                                >
                                    <FaHistory size={20} style={{ marginRight: '10px' }} /> Complaint History
                                </li>
                            </ul>
                        </div>

                        {/* Bottom menu items */}
                        <div
                            style={{
                                position: 'absolute',
                                bottom: '10px',
                                left: 0,
                                width: '250px',
                                padding: '0 15px',
                            }}
                        >
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                <li
                                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    backgroundColor: pathname === '/settings'
                                            ? '#491d74' // active page: purple background
                                            : hoveredMenuItem === 'Setting'
                                            ? '#e0e0e0' // hover: gray background
                                            : 'transparent',  
                                        color: pathname === '/settings' ? 'white' : 'black',              
                                        fontWeight: pathname === '/settings' ? 'bold' : 'normal',
                                    }}
                                    onMouseEnter={() => setHoveredMenuItem('Setting')}
                                    onMouseLeave={() => setHoveredMenuItem(null)}
                                    onClick={() => router.push('/settings')}
                                >
                                    <FaCogs size={20} style={{ marginRight: '10px' }} /> Setting
                                </li>
                                <li
                                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red',
                                    backgroundColor:
                                            hoveredMenuItem === 'Logout'
                                            ? '#e0e0e0' // hover: gray background
                                            : 'transparent',  
                                    }}
                                    onMouseEnter={() => setHoveredMenuItem('Logout')}
                                    onMouseLeave={() => setHoveredMenuItem(null)}
                                    onClick={() => router.push('/')}
                                >
                                    <FaSignOutAlt size={20} style={{ marginRight: '10px' }} /> Logout
                                </li>
                            </ul>
                        </div>
                    </div>
                )}
                {/* Main Content */}
                <div
                    style={{
                        padding: '20px',
                        marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
                        // Use headerHeight variable
                        marginTop: headerHeight,
                        transition: 'margin-left 0.3s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        height: `calc(100vh - ${headerHeight}px)`,
                        boxSizing: 'border-box',
                        flex: 1 
                    }}
                >
                    {/* --- ADDED NEW TITLE HERE --- */}
                    <h1 style={{ textAlign: 'left', fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '20px' }}>
                        New Complaint
                    </h1>
                    {/* --- END TITLE --- */}
                    
                    {/* Wrap form elements in a form tag and add onSubmit */}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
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
                                placeholder="e.g., L06: Level 2, K01: 148"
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
                                <option value="Locksmith">Locksmith</option>
                                <option value="Network">Network</option>
                                <option value="Application">Application</option>
                                <option value="General">General</option>
                                <option value="Pest">Pest</option>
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
                                marginTop: 'auto', // Push to bottom of scrollable area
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