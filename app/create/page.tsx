
"use client";

import React, { useState, FormEvent, useRef, DragEvent, ChangeEvent, useEffect } from 'react';
import StudentLayout from '../../components/studentLayout';
import { TextField, MenuItem } from '@mui/material'; 
import { PiX } from 'react-icons/pi';
import { useRouter } from 'next/navigation'; // IMPORT: For redirection
import { supabase } from '../../lib/supabaseClient'; // IMPORT: Your supabase client

// Define colors (Matching previous components)
const PURPLE = '#491d74';
const DARKER_PURPLE = '#371554'; 
const GRAY = '#ccc'; // Standard border color

// --- SubmitButton Component ---
const SubmitButton: React.FC = () => {
    const [isButtonHovered, setIsButtonHovered] = useState(false);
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
            ? '0px 3px 6px rgba(0, 0, 0, 0.2)'
            : 'none',
        transition: 'background-color 0.2s, box-shadow 0.2s',
    };

    return (
        <button
            type="submit"
            style={buttonStyle}
            onMouseEnter={() => setIsButtonHovered(true)} 
            onMouseLeave={() => setIsButtonHovered(false)} 
        >
            Submit Complaint
        </button>
    );
};

// --- STYLE FOR DROPDOWN MENU ITEMS ---
const selectMenuItemSx = {
    '&.Mui-selected': {
        backgroundColor: '#e0e0e0 !important', 
        '&:hover': { backgroundColor: '#d5d5d5 !important' }
    },
    '&:hover': { backgroundColor: '#f5f5f5' }
};

interface FormInputProps {
    type?: 'text' | 'textarea' | 'select' | 'file'; 
    placeholder?: string;
    value?: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    onBlur?: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    label: string;
    required?: boolean;
    children?: React.ReactNode; 
    error?: string | null;
}

// --- CustomFileUpload Component ---
interface CustomFileUploadProps {
    onFileChange: (files: FileList | null) => void;
    resetKey: number;
}

