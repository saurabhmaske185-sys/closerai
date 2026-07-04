export interface Lead {
  id: string;
  company: string;
  contactName: string;
  email?: string;
  phone?: string;
  industry: string;
  website: string;
  country?: string;
  leadSource?: string;
  status: string;
  priority?: 'High' | 'Medium' | 'Low';
  assignedTo?: string;
  lastContact?: string;
  nextFollowup?: string;
  notes?: string;
  createdAt?: any;
  userId?: string;
}

export interface CampaignEmail {
  leadId: string;
  subjectLine: string;
  emailBody: string;
  followUps: string[];
}

export interface Campaign {
  id: string;
  name: string;
  goal: string;
  targetAudience: string;
  tone: string;
  cta: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  selectedLeads: Lead[];
  emails: CampaignEmail[];
  analytics: {
    emailsGenerated: number;
    leadsSelected: number;
    estimatedReplyRate: number;
  };
  createdAt: any;
}
