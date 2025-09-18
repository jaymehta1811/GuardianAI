import type { User as FirebaseUser } from 'firebase/auth';

export type User = FirebaseUser;

export type ChatMessage = {
  id: string;
  text: string;
  role: 'user' | 'assistant';
  createdAt: any;
  imageUrl?: string;
  audioUrl?: string;
};


export type Threat = {
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
  description: string;
  recommendation: string;
};

export type AnalysisResult = {
    id: string;
    timestamp: number;
    screenshotDataUrl: string;
    threats: Threat[];
};