const CustomFileUpload: React.FC<CustomFileUploadProps> = ({ onFileChange, resetKey }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    const [isHovered, setIsHovered] = useState(false); 

    useEffect(() => {
        setFileName(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        onFileChange(null);
    }, [resetKey]);

    const handleFileSelect = (files: FileList | null) => {
        if (files && files.length > 0) {
            onFileChange(files);
            setFileName(files.length > 1 ? `${files.length} files selected` : files[0].name);
        } else {
            onFileChange(null);
            setFileName(null);
        }
    };

    const dropZoneStyle: React.CSSProperties = {
        textAlign: 'center',
        padding: '30px 20px',
        border: `2px dashed ${PURPLE}`, 
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'border-color 0.2s, background-color 0.2s',
        backgroundColor: (isDragOver || isHovered) ? '#f9f5fb' : 'white',
    };

    return (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Photo Upload (Optional)</label>
            <div
                style={dropZoneStyle}
                onClick={() => fileInputRef.current?.click()}
                onDrop={(e) => { e.preventDefault(); setIsDragOver(false); handleFileSelect(e.dataTransfer.files); }}
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
                onMouseEnter={() => setIsHovered(true)} 
                onMouseLeave={() => setIsHovered(false)} 
            >
                <input
                    type="file" multiple accept="image/png, image/jpeg, image/gif"
                    onChange={(e) => handleFileSelect(e.target.files)}
                    ref={fileInputRef} style={{ display: 'none' }} 
                />
                <div style={{ fontSize: '2rem', color: PURPLE, marginBottom: '10px' }}>
                    {fileName ? '✅' : '☁️'} 
                </div>
                {fileName ? (
                    <p style={{ color: PURPLE, fontWeight: 'bold', margin: '0' }}>{fileName} selected.</p>
                ) : (
                    <>
                        <p style={{ color: '#333', margin: '0', fontWeight: 'bold' }}>Click to upload or drag and drop</p>
                        <p style={{ color: '#888', margin: '5px 0 0 0', fontSize: '0.9em' }}>PNG, JPG, GIF up to 10MB</p>
                    </>
                )}
            </div>
        </div>
    );
};

const FormInput: React.FC<FormInputProps> = ({ type = 'text', placeholder, value, onChange, onBlur, label, required = false, children, error = null }) => {
    const RED = '#ef4444'; 
    const [isFocused, setIsFocused] = useState(false);
    const [isHovered, setIsHovered] = useState(false); 

    const commonStyle: React.CSSProperties = {
        width: '100%',
        padding: type === 'textarea' ? '10px 20px' : '10px 35px 10px 20px',
        borderRadius: type === 'textarea' ? '20px' : '50px', 
        border: `2.5px solid ${error ? RED : (isFocused ? PURPLE : (isHovered ? 'black' : GRAY))}`, 
        boxShadow: isFocused ? `0 0 0 2.5px ${error ? `${RED}1A` : `${PURPLE}1A`}` : 'none', 
        outline: 'none', 
        transition: 'border-color 0.2s, box-shadow 0.2s', 
        boxSizing: 'border-box', 
        color: (value === 'placeholder' && type === 'select') ? '#999' : 'inherit',
    };
    
    const muiInputSx = {
        '& .MuiOutlinedInput-root': {
            borderRadius: '50px',
            color: (value === 'placeholder') ? '#999' : 'inherit',
            '&.Mui-focused fieldset': { 
                borderWidth: '2.5px !important',
                borderColor: error ? RED : PURPLE,
            },
        },
        '& .MuiOutlinedInput-notchedOutline': {
            borderColor: error ? RED : (isHovered ? 'black' : GRAY), 
            borderWidth: '2.5px', 
        },
    };

    let element;
    if (type === 'textarea') {
        element = <textarea placeholder={placeholder} value={value} onChange={onChange as any} onFocus={() => setIsFocused(true)} onBlur={(e) => { setIsFocused(false); onBlur?.(e as any); }} style={{ ...commonStyle, minHeight: '100px', resize: 'vertical' }} required={required} />;
    } else if (type === 'select') { 
        element = (
            <TextField select value={value} onChange={onChange} size="small" fullWidth onFocus={() => setIsFocused(true)} onBlur={(e) => { setIsFocused(false); onBlur?.(e as any); }} sx={muiInputSx} required={required} SelectProps={{ displayEmpty: true }}>
                {React.Children.map(children, child => {
                    if (React.isValidElement(child) && child.type === 'option') {
                        return <MenuItem key={child.props.value} value={child.props.value} sx={selectMenuItemSx} style={{ color: child.props.value === 'placeholder' ? '#999' : 'inherit' }}>{child.props.children}</MenuItem>;
                    }
                    return child;
                })}
            </TextField>
        );
    } else {
        element = <input type="text" placeholder={placeholder} value={value} onChange={onChange as any} onFocus={() => setIsFocused(true)} onBlur={(e) => { setIsFocused(false); onBlur?.(e as any); }} style={commonStyle} required={required} />;
    }

    return (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>{label}</label>
            {element}
            {error && <p style={{ color: RED, fontSize: '0.75rem', marginTop: '5px', marginLeft: '15px', fontWeight: '500' }}>{error}</p>}
        </div>
    );
};

interface SuccessModalProps { isOpen: boolean; onClose: () => void; }
const SuccessModal: React.FC<SuccessModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }} onClick={onClose}>
            <div style={{ backgroundColor: 'white', padding: '30px 40px', borderRadius: '15px', textAlign: 'center', maxWidth: '400px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
                <div style={{ fontSize: '4rem', color: '#10B981', marginBottom: '15px' }}>✅</div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: PURPLE, margin: '0 0 10px 0' }}>Complaint Submitted!</h2>
                <p style={{ color: '#666', marginBottom: '20px' }}>Awaiting review.</p>
                <button onClick={onClose} style={{ backgroundColor: PURPLE, color: 'white', padding: '10px 20px', width: '100%', borderRadius: '50px', fontWeight: 'bold', cursor: 'pointer', border: 'none' }}>Close</button>
            </div>
        </div>
    );
};

