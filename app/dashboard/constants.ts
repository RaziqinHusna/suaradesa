export const CATEGORIES = [
  { value: 'All', label: 'All' },  
  { value: 'Electrical', label: 'Electrical' },
  { value: 'Plumbing', label: 'Plumbing' },
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Locksmith', label: 'Locksmith' },
  { value: 'Network', label: 'Network' },
  { value: 'Application', label: 'Application' },
  { value: 'General', label: 'General' },
  { value: 'Pest', label: 'Pest' }
];

export const SORT_OPTIONS = [
  { label: 'All', value: 'All' },
  { label: 'Most Upvoted', value: 'most_upvoted' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Newest First', value: 'newest' },
];

export const purpleInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px', 
    '&.Mui-focused fieldset': { borderColor: '#491d74 !important' },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#491d74 !important' }
};