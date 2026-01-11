export interface Complaint {
  complaint_id: number;
  created_at: string;
  user_id: number; 
  user_uuid: string; 
  complaint_title: string;
  complaint_desc: string; 
  complaint_category: string;
  complaint_status: string;
  complaint_location: string;
  complaint_reason_stuck: string | null; 
  complaint_media_url: string | null; 
  complaint_is_private: boolean; 
  complaint_upvote: number; 
  complaint_priority: string | null; 
  technician_id: string | null; 
}

export interface Technician {
  id: number;
  tech_name: string;
}

export interface Student {
  user_name: string;
  user_matric: string;
  user_email: string;
}