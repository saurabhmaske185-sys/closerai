import { Lead, Campaign } from '../types';

const INITIAL_GUEST_LEADS: Lead[] = [
  {
    id: 'guest-lead-1',
    company: 'Acme Corp',
    contactName: 'Saurabh Maske',
    email: 'saurabhmaske185@gmail.com',
    phone: '+91 98765 43210',
    industry: 'Technology',
    website: 'acme.com',
    country: 'India',
    leadSource: 'LinkedIn Outreach',
    status: 'In Progress',
    priority: 'High',
    assignedTo: 'Guest User',
    lastContact: 'Yesterday',
    nextFollowup: 'Tomorrow',
    notes: 'Very interested in our AI Sales Automation features. Requesting email sequences templates.',
    createdAt: { toMillis: () => Date.now() - 3600000 * 24 }
  },
  {
    id: 'guest-lead-2',
    company: 'Delta Solutions',
    contactName: 'Jessica Taylor',
    email: 'jessica@deltasolutions.io',
    phone: '+1 (555) 234-5678',
    industry: 'Healthcare Services',
    website: 'deltasolutions.io',
    country: 'United States',
    leadSource: 'Organic Search',
    status: 'New',
    priority: 'High',
    assignedTo: 'Guest User',
    lastContact: 'Never',
    nextFollowup: '2026-07-08',
    notes: 'Downloaded whitepaper about email optimization workflows.',
    createdAt: { toMillis: () => Date.now() - 3600000 * 48 }
  },
  {
    id: 'guest-lead-3',
    company: 'Sinnex Logistics',
    contactName: 'Hans Schmidt',
    email: 'h.schmidt@sinnex.de',
    phone: '+49 89 123456',
    industry: 'Logistics',
    website: 'sinnex.de',
    country: 'Germany',
    leadSource: 'Cold Outreach',
    status: 'Won',
    priority: 'Medium',
    assignedTo: 'Guest User',
    lastContact: '3 days ago',
    nextFollowup: 'Completed',
    notes: 'Pilot completed. Signed annual enterprise contract on Friday!',
    createdAt: { toMillis: () => Date.now() - 3600000 * 72 }
  },
  {
    id: 'guest-lead-4',
    company: 'Apex Trading Co',
    contactName: 'John Doe',
    email: 'john@apexco.com',
    phone: '+1 (555) 876-5432',
    industry: 'Finance',
    website: 'apexco.com',
    country: 'United Kingdom',
    leadSource: 'Partner Referral',
    status: 'In Progress',
    priority: 'Low',
    assignedTo: 'Guest User',
    lastContact: 'Today',
    nextFollowup: 'Next Week',
    notes: 'Checking budget approvals for Q3 SaaS tools.',
    createdAt: { toMillis: () => Date.now() - 3600000 * 96 }
  }
];

const INITIAL_GUEST_CAMPAIGNS: Campaign[] = [
  {
    id: 'guest-campaign-1',
    name: 'AI Automation Sequence - Tech Sector',
    goal: 'Book 10-minute intro calls',
    targetAudience: 'CTOs, VPs of Sales and Founders in software companies',
    tone: 'Professional, results-oriented, and consultative',
    cta: 'Are you available for a brief 10-minute intro call next Tuesday morning?',
    status: 'active',
    selectedLeads: [INITIAL_GUEST_LEADS[0]],
    emails: [
      {
        leadId: 'guest-lead-1',
        subjectLine: 'Optimizing Tech workflows at Acme',
        emailBody: "Hi Saurabh, I have been following the work you are doing at Acme and I am impressed by your recent growth in the tech space. I am reaching out because we have helped similar organizations streamline their operational workflows and reduce overhead. I would love to learn more about your current strategy and discuss if there is potential for us to support your team's efficiency.",
        followUps: [
          "Hi Saurabh, I wanted to follow up on my previous note to see if you had any questions regarding how we help tech companies optimize their operations. Are you open to a brief conversation later this week?",
          "Hi Saurabh, I know your inbox is likely overflowing. I am reaching out one more time to see if you would be interested in exploring a partnership between Acme and our team to drive better tech outcomes."
        ]
      }
    ],
    analytics: {
      emailsGenerated: 3,
      leadsSelected: 1,
      estimatedReplyRate: 28
    },
    createdAt: { toMillis: () => Date.now() - 3600000 * 24 }
  }
];

const INITIAL_GUEST_EMAILS = [
  {
    id: 'guest-email-1',
    leadId: 'guest-lead-1',
    leadName: 'Saurabh Maske',
    leadCompany: 'Acme Corp',
    subjectLine: 'Optimizing Tech workflows at Acme',
    body: "Hi Saurabh, I have been following the work you are doing at Acme and I am impressed by your recent growth in the tech space...",
    createdAt: new Date().toISOString(),
    userId: 'guest-user-id'
  }
];

export const guestStorage = {
  getLeads(): Lead[] {
    const raw = localStorage.getItem('guest_leads');
    if (!raw) {
      this.saveLeads(INITIAL_GUEST_LEADS);
      return INITIAL_GUEST_LEADS;
    }
    try {
      const parsed = JSON.parse(raw);
      // Re-add toMillis method if it was stripped by JSON
      return parsed.map((lead: any) => ({
        ...lead,
        createdAt: lead.createdAt && typeof lead.createdAt === 'object' && 'toMillis' in lead.createdAt 
          ? lead.createdAt 
          : { toMillis: () => typeof lead.createdAt === 'number' ? lead.createdAt : (lead.createdAt ? new Date(lead.createdAt).getTime() : Date.now()) }
      }));
    } catch {
      return INITIAL_GUEST_LEADS;
    }
  },

  saveLeads(leads: Lead[]): void {
    // Serialize correctly
    const serialized = leads.map(l => ({
      ...l,
      createdAt: l.createdAt?.toMillis ? l.createdAt.toMillis() : (typeof l.createdAt === 'number' ? l.createdAt : Date.now())
    }));
    localStorage.setItem('guest_leads', JSON.stringify(serialized));
    window.dispatchEvent(new Event('storage_guest_leads'));
  },

  getCampaigns(): Campaign[] {
    const raw = localStorage.getItem('guest_campaigns');
    if (!raw) {
      this.saveCampaigns(INITIAL_GUEST_CAMPAIGNS);
      return INITIAL_GUEST_CAMPAIGNS;
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed.map((c: any) => ({
        ...c,
        createdAt: c.createdAt && typeof c.createdAt === 'object' && 'toMillis' in c.createdAt 
          ? c.createdAt 
          : { toMillis: () => typeof c.createdAt === 'number' ? c.createdAt : (c.createdAt ? new Date(c.createdAt).getTime() : Date.now()) }
      }));
    } catch {
      return INITIAL_GUEST_CAMPAIGNS;
    }
  },

  saveCampaigns(campaigns: Campaign[]): void {
    const serialized = campaigns.map(c => ({
      ...c,
      createdAt: c.createdAt?.toMillis ? c.createdAt.toMillis() : (typeof c.createdAt === 'number' ? c.createdAt : Date.now())
    }));
    localStorage.setItem('guest_campaigns', JSON.stringify(serialized));
    window.dispatchEvent(new Event('storage_guest_campaigns'));
  },

  getEmails() {
    const raw = localStorage.getItem('guest_emails');
    if (!raw) {
      this.saveEmails(INITIAL_GUEST_EMAILS);
      return INITIAL_GUEST_EMAILS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_GUEST_EMAILS;
    }
  },

  saveEmails(emails: any[]): void {
    localStorage.setItem('guest_emails', JSON.stringify(emails));
    window.dispatchEvent(new Event('storage_guest_emails'));
  }
};
