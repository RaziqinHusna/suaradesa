export interface Complaint {
  complaint_id: number;
  complaint_title: string;
  complaint_desc: string;
  complaint_category: string;
  complaint_location: string;
  complaint_media_url?: string;
  vote_count: number;
  created_at: string;
  hasUpvoted: boolean;
}