const CreatePage: React.FC = () => {
    const router = useRouter(); // Initialize Router
    const [authLoading, setAuthLoading] = useState(true); // Track session check

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [hostelLocation, setHostelLocation] = useState('');
    const [category, setCategory] = useState('placeholder');
    const [isPublic, setIsPublic] = useState('placeholder'); 
    const [images, setImages] = useState<FileList | null>(null);
    const [imageResetKey, setImageResetKey] = useState(0);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    
    const [titleError, setTitleError] = useState<string | null>(null);
    const [descriptionError, setDescriptionError] = useState<string | null>(null);
    const [hostelLocationError, setHostelLocationError] = useState<string | null>(null);
    const [categoryError, setCategoryError] = useState<string | null>(null);
    const [isPublicError, setIsPublicError] = useState<string | null>(null);
    const [generalMessage, setGeneralMessage] = useState('');

    // --- LOGIC: SESSION CHECK ---
    useEffect(() => {
            const checkUser = async () => {
                const { data: { session } } = await supabase.auth.getSession();
                if (!session) {
                    router.push("/"); 
                } else {
                    const role = session.user.user_metadata?.role || session.user.app_metadata?.role;
                    if (role === 'admin') {
                        router.push("/adminDashboard"); 
                    } else {
                        setAuthLoading(false);
                    }
                }
            };
            checkUser();
        }, [router]);

    const validateTitle = () => {
        if (!title.trim()) { setTitleError("❌ Title cannot be blank."); return false; }
        setTitleError(null); return true;
    };
    
    const validateDescription = () => {
        if (!description.trim()) { setDescriptionError("❌ Description cannot be blank."); return false; }
        setDescriptionError(null); return true;
    };

    const validateHostelLocation = () => {
        if (!hostelLocation.trim()) { setHostelLocationError("❌ Hostel Location cannot be blank."); return false; }
        setHostelLocationError(null); return true;
    };

    const validateCategory = () => {
        if (category === 'placeholder') { setCategoryError("❌ Please select a category."); return false; }
        setCategoryError(null); return true;
    };

    const validateIsPublic = () => {
        if (isPublic === 'placeholder') { setIsPublicError("❌ Please select visibility."); return false; }
        setIsPublicError(null); return true;
    };

    const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGeneralMessage("");

    // 1. Run your existing validations
    if (!validateTitle() || !validateDescription() || !validateHostelLocation() || !validateCategory() || !validateIsPublic()) {
        setGeneralMessage("❌ Please correct the fields with error messages.");
        return;
    }

    try {
        // 2. Get the current user session (to get the UUID and Matric No)
        const { data: { session }, error: authError } = await supabase.auth.getSession();
        
        if (authError || !session) {
            setGeneralMessage("❌ You must be logged in to submit a complaint.");
            return;
        }

        // 3. Prepare the data for the new table row
        const { error } = await supabase
            .from('complaint_form')
            .insert([
                {
                    complaint_title: title,
                    complaint_desc: description,
                    complaint_location: hostelLocation,
                    complaint_category: category,
                    complaint_is_private: isPublic === 'TRUE', // Convert string to boolean
                    user_uuid: session.user.id,               // This is the UUID from your JSON screenshot
                    //student_id: session.user.user_metadata.student_id, // This is "1234456" from your JSON
                    complaint_status: 'Pending',
                    complaint_upvote: 0
                }
            ]);

        if (error) throw error;

        // 4. Success handling
        setShowSuccessModal(true);
        setTitle(''); 
        setDescription(''); 
        setHostelLocation(''); 
        setCategory('placeholder'); 
        setIsPublic('placeholder'); 
        setImages(null);
        setImageResetKey(prev => prev + 1);

    } catch (err: any) {
        console.error("Database Error:", err);
        setGeneralMessage(`❌ Failed to submit: ${err.message}`);
    }
};

    // --- LOGIC: PREVENT PAGE FLASH ---
    if (authLoading) {
        return (
            <div style={{ display: 'flex', height: '100vh', width: '100vw', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
                <p style={{ color: PURPLE, fontWeight: 'bold' }}>Verifying Session...</p>
            </div>
        );
    }

    return (
        <StudentLayout>
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box', flex: 1 }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '20px', fontWeight: 'bold' }}>Create New Complaint</h1>
                
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
                    {generalMessage && (
                        <p style={{ color: "#dc2626", backgroundColor: "#fee2e2", border: "1px solid #fca5a5", padding: '10px', borderRadius: '8px', marginBottom: '15px' }}>
                            {generalMessage}
                        </p>
                    )}

                    <FormInput label="Title" placeholder="e.g., Broken fan in room 205" value={title} onChange={e => setTitle(e.target.value)} onBlur={validateTitle} required error={titleError} />
                    <FormInput type="textarea" label="Description" placeholder="Provide detailed information..." value={description} onChange={e => setDescription(e.target.value)} onBlur={validateDescription} required error={descriptionError} />
                    <FormInput label="Hostel Location" placeholder="e.g., L06: Level 2" value={hostelLocation} onChange={e => setHostelLocation(e.target.value)} onBlur={validateHostelLocation} required error={hostelLocationError} />

                    <FormInput type="select" label="Complaint Category" value={category} onChange={e => setCategory(e.target.value)} onBlur={validateCategory} required error={categoryError}>
                        <option value="placeholder">Select category</option>
                        <option value="Electrical">Electrical</option>
                        <option value="Plumbing">Plumbing</option>
                        <option value="Furniture">Furniture</option>
                        <option value="Locksmith">Locksmith</option>
                        <option value="Network">Network</option>
                        <option value="Application">Application</option>
                        <option value="General">General</option>
                        <option value="Pest">Pest</option>
                    </FormInput>

                    <FormInput type="select" label="Complaint Visibility" value={isPublic} onChange={e => setIsPublic(e.target.value)} onBlur={validateIsPublic} required error={isPublicError}>
                        <option value="placeholder">Select visibility</option>
                        <option value="FALSE">Public</option>
                        <option value="TRUE">Private</option>
                    </FormInput>

                    <CustomFileUpload onFileChange={setImages} resetKey={imageResetKey} />
                    <SubmitButton />
                </form>
            </div> 

            <SuccessModal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)} />
        </StudentLayout>
    );
};

export default CreatePage;

// "use client";

// import React, { useState, FormEvent, useRef, DragEvent, ChangeEvent, useEffect } from 'react';
// import StudentLayout from '../../components/studentLayout';
// import { TextField, MenuItem } from '@mui/material'; 
// import { PiX } from 'react-icons/pi';

// // Define colors (Matching previous components)
// const PURPLE = '#491d74';
// const DARKER_PURPLE = '#371554'; 
// const GRAY = '#ccc'; // Standard border color

// // --- SubmitButton Component (Unchanged) ---
// const SubmitButton: React.FC = () => {
//     const [isButtonHovered, setIsButtonHovered] = useState(false);
//     const buttonStyle: React.CSSProperties = {
//         backgroundColor: isButtonHovered ? DARKER_PURPLE : PURPLE, 
//         color: 'white',
//         padding: '12px',
//         width: '100%',
//         borderRadius: '50px',
//         fontWeight: 'bold',
//         cursor: 'pointer',
//         border: 'none',
//         marginTop: 'auto', 
//         outline: 'none',
//         boxShadow: isButtonHovered 
//             ? '0px 3px 6px rgba(0, 0, 0, 0.2)'
//             : 'none',
//         transition: 'background-color 0.2s, box-shadow 0.2s',
//     };

//     return (
//         <button
//             type="submit"
//             style={buttonStyle}
//             onMouseEnter={() => setIsButtonHovered(true)} 
//             onMouseLeave={() => setIsButtonHovered(false)} 
//         >
//             Submit Complaint
//         </button>
//     );
// };

// // --- STYLE FOR DROPDOWN MENU ITEMS (Unchanged) ---
// const selectMenuItemSx = {
//     '&.Mui-selected': {
//         backgroundColor: '#e0e0e0 !important', 
//         '&:hover': { backgroundColor: '#d5d5d5 !important' }
//     },
//     '&:hover': { backgroundColor: '#f5f5f5' }
// };

// // --- START: FormInput Helper Component (Modified to accept and display error) ---
// interface FormInputProps {
//     type?: 'text' | 'textarea' | 'select' | 'file'; 
//     placeholder?: string;
//     value?: string;
//     onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
//     onBlur?: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void; // Added onBlur
//     label: string;
//     required?: boolean;
//     children?: React.ReactNode; 
//     error?: string | null; // ADDED: Error prop
// }

// // --- CustomFileUpload Component (Unchanged) ---
// interface CustomFileUploadProps {
//     onFileChange: (files: FileList | null) => void;
//     resetKey: number;
// }

// const CustomFileUpload: React.FC<CustomFileUploadProps> = ({ onFileChange, resetKey }) => {
//     const fileInputRef = useRef<HTMLInputElement>(null);
//     const [isDragOver, setIsDragOver] = useState(false);
//     const [fileName, setFileName] = useState<string | null>(null);
//     const [isHovered, setIsHovered] = useState(false); 
//     const PURPLE = '#491d74';

//     // MODIFICATION 2: Add useEffect to listen for the resetKey change
//     useEffect(() => {
//         // This runs every time the key changes on the parent component
//         setFileName(null);
        
//         // Manually clear the hidden HTML input element value
//         if (fileInputRef.current) {
//             fileInputRef.current.value = '';
//         }
//         // Ensure parent state is also cleared in case file selection was canceled
//         onFileChange(null);
//     }, [resetKey]);

//     const handleFileSelect = (files: FileList | null) => {
//         if (files && files.length > 0) {
//             onFileChange(files);
//             setFileName(files.length > 1 ? `${files.length} files selected` : files[0].name);
//         } else {
//             onFileChange(null);
//             setFileName(null);
//         }
//     };

//     const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//         handleFileSelect(e.target.files);
//     };

//     const handleDrop = (e: DragEvent<HTMLDivElement>) => {
//         e.preventDefault();
//         setIsDragOver(false);
//         if (e.dataTransfer.files) {
//             handleFileSelect(e.dataTransfer.files);
//         }
//     };

//     const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
//         e.preventDefault();
//         setIsDragOver(true);
//     };

//     const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
//         e.preventDefault();
//         setIsDragOver(false);
//     };

//     const handleMouseEnter = () => setIsHovered(true);
//     const handleMouseLeave = () => setIsHovered(false);

//     const handleClick = () => {
//         fileInputRef.current?.click();
//     };

//     const dropZoneStyle: React.CSSProperties = {
//         textAlign: 'center',
//         padding: '30px 20px',
//         border: `2px dashed ${PURPLE}`, 
//         borderRadius: '8px',
//         cursor: 'pointer',
//         transition: 'border-color 0.2s, background-color 0.2s',
//         backgroundColor: (isDragOver || isHovered) ? '#f9f5fb' : 'white',
//     };

//     const iconStyle: React.CSSProperties = {
//         fontSize: '2rem',
//         color: PURPLE,
//         marginBottom: '10px',
//     };

//     return (
//         <div style={{ marginBottom: '15px' }}>
//             <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Photo Upload (Optional)</label>
            
//             <div
//                 style={dropZoneStyle}
//                 onClick={handleClick}
//                 onDrop={handleDrop}
//                 onDragOver={handleDragOver}
//                 onDragLeave={handleDragLeave}
//                 onMouseEnter={handleMouseEnter} 
//                 onMouseLeave={handleMouseLeave} 
//             >
//                 <input
//                     type="file"
//                     multiple
//                     accept="image/png, image/jpeg, image/gif"
//                     onChange={handleFileInputChange}
//                     ref={fileInputRef}
//                     style={{ display: 'none' }} 
//                 />
                
//                 <div style={iconStyle}>
//                     {fileName ? '✅' : '☁️'} 
//                 </div>
                
//                 {fileName ? (
//                     <p style={{ color: PURPLE, fontWeight: 'bold', margin: '0' }}>
//                         **{fileName}** selected.
//                     </p>
//                 ) : (
//                     <>
//                         <p style={{ color: '#333', margin: '0', fontWeight: 'bold' }}>
//                             Click to upload or drag and drop
//                         </p>
//                         <p style={{ color: '#888', margin: '5px 0 0 0', fontSize: '0.9em' }}>
//                             PNG, JPG, GIF up to 10MB
//                         </p>
//                     </>
//                 )}
//             </div>
//         </div>
//     );
// };
// // --- END: CustomFileUpload Component ---


// const FormInput: React.FC<FormInputProps> = ({ type = 'text', placeholder, value, onChange, onBlur, label, required = false, children, error = null }) => {
//     const PURPLE = '#491d74';
//     const RED = '#ef4444'; // Tailwind red-500 equivalent
//     const GRAY = '#ccc';

//     const [isFocused, setIsFocused] = useState(false);
//     const [isHovered, setIsHovered] = useState(false); 

//     const handleFocus = () => setIsFocused(true);
//     const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
//         setIsFocused(false);
//         if (onBlur) {
//             onBlur(e); // Call the passed-in onBlur for validation
//         }
//     };

//     const handleMouseEnter = () => setIsHovered(true);
//     const handleMouseLeave = () => setIsHovered(false);

//     // MODIFIED: Logic for border color and box shadow now checks for 'error'
//     const commonStyle: React.CSSProperties = {
//         width: '100%',
//         padding: type === 'textarea' ? '10px 20px' : '10px 35px 10px 20px',
//         borderRadius: type === 'textarea' ? '20px' : '50px', 
//         border: `2.5px solid ${error ? RED : (isFocused ? PURPLE : (isHovered ? 'black' : GRAY))}`, 
//         boxShadow: isFocused ? `0 0 0 2.5px ${error ? `${RED}1A` : `${PURPLE}1A`}` : 'none', 
//         outline: 'none', 
//         transition: 'border-color 0.2s, box-shadow 0.2s', 
//         boxSizing: 'border-box', 
//         color: (value === 'placeholder' && type === 'select') ? '#999' : 'inherit', // Lighten placeholder text
//     };
    
//     // MODIFIED: MUI Textfield (Select) styling logic to incorporate 'error'
//     const muiInputSx = {
//         '& .MuiOutlinedInput-root': {
//             borderRadius: '50px',
//             paddingRight: '10px', 
//             paddingTop: '4px', 
//             paddingBottom: '4px',
//             paddingLeft: '10px',
//             outline: 'none', 
//             transition: 'border-color 0.2s, box-shadow 0.2s',
//             boxSizing: 'border-box', 
//             color: (value === 'placeholder') ? '#999' : 'inherit',

//             '&.Mui-focused fieldset': { 
//                 borderWidth: '2.5px !important',
//                 boxShadow: `0 0 0 2.5px ${error ? `${RED}1A` : `${PURPLE}1A`}`,
//                 borderColor: error ? RED : PURPLE,
//             },
//         },

//         '& .MuiOutlinedInput-notchedOutline': {
//             borderColor: error ? RED : (isHovered ? 'black' : GRAY), 
//             borderWidth: '2.5px', 
//             transition: 'border-color 0.2s',
//         },
        
//         '& .MuiOutlinedInput-root.Mui-focused fieldset': {
//             borderColor: error ? RED : PURPLE,
//             borderWidth: '2.5px', 
//             boxShadow: `0 0 0 2.5px ${error ? `${RED}1A` : `${PURPLE}1A`}`,
//         },
        
//         '& .MuiInputLabel-root': {
//             display: 'none',
//         },
//     };

//     let element;

//     if (type === 'textarea') {
//         element = (
//             <textarea
//                 placeholder={placeholder}
//                 value={value}
//                 onChange={onChange as React.ChangeEventHandler<HTMLTextAreaElement>}
//                 onFocus={handleFocus}
//                 onBlur={handleBlur as React.FocusEventHandler<HTMLTextAreaElement>}
//                 onMouseEnter={handleMouseEnter} 
//                 onMouseLeave={handleMouseLeave} 
//                 style={{ ...commonStyle, minHeight: '100px', resize: 'vertical', borderRadius: '20px' }} 
//                 required={required}
//             />
//         );
//     } else if (type === 'select') { 
//         element = (
//             <TextField
//                 select 
//                 placeholder={placeholder}
//                 value={value}
//                 onChange={onChange}
//                 size="small"
//                 fullWidth
//                 onFocus={handleFocus}
//                 onBlur={handleBlur as React.FocusEventHandler<HTMLSelectElement>}
//                 onMouseEnter={handleMouseEnter} 
//                 onMouseLeave={handleMouseLeave} 
//                 sx={{ ...muiInputSx }}
//                 required={required}
//                 InputLabelProps={{ shrink: false, style: { opacity: 0 } }} 

//                 // ADDED: Display empty prop to show placeholder when value is empty
//                 SelectProps={{
//                     displayEmpty: true,
//                 }} 
//             >
//                 {React.Children.map(children, child => {
//                     if (React.isValidElement(child) && child.type === 'option') {
//                         return (
//                             <MenuItem 
//                                 key={child.props.value} 
//                                 value={child.props.value} 
//                                 sx={selectMenuItemSx}
//                                 style={{ color: child.props.value === 'placeholder' ? '#999' : 'inherit' }}
//                             >
//                                 {child.props.children}
//                             </MenuItem>
//                         );
//                     }
//                     return child;
//                 })}
//             </TextField>
//         );
//     } else if (type === 'text') {
//         const inputProps = {
//             value: value,
//             onChange: onChange,
//             onFocus: handleFocus,
//             onBlur: handleBlur as React.FocusEventHandler<HTMLInputElement>,
//             onMouseEnter: handleMouseEnter, 
//             onMouseLeave: handleMouseLeave, 
//             style: commonStyle,
//             required: required
//         };
        
//         element = (
//             <input
//                 type="text"
//                 placeholder={placeholder}
//                 {...inputProps as any}
//             />
//         );
//     } else if (type === 'file') {
//         element = <div/> 
//     }

//     return (
//         <div style={{ marginBottom: '15px' }}>
//             <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>{label}</label>
//             {element}
//             {/* ADDED: Field-specific Error Message */}
//             {error && (
//                 <p style={{ color: RED, fontSize: '0.75rem', marginTop: '5px', marginLeft: '15px', fontWeight: '500' }}>
//                     {error}
//                 </p>
//             )}
//         </div>
//     );
// };
// // --- END: FormInput Helper Component (Modified) ---

// // ADD THIS NEW COMPONENT ABOVE THE CreatePage COMPONENT

// interface SuccessModalProps {
//     isOpen: boolean;
//     onClose: () => void;
// }

// const SuccessModal: React.FC<SuccessModalProps> = ({ isOpen, onClose }) => {
//     if (!isOpen) return null;

//     const PURPLE = '#491d74';
//     const DARKER_PURPLE = '#371554';

//     const modalStyle: React.CSSProperties = {
//         position: 'fixed',
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         backgroundColor: 'rgba(0, 0, 0, 0.5)',
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//         zIndex: 1000,
//     };

//     const contentStyle: React.CSSProperties = {
//         backgroundColor: 'white',
//         padding: '30px 40px',
//         borderRadius: '15px',
//         textAlign: 'center',
//         boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
//         maxWidth: '400px',
//         width: '90%',
//         display: 'flex',
//         flexDirection: 'column',
//         alignItems: 'center',
//     };

//     const buttonStyle: React.CSSProperties = {
//         backgroundColor: PURPLE,
//         color: 'white',
//         padding: '10px 20px',
//         width: '100%',
//         borderRadius: '50px',
//         fontWeight: 'bold',
//         cursor: 'pointer',
//         border: 'none',
//         marginTop: '20px',
//         transition: 'background-color 0.2s',
//     };

//     return (
//         <div style={modalStyle} onClick={onClose}>
//             <div style={contentStyle} onClick={(e) => e.stopPropagation()}>
//                 <div style={{ fontSize: '4rem', color: '#10B981', marginBottom: '15px' }}>
//                     ✅ 
//                 </div>
//                 <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: PURPLE, margin: '0 0 10px 0' }}>
//                     Complaint Successfully Submitted!
//                 </h2>
//                 <p style={{ color: '#666', marginBottom: '20px' }}>
//                     Your complaint has been recorded and is now awaiting review.
//                 </p>
//                 <button
//                     onClick={onClose}
//                     style={buttonStyle}
//                     onMouseEnter={(e) => e.currentTarget.style.backgroundColor = DARKER_PURPLE}
//                     onMouseLeave={(e) => e.currentTarget.style.backgroundColor = PURPLE}
//                 >
//                     Close
//                 </button>
//             </div>
//         </div>
//     );
// };

// const CreatePage: React.FC = () => {
    
//     // --- STATE FOR INPUT VALUES (Unchanged) ---
//     const [title, setTitle] = useState('');
//     const [description, setDescription] = useState('');
//     const [hostelLocation, setHostelLocation] = useState('');
//     const [category, setCategory] = useState('placeholder');
//     const [isPublic, setIsPublic] = useState('placeholder'); 
//     const [images, setImages] = useState<FileList | null>(null);

//     // MODIFICATION 3: Add new state to act as a reset trigger key
//     const [imageResetKey, setImageResetKey] = useState(0);

//     // NEW MODIFICATION 6: State for controlling the success modal
//     const [showSuccessModal, setShowSuccessModal] = useState(false);
    
//     // --- STATE FOR ERROR MESSAGES (NEW) ---
//     const [titleError, setTitleError] = useState<string | null>(null);
//     const [descriptionError, setDescriptionError] = useState<string | null>(null);
//     const [hostelLocationError, setHostelLocationError] = useState<string | null>(null);
//     const [categoryError, setCategoryError] = useState<string | null>(null);
//     const [isPublicError, setIsPublicError] = useState<string | null>(null);
//     const [generalMessage, setGeneralMessage] = useState('');

//     // NEW FUNCTION 7: Handler to close the modal
//     const handleCloseModal = () => {
//         setShowSuccessModal(false);
//     };

//     // --- INDIVIDUAL VALIDATION FUNCTIONS (Sequential/Register Style) ---

//     const validateTitle = () => {
//         if (!title.trim()) {
//             setTitleError("❌ Title cannot be blank.");
//             return false;
//         }
//         setTitleError(null);
//         return true;
//     };
    
//     const validateDescription = () => {
//         if (!description.trim()) {
//             setDescriptionError("❌ Description cannot be blank.");
//             return false;
//         }
//         setDescriptionError(null);
//         return true;
//     };

//     const validateHostelLocation = () => {
//         if (!hostelLocation.trim()) {
//             setHostelLocationError("❌ Hostel Location cannot be blank.");
//             return false;
//         }
//         setHostelLocationError(null);
//         return true;
//     };

//     const validateCategory = () => {
//         if (category === 'placeholder') {
//             setCategoryError("❌ Please select a category.");
//             return false;
//         }
//         setCategoryError(null);
//         return true;
//     };

//     const validateIsPublic = () => {
//         if (isPublic === 'placeholder') {
//             setIsPublicError("❌ Please select a visibility setting.");
//             return false;
//         }
//         setIsPublicError(null);
//         return true;
//     };


//     // --- UNIFIED SUBMISSION CHECK ---
//     const validateAllInputsOnSubmit = () => {
//         // Run all validators sequentially to ensure all errors are checked/set
//         // NOTE: We rely on the internal functions to set their own error states.
//         const isTitleValid = validateTitle();
//         const isDescriptionValid = validateDescription();
//         const isHostelLocationValid = validateHostelLocation();
//         const isCategoryValid = validateCategory();
//         const isPublicValid = validateIsPublic();
        
//         // Return combined result
//         return isTitleValid && isDescriptionValid && isHostelLocationValid && isCategoryValid && isPublicValid;
//     };
    
//     // --- FORM SUBMISSION HANDLER (MODIFIED) ---
//     const handleSubmit = (e: FormEvent) => {
//         e.preventDefault();
        
//         setGeneralMessage(''); // Clear previous general message

//         if (!validateAllInputsOnSubmit()) {
//             setGeneralMessage("❌ Please correct the fields with error messages.");
//             return;
//         }

//         // If validation passes:
//         // In a real app, this would send data to the backend.
//         console.log("Validation passed. Submitting data:", { title, description, hostelLocation, category, isPublic, images });
//         // setGeneralMessage("✅ Complaint submitted successfully! (This is a placeholder message)");

//         // Clear form (or redirect)
//         setTitle('');
//         setDescription('');
//         setHostelLocation('');
//         setCategory('placeholder');
//         setIsPublic('placeholder');
//         setImages(null);

//         // MODIFICATION 4: Increment the key to trigger the useEffect in CustomFileUpload
//         setImageResetKey(prev => prev + 1);

//         // NEW MODIFICATION 8: Show the success modal instead of the general message
//         setShowSuccessModal(true);
//     };

//     // --- Helper function to call validation for individual fields on blur ---
//     const handleBlurValidation = () => {
//         validateInputs(); // Call the full validation on blur of any field
//     };


//     return (
//         <StudentLayout>
//             <div
//                 style={{
//                     padding: '20px',
//                     display: 'flex',
//                     flexDirection: 'column',
//                     height: '100%', 
//                     boxSizing: 'border-box',
//                     flex: 1,
//                 }}
//             >
//                 <h1 className="text-left text-xl font-bold"
//                     style={{ 
//                         fontSize: '2rem', 
//                         marginBottom: '20px' 
//                     }}
//                 >
//                     Create New Complaint
//                 </h1>
                
//                 {/* Form */}
//                 <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
//                     {/* General Feedback Message (MODIFIED) */}
//                     {generalMessage && (
//                         <p
//                             style={{ 
//                                 color: generalMessage.includes("successful") || generalMessage.includes("✅") ? "green" : "#dc2626", 
//                                 backgroundColor: generalMessage.includes("successful") || generalMessage.includes("✅") ? "#ecfdf5" : "#fee2e2",
//                                 border: `1px solid ${generalMessage.includes("successful") || generalMessage.includes("✅") ? "#a7f3d0" : "#fca5a5"}`,
//                                 padding: '10px',
//                                 borderRadius: '8px',
//                                 marginBottom: '15px',
//                                 fontWeight: '500',
//                             }}
//                         >
//                             {generalMessage}
//                         </p>
//                     )}

//                     {/* Title */}
//                     <FormInput
//                         label="Title"
//                         placeholder="e.g., Broken fan in room 205"
//                         value={title}
//                         onChange={e => setTitle(e.target.value)}
//                         onBlur={validateTitle} // ADDED validation on blur
//                         required
//                         error={titleError} // ADDED error prop
//                     />

//                     {/* Description */}
//                     <FormInput
//                         type="textarea"
//                         label="Description"
//                         placeholder="Provide detailed information about the issue..."
//                         value={description}
//                         onChange={e => setDescription(e.target.value)}
//                         onBlur={validateDescription} // ADDED validation on blur
//                         required
//                         error={descriptionError} // ADDED error prop
//                     />

//                     {/* Hostel Location */}
//                     <FormInput
//                         label="Hostel Location"
//                         placeholder="e.g., L06: Level 2, K01: 148"
//                         value={hostelLocation}
//                         onChange={e => setHostelLocation(e.target.value)}
//                         onBlur={validateHostelLocation} // ADDED validation on blur
//                         required
//                         error={hostelLocationError} // ADDED error prop
//                     />

//                     {/* Category */}
//                     <FormInput
//                         type="select"
//                         label="Complaint Category"
//                         value={category}
//                         onChange={e => setCategory(e.target.value)}
//                         onBlur={validateCategory} // ADDED validation on blur
//                         required
//                         error={categoryError} // ADDED error prop
//                     >
//                         <option value="placeholder">Select category</option>
//                         <option value="Electrical">Electrical</option>
//                         <option value="Plumbing">Plumbing</option>
//                         <option value="Furniture">Furniture</option>
//                         <option value="Locksmith">Locksmith</option>
//                         <option value="Network">Network</option>
//                         <option value="Application">Application</option>
//                         <option value="General">General</option>
//                         <option value="Pest">Pest</option>
//                     </FormInput>

//                     {/* Complaint Visibility */}
//                     <FormInput
//                         type="select"
//                         label="Complaint Visibility"
//                         value={isPublic}
//                         onChange={e => setIsPublic(e.target.value)}
//                         onBlur={validateIsPublic} // ADDED validation on blur
//                         required
//                         error={isPublicError} // ADDED error prop
//                     >
//                         <option value="placeholder">Select visibility</option>
//                         <option value="TRUE">Public</option>
//                         <option value="FALSE">Private</option>
//                     </FormInput>

//                     {/* Image Upload */}
//                     <CustomFileUpload 
//                         onFileChange={setImages} 
//                         resetKey={imageResetKey}   
//                     />

//                     {/* Submit Button */}
//                     <SubmitButton />
//                 </form>
//             </div> 

//             {/* NEW MODAL RENDER 9: Add the SuccessModal outside the form/layout */}
//             <SuccessModal 
//                 isOpen={showSuccessModal} 
//                 onClose={handleCloseModal} 
//             />

//         </StudentLayout>
//     );
// };

// export default CreatePage;