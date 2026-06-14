export interface ExtensionMessage {
  source: 'web-resume-app' | 'web-resume-extension';
  type: string;
  requestId: string;
  action?: string;
  payload?: unknown;
  error?: string;
}

export interface ResumeDataForExtension {
  fullName: string;
  phone: string;
  email: string;
  location?: string;
  summary?: string;
  workExperience: Array<{
    company: string;
    position: string;
    startDate: string;
    endDate?: string;
    description: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate?: string;
  }>;
  skills: string[];
}
