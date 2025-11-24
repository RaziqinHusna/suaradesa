"use client";

// Removed useRouter as it causes resolution issues and is not strictly needed for this page's core function.
import React, { useState, FormEvent, useRef, DragEvent, ChangeEvent } from 'react';
// FIX: Reverting the path back to the original structure '../../components/studentLayout' 
// based on the successful compilation history of the companion file (app/track/page.tsx).
import StudentLayout from '../../components/studentLayout';
import { TextField, MenuItem } from '@mui/material'; 
import { PiX } from 'react-icons/pi';

const SubmitButton: React.FC = () => {
    // State to track if the mouse is hovering over the button
    const [isButtonHovered, setIsButtonHovered] = useState(false);
    const PURPLE = '#491d74';
    const DARKER_PURPLE = '#371554'; 

    const buttonStyle: React.CSSProperties = {
        // Base styles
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
        
        // MODIFIED: Shadow appears only on hover, mimicking MUI elevation shadow
        boxShadow: isButtonHovered 
            ? '0px 3px 6px rgba(0, 0, 0, 0.2)' // Subtle lift/shadow when hovered
            : 'none', // No shadow by default
        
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

// --- STYLE FOR DROPDOWN MENU ITEMS (Copied from Code 1) ---
const selectMenuItemSx = {
    '&.Mui-selected': {
        backgroundColor: '#e0e0e0 !important', 
        '&:hover': { backgroundColor: '#d5d5d5 !important' }
    },
    '&:hover': { backgroundColor: '#f5f5f5' }
};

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

// --- NEW CUSTOM FILE UPLOAD COMPONENT ---
interface CustomFileUploadProps {
    onFileChange: (files: FileList | null) => void;
}

const CustomFileUpload: React.FC<CustomFileUploadProps> = ({ onFileChange }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    // ADDED: State to track general mouse hover (when not dragging)
    const [isHovered, setIsHovered] = useState(false); // <--- NEW STATE
    const PURPLE = '#491d74';

    const handleFileSelect = (files: FileList | null) => {
        if (files && files.length > 0) {
            onFileChange(files);
            // Show the file name or a count if multiple files are selected
            setFileName(files.length > 1 ? `${files.length} files selected` : files[0].name);
        } else {
            onFileChange(null);
            setFileName(null);
        }
    };

    const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleFileSelect(e.target.files);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files) {
            handleFileSelect(e.dataTransfer.files);
        }
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    // NEW: Handlers for regular mouse hover
    const handleMouseEnter = () => setIsHovered(true); // <--- NEW HANDLER
    const handleMouseLeave = () => setIsHovered(false); // <--- NEW HANDLER

    const handleClick = () => {
        // Trigger the hidden file input click event
        fileInputRef.current?.click();
    };

    const dropZoneStyle: React.CSSProperties = {
        textAlign: 'center',
        padding: '30px 20px',
        // Dashed border is now always PURPLE, but maintains the drag-over visual effect
        border: `2px dashed ${PURPLE}`, 
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'border-color 0.2s, background-color 0.2s',
        // MODIFIED: Background changes if drag is active OR if mouse is hovering
        backgroundColor: (isDragOver || isHovered) ? '#f9f5fb' : 'white', // <--- MODIFIED LOGIC
    };

    const iconStyle: React.CSSProperties = {
        fontSize: '2rem',
        color: PURPLE,
        marginBottom: '10px',
    };

    return (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Photo Upload (Optional)</label>
            
            <div
                style={dropZoneStyle}
                onClick={handleClick}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onMouseEnter={handleMouseEnter}    // <--- ADDED
                onMouseLeave={handleMouseLeave}    // <--- ADDED
            >
                {/* Hidden File Input */}
                <input
                    type="file"
                    multiple
                    accept="image/png, image/jpeg, image/gif"
                    onChange={handleFileInputChange}
                    ref={fileInputRef}
                    style={{ display: 'none' }} 
                />
                
                <div style={iconStyle}>
                    {/* Using simple Unicode character for the cloud/checkmark icon */}
                    {fileName ? '✅' : '☁️'} 
                </div>
                
                {fileName ? (
                    // Display success message and filename
                    <p style={{ color: PURPLE, fontWeight: 'bold', margin: '0' }}>
                        **{fileName}** selected.
                    </p>
                ) : (
                    <>
                        <p style={{ color: '#333', margin: '0', fontWeight: 'bold' }}>
                            Click to upload or drag and drop
                        </p>
                        <p style={{ color: '#888', margin: '5px 0 0 0', fontSize: '0.9em' }}>
                            PNG, JPG, GIF up to 10MB
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};
// --- END: NEW CUSTOM FILE UPLOAD COMPONENT ---

const FormInput: React.FC<FormInputProps> = ({ type = 'text', placeholder, value, onChange, label, required = false, children }) => {
    const PURPLE = '#491d74';
    const GRAY = '#ccc';

    // ADDED: State to track mouse hover
    const [isFocused, setIsFocused] = useState(false);
    const [isHovered, setIsHovered] = useState(false); // <--- NEW STATE

    const handleFocus = () => setIsFocused(true);
    const handleBlur = () => setIsFocused(false);

    // ADDED: Hover handlers
    const handleMouseEnter = () => setIsHovered(true); // <--- NEW HANDLER
    const handleMouseLeave = () => setIsHovered(false); // <--- NEW HANDLER

    // --- BASE STYLING FOR NATIVE INPUTS (text/textarea/file) ---
    const commonStyle: React.CSSProperties = {
        width: '100%',
        padding: '10px 35px 10px 20px',
        borderRadius: '50px', 
        // Logic for border color
        border: `2.5px solid ${isFocused ? PURPLE : (isHovered ? 'black' : GRAY)}`, 
        boxShadow: isFocused ? `0 0 0 2.5px ${PURPLE}1A` : 'none', 
        outline: 'none', 
        transition: 'border-color 0.2s, box-shadow 0.2s', 
        boxSizing: 'border-box', 
        
    };
    
    // --- STYLING FOR MUI TEXTFIELD (select) ---
    const muiInputSx = {
        // This is the default style block for the root element
        '& .MuiOutlinedInput-root': {
            borderRadius: '50px',
            paddingRight: '10px', 
            paddingTop: '4px', 
            paddingBottom: '4px',
            paddingLeft: '10px',
            outline: 'none', 
            transition: 'border-color 0.2s, box-shadow 0.2s',
            boxSizing: 'border-box', 

            // ADDED: Explicitly set the text color of the selected/placeholder value to black
            color: 'ccc', // <-- ADDED
            
            // NEW ADDITION: Control the focus fieldset border width (e.g., set to 3.5px)
            '&.Mui-focused fieldset': { 
                borderWidth: '2.5px !important', // <--- EDIT THIS VALUE (e.g., 3.5px)
                boxShadow: isFocused ? `0 0 0 2.5px ${PURPLE}1A` : 'none',
                borderColor: PURPLE, // Ensure color is purple on focus
            },
        },
        
        // // This controls the default (GRAY) and hover (BLACK) border width
        // '& .MuiOutlinedInput-notchedOutline': {
        //     borderColor: isFocused ? PURPLE : (isHovered ? 'black' : GRAY),
        //     borderWidth: '2.5px', // This is the thickness when NOT focused
        //     boxShadow: isFocused ? `0 0 0 2.5px ${PURPLE}1A` : 'none',
        //     transition: 'border-color 0.2s',
        // },

        // Control the border width
        '& .MuiOutlinedInput-notchedOutline': {
            // ONLY use HOVER (black) or DEFAULT (gray) for border color
            // This prevents the stuck purple color.
            borderColor: isHovered ? 'black' : GRAY, 
            borderWidth: '2.5px', 
            transition: 'border-color 0.2s',
        },
        // Force purple specifically on MUI Focus class (This is what gets stuck)
        '& .MuiOutlinedInput-root.Mui-focused fieldset': {
            borderColor: PURPLE,
            borderWidth: '2.5px', 
            boxShadow: `0 0 0 2.5px ${PURPLE}1A`, // Keep the shadow overlay
        },
        
        // Hide the MUI label completely
        '& .MuiInputLabel-root': {
            display: 'none',
        },
    };

    let element;

    if (type === 'textarea') {
        // ... (Textarea implementation remains the same, using native HTML element)
        element = (
            <textarea
                placeholder={placeholder}
                value={value}
                onChange={onChange as React.ChangeEventHandler<HTMLTextAreaElement>}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onMouseEnter={handleMouseEnter} 
                onMouseLeave={handleMouseLeave} 
                style={{ ...commonStyle, minHeight: '100px', resize: 'vertical', borderRadius: '20px' }} 
                required={required}
            />
        );
    } else if (type === 'select') { 
        // ***** IMPLEMENTATION USING MUI TEXTFIELD FOR STYLABLE DROPDOWN *****
        element = (
            <TextField
                select 
                // Removed: label={label} <--- We want the native label to show above
                placeholder={placeholder} // <-- ADDED (Requires passing a placeholder prop to FormInput call)
                value={value}
                onChange={onChange}
                size="small"
                fullWidth
                onFocus={handleFocus}
                onBlur={handleBlur}
                onMouseEnter={handleMouseEnter} 
                onMouseLeave={handleMouseLeave} 
                sx={{ ...muiInputSx }}
                required={required}
                // ADDED: Prevent MUI from shrinking the label space, making it look like a regular text field
                InputLabelProps={{ shrink: false, style: { opacity: 0 } }} 

                // ADDED: Display empty prop to show placeholder when value is empty
                SelectProps={{
                    displayEmpty: true,
                }} 
            >
                {/* Map the original <option> children to MUI MenuItem with Code 1 styles */}
                {React.Children.map(children, child => {
                    if (React.isValidElement(child) && child.type === 'option') {
                        return (
                            <MenuItem 
                                key={child.props.value} 
                                value={child.props.value} 
                                sx={selectMenuItemSx}
                            >
                                {child.props.children}
                            </MenuItem>
                        );
                    }
                    return child;
                })}
            </TextField>
        );
    } else if (type === 'text') {
        const inputProps = {
            value: value,
            onChange: onChange,
            onFocus: handleFocus,
            onBlur: handleBlur,
            onMouseEnter: handleMouseEnter, 
            onMouseLeave: handleMouseLeave, 
            style: commonStyle,
            required: required
        };
        
        element = (
            <input
                type="text"
                placeholder={placeholder}
                {...inputProps as any}
            />
        );
    } else if (type === 'file') {
        // File input logic remains unchanged (handled by CustomFileUpload)
        element = <div/> 
    }

    return (
        <div style={{ marginBottom: '15px' }}>
            {/* RENDER THE NATIVE LABEL FOR ALL FIELDS */}
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>{label}</label>
            {element}
        </div>
    );
};
// --- END: FormInput Helper Component for Dynamic Focus Styling ---


const CreatePage: React.FC = () => {
    // router usage is removed entirely to prevent Next.js resolution issues.
    
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [hostelLocation, setHostelLocation] = useState('');
    const [category, setCategory] = useState('placeholder');
    const [isPublic, setIsPublic] = useState('placeholder'); 
    const [images, setImages] = useState<FileList | null>(null);
    const [message, setMessage] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        // In a real app, this would send data to the backend.
        console.log({ title, description, hostelLocation, category, isPublic, images });
        setMessage("Complaint submitted successfully! (This is a placeholder message)");

        setTitle('');
        setDescription('');
        setHostelLocation('');
        setCategory('placeholder');
        setIsPublic('placeholder');
        setImages(null);
    };

    return (
        // WRAPPED CONTENT IN STUDENT LAYOUT
        <StudentLayout>
            <div
                style={{
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%', // Use 100% height relative to the layout content area
                    boxSizing: 'border-box',
                    flex: 1,
                }}
            >
                {/* --- TITLE (Matched style from Code 1) --- */}
                {/* Code 1 uses a simple Tailwind class, applied here for consistent styling */}
                <h1 className="text-left text-xl font-bold"
                    style={{ 
                        fontSize: '2rem', 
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

                    {/* Complaint Visibility (Using FormInput with type="select") */}
                    <FormInput
                        type="select"
                        label="Complaint Visibility"
                        // MODIFIED: Use the string state directly
                        value={isPublic}
                        // MODIFIED: Update state directly
                        onChange={e => setIsPublic(e.target.value)}
                        required
                    >
                        {/* ADDED: New placeholder option with a distinct value */}
                        <option value="placeholder">Select category</option>
                        <option value="TRUE">Public</option>
                        <option value="FALSE">Private</option>
                    </FormInput>

                    {/* Image Upload (MODIFIED TO USE CUSTOM COMPONENT) */}
                    <CustomFileUpload onFileChange={setImages} />

                    {/* Submit Button */}
                    <SubmitButton />
                </form>
            </div> 
        </StudentLayout>
    );
};

export default CreatePage;