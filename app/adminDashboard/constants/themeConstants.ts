export const COLORS = {
  PURPLE: 'var(--color-primary-purple)', 
  YELLOW: 'var(--color-secondary-yellow)',
  WHITE: 'var(--color-white)',
  BLACK: 'var(--color-black)',
  KPI: {
    NEW: '#f44336',
    STUCK: '#ff9800',
    CLOSED: '#4caf50',
  }
};

export const CATEGORY_COLORS: { [key: string]: string } = {
  'Plumbing': '#491D74',
  'Electrical': '#FBDD50',
  'Furniture': '#6A2C91',
  'Locksmith': '#FBC02D',
  'Network': '#320B54',
  'Appliance': '#FFF176',
  'General': '#8E44AD',
  'Pest': '#F9A825',
  'Civil': '#A855F7',
  'Landscape': '#84CC16',
  'Other': '#9E9E9E'
};

export const TIME_PERIOD_OPTIONS = [
  { value: '24hours', label: 'Recent 24 hours' },
  { value: 'thisWeek', label: 'This Week' },
  { value: 'thisMonth', label: 'This Month' },
  { value: 'thisYear', label: 'This Year' },
  { value: 'allTime', label: 'All Time' },
];

export interface Complaint {
  complaint_id: number;
  created_at: string;
  complaint_status: string;
  complaint_category: string;
  complaint_title: string;
  complaint_desc: string | null;
  complaint_location: string | null;
  complaint_media_url: string | null;
  complaint_is_private: boolean | null;
  vote_count: number;
}

export interface KPIStats {
  new: number;
  stuck: number;
  closed: number;
  total: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  color: string;
  [key: string]: any;
}