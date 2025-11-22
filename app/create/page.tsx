"use client";

import { useRouter } from 'next/navigation';
import React, { useEffect, useState, FormEvent } from 'react'; 
import { FaBars, FaUserCircle, FaBell, FaTachometerAlt, FaPlus, FaClipboardList } from 'react-icons/fa'; 
import { usePathname } from 'next/navigation';

// --- START: FormInput Helper Component for Dynamic Focus Styling ---
interface FormInputProps {
    type?: 'text' | 'textarea' | 'select' | 'file'; 
    placeholder?: string;
    value?: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    label: string;
    required?: boolean;
    children?: React.ReactNode; 
}

const FormInput: React.FC<FormInputProps> = ({ type = 'text', placeholder, value, onChange, label, required = false, children }) => {
    const PURPLE = '#491d74';
    const GRAY = '#ccc';
    const [isFocused, setIsFocused] = useState(false);

    const handleFocus = () => setIsFocused(true);
    const handleBlur = () => setIsFocused(false);

    const commonStyle: React.CSSProperties = {
        width: '100%',
        padding: '10px',
        borderRadius: '6px',
        border: `2px solid ${isFocused ? PURPLE : GRAY}`, 
        boxShadow: isFocused ? `0 0 0 2px ${PURPLE}1A` : 'none', 
        outline: 'none', 
        transition: 'border-color 0.2s, box-shadow 0.2s', 
        boxSizing: 'border-box', 
    };

    let element;

    if (type === 'textarea') {
        element = (
            <textarea
                placeholder={placeholder}
                value={value}
                onChange={onChange as React.ChangeEventHandler<HTMLTextAreaElement>}
                onFocus={handleFocus}
                onBlur={handleBlur}
                style={{ ...commonStyle, minHeight: '100px', resize: 'vertical' }}
                required={required}
            />
        );
    } else if (type === 'select') {
        element = (
            <select
                value={value}
                onChange={onChange as React.ChangeEventHandler<HTMLSelectElement>}
                onFocus={handleFocus}
                onBlur={handleBlur}
                style={commonStyle}
                required={required}
            >
                {children}
            </select>
        );
    } else if (type === 'text') {
        element = (
            <input
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={onChange as React.ChangeEventHandler<HTMLInputElement>}
                onFocus={handleFocus}
                onBlur={handleBlur}
                style={commonStyle}
                required={required}
            />
        );
    } else if (type === 'file') {
        element = (
            <input
                type="file"
                multiple
                onChange={onChange as React.ChangeEventHandler<HTMLInputElement>}
                style={{ width: '100%', padding: '5px 0' }}
            />
        );
    }


    return (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>{label}</label>
            {element}
        </div>
    );
};
// --- END: FormInput Helper Component for Dynamic Focus Styling ---


const CreatePage: React.FC = () => {
    const router = useRouter(); 
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    // MODIFIED: Header height set to 55px (Closer to Code 1's header height)
    const headerHeight = 65; 
    const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
    const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);
    
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [hostelLocation, setHostelLocation] = useState('');
    const [category, setCategory] = useState('');
    const [isPublic, setIsPublic] = useState(false); 
    const [images, setImages] = useState<FileList | null>(null);
    const [message, setMessage] = useState('');

    const toggleSidebar = () => {
        setSidebarOpen(prev => !prev);
    };
    const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
    const pathname = usePathname();

    const [gridKey, setGridKey] = useState(0);

    const handleSidebarToggle = () => {
        setSidebarOpen(prev => !prev);
        setGridKey(prev => prev + 1); 
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        console.log({ title, description, hostelLocation, category, isPublic, images });
        setMessage("Complaint submitted successfully! (This is a placeholder message)");

        setTitle('');
        setDescription('');
        setHostelLocation('');
        setCategory('');
        setIsPublic(false);
        setImages(null);
    };

    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth;
            if (width < 768) {
                setIsMobile(true);
            } else {
                setIsMobile(false);
            }
            if (width >= 768 && isSidebarOpen) {
                setSidebarOpen(false);
            }
            setIsVerySmallScreen(width < 480); 
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [isSidebarOpen]); 

    return (
        <>
            {/* Header */}
            <header
                style={{
                    backgroundColor: '#491d74',
                    display: 'flex',
                    position: 'fixed',
                    top: 0,
                    // MODIFIED: Use 55px height
                    height: 65, 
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
                    {/* REMOVED: "Admin Page" link */}
                    <FaBell 
                        // MODIFIED: Icon size increased from 20 to 24 (closer to Code 1's larger icons)
                        size={24} 
                        style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} 
                        onMouseEnter={() => setHoveredIcon('bell')}
                        onMouseLeave={() => setHoveredIcon(null)}
                        onClick={() => router.push('/notification')} 
                    />
                    <FaUserCircle 
                        // MODIFIED: Icon size increased from 20 to 24 (closer to Code 1's larger icons)
                        size={24} 
                        style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : 'white' }} 
                        onMouseEnter={() => setHoveredIcon('profile')}
                        onMouseLeave={() => setHoveredIcon(null)}
                        onClick={() => router.push('/profile')} 
                    />
                </div>
            </header>


            {/* Container for sidebar and content */}
            {/* MODIFIED: Adjusted calc to use the new header height */}
            <div style={{ display: 'flex', minHeight: 'calc(100vh - 55px)', position: 'relative' }}>
                {/* Sidebar */}
                {(isSidebarOpen || !isMobile) && (
                    <div
                        style={{
                            position: 'fixed', 
                            top: `${headerHeight}px`, // Uses 55px
                            left: 0,
                            width: (isMobile && isSidebarOpen) ? '100%' : '250px',
                            height: `calc(100vh - ${headerHeight}px)`, // Uses 55px
                            backgroundColor: '#fff',
                            color: '#000',
                            paddingTop: '10px',
                            boxShadow: (isMobile && isSidebarOpen) ? 'none' : '2px 0 5px rgba(0,0,0,0.1)',
                            overflowY: 'auto',
                            zIndex: 1000,
                        }}
                    >
                        {/* Top menu items */}
                        <div style={{ paddingBottom: '10px' }}>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                <li
                                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    backgroundColor: pathname === '/dashboard'
                                            ? '#491d74' 
                                            : hoveredMenuItem === 'Dashboard'
                                            ? '#e0e0e0' 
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
                                            ? '#491d74' 
                                            : hoveredMenuItem === 'Create Complaint'
                                            ? '#e0e0e0' 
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
                                            ? '#491d74' 
                                            : hoveredMenuItem === 'Track Complaint'
                                            ? '#e0e0e0' 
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
                            </ul>
                        </div>
                    </div>
                )}
                {/* Main Content */}
                <div
                    style={{
                        padding: '20px',
                        marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
                        marginTop: headerHeight, // Uses 55px
                        transition: 'margin-left 0.3s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        height: `calc(100vh - ${headerHeight}px)`,
                        boxSizing: 'border-box',
                        flex: 1 
                    }}
                >
                    {/* --- TITLE (Matched size from Code 1) --- */}
                    <h1 
                        style={{ 
                            textAlign: 'left', 
                            fontSize: '2rem', 
                            fontWeight: 'bold', 
                            marginBottom: '20px' 
                        }}
                    >
                        Create New Complaint
                    </h1>
                    
                    {/* Form */}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
                        {/* Feedback Message */}
                        {message && (
                            <p style={{ color: message.includes("successful") ? "green" : "red", marginBottom: '15px' }}>
                                {message}
                            </p>
                        )}

                        {/* Title (Using FormInput) */}
                        <FormInput
                            label="Title"
                            placeholder="e.g., Broken fan in room 205"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                        />

                        {/* Description (Using FormInput with type="textarea") */}
                        <FormInput
                            type="textarea"
                            label="Description"
                            placeholder="Provide detailed information about the issue..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            required
                        />

                        {/* Hostel Location (Using FormInput) */}
                        <FormInput
                            label="Hostel Location"
                            placeholder="e.g., L06: Level 2, K01: 148"
                            value={hostelLocation}
                            onChange={e => setHostelLocation(e.target.value)}
                            required
                        />

                        {/* Category (Using FormInput with type="select") */}
                        <FormInput
                            type="select"
                            label="Category"
                            value={category}
                            onChange={e => setCategory(e.target.value)}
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
                        </FormInput>

                        {/* Complaint Visibility (Using FormInput with type="select") */}
                        <FormInput
                            type="select"
                            label="Set as Public Complaint"
                            value={isPublic ? "TRUE" : "FALSE"}
                            onChange={e => setIsPublic(e.target.value === "TRUE")}
                            required
                        >
                            <option value="TRUE">TRUE</option>
                            <option value="FALSE">FALSE</option>
                        </FormInput>

                        {/* Image Upload (File input not wrapped in FormInput due to complex styling) */}
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Upload Images</label>
                            <input
                                type="file"
                                multiple
                                onChange={e => setImages(e.target.files)}
                                style={{ width: '100%', padding: '5px 0' }} 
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
                                marginTop: 'auto', 
                                outline: 'none',
                                boxShadow: 'none',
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