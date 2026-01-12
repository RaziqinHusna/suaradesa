export const VAR_PURPLE = '#491d74'; 
export const VAR_YELLOW = '#FBDD50'; 
export const VAR_WHITE = 'white';
export const VAR_BLACK = 'black'; 

export const periodOptions = [
  { value: 'all', label: 'All Time' },
  { value: '24hours', label: '24 Hours' },
  { value: 'thisWeek', label: 'This Week' },
  { value: 'thisMonth', label: 'This Month' },
  { value: 'thisYear', label: 'This Year' },
];

export const categoryOptions = [
  { value: 'all', label: 'All Categories' },
  { value: 'Plumbing', label: 'Plumbing' },
  { value: 'Electrical', label: 'Electrical' },
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Locksmith', label: 'Locksmith' },
  { value: 'Network', label: 'Network' },
  { value: 'Appliance', label: 'Appliance' },
  { value: 'General', label: 'General' },
  { value: 'Pest', label: 'Pest' },
];

export const statusOptions = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Case Submitted', label: 'Case Submitted' },
  { value: 'In Review', label: 'In Review' },
  { value: 'Assigned Technician', label: 'Assigned Technician' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Request to Close Case', label: 'Request to Close Case' },
  { value: 'Stuck', label: 'Stuck' },
  { value: 'Closed Case', label: 'Closed Case' },
];

export const dialogStatusOptions = statusOptions.filter(opt => 
  opt.value !== 'all' && opt.value !== 'Closed Case'
);