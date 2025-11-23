"use client";

// Removed useRouter as it causes resolution issues and is not strictly needed for this page's core function.
import React, { useState, FormEvent } from 'react'; 
// FIX: Reverting the path back to the original structure '../../components/studentLayout' 
// based on the successful compilation history of the companion file (app/track/page.tsx).
import StudentLayout from '../../components/studentLayout'; 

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
    // router usage is removed entirely to prevent Next.js resolution issues.
    
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [hostelLocation, setHostelLocation] = useState('');
    const [category, setCategory] = useState('');
    const [isPublic, setIsPublic] = useState(false); 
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
        setCategory('');
        setIsPublic(false);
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
        </StudentLayout>
    );
};

export default CreatePage;