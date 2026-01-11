export interface Technicians {
  id: number;
  tech_image_url: string;
  staff_id: string;
  tech_name: string;
  specialization: string;
  tech_phone: string;
  availability: boolean;
}

export interface TechnicianFormState {
  tech_image_url: string;
  tech_name: string;
  staff_id: string;
  tech_phone: string;
  specialization: string;
}