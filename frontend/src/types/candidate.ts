export interface Education {
  institution: string;
  degreeId?: string;
  degreeCustom?: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
}

export interface WorkExperience {
  company: string;
  positionId?: string;
  positionCustom?: string;
  description?: string;
  startDate: string;
  endDate?: string;
}

export interface Candidate {
  id?: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  address: string;
  education: Education[];
  workExperience: WorkExperience[];
  cvFile?: File;
}

export interface CandidateFormData {
  name: string;
  surname: string;
  email: string;
  phone: string;
  address: string;
  education: Education[];
  workExperience: WorkExperience[];
  cvFile: File | null;
}

export interface DegreeOption {
  id: string;
  name: string;
}

export interface PositionOption {
  id: string;
  name: string;
}

