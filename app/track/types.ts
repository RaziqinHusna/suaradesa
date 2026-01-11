export interface Complaint {
  complaint_id: number; 
  student: string;
  created_at: string;
  complaint_title: string;
  complaint_desc: string;
  complaint_category: string;
  complaint_status: string;
  complaint_location: string;
  complaint_is_private: boolean;
  complaint_media_url?: string;
  user_uuid?: string; 
}