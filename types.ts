export interface TechnicalQuestion {
  id: string;
  text: string;
  maxPoints: number;
}

export interface FormConfig {
  committeeName: string;
  headName: string;
  roleName: string; // e.g., "HR Committee", "Logistics"
  interviewDate: string;
  technicalQuestions: TechnicalQuestion[];
  submissionUrl?: string; // URL for Google Apps Script Web App
}

export interface EvaluationData {
  memberName: string;
  appliedRole: string;
  contactNotes: string;
  scores: {
    firstImpression: string;
    commitment: string;
    timeManagement: string;
    communication: string;
    adaptability: string;
  };
  swot: {
    strengths: string;
    weaknesses: string;
    opportunities: string;
    threats: string;
  };
  technicalScores: Record<string, number>; // questionId -> score
  teamFitNotes: string;
  feedbackNotes: string;
  decision: 'Accept' | 'Waiting List' | 'Reject' | '';
}

export const INITIAL_CONFIG: FormConfig = {
  committeeName: "Star Committee",
  headName: "",
  roleName: "General Member",
  interviewDate: new Date().toISOString().split('T')[0],
  technicalQuestions: [
    { id: '1', text: "What is your experience with team management?", maxPoints: 5 },
    { id: '2', text: "Describe a situation where you solved a conflict.", maxPoints: 5 },
  ],
  submissionUrl: ""
};

export const INITIAL_DATA: EvaluationData = {
  memberName: '',
  appliedRole: '',
  contactNotes: '',
  scores: {
    firstImpression: '',
    commitment: '',
    timeManagement: '',
    communication: '',
    adaptability: '',
  },
  swot: {
    strengths: '',
    weaknesses: '',
    opportunities: '',
    threats: '',
  },
  technicalScores: {},
  teamFitNotes: '',
  feedbackNotes: '',
  decision: '',
};
