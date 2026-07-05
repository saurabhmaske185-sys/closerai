import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../context/LeadsContext';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, getDoc, addDoc, updateDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, Play, Pause, Copy, Trash2, ChevronRight, Loader2, BarChart, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Lead, CampaignEmail, Campaign } from '../types';
import { guestStorage } from '../lib/guestStorage';

export default function Campaigns() {
  const { currentUser, isGuest } = useAuth();
  const { leads, isLoading: isLoadingLeads } = useLeads();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [view, setView] = useState<'list' | 'create' | 'detail'>('list');
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('Book Discovery Call');
  const [targetAudience, setTargetAudience] = useState('');
  const [tone, setTone] = useState('Professional');
  const [cta, setCta] = useState('');
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(new Set());

  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentLeadIndex, setCurrentLeadIndex] = useState(0);

  useEffect(() => {
    if (!currentUser?.uid) return;
    fetchData();
  }, [currentUser]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (isGuest) {
        setCampaigns(guestStorage.getCampaigns());
        return;
      }
      const campaignsSnap = await getDocs(query(collection(db, 'campaigns'), where('userId', '==', currentUser!.uid)));

      setCampaigns(campaignsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Campaign)));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.uid) return;
    
    const selectedLeadsData = leads.filter(l => selectedLeadIds.has(l.id));
    
    const newCampaign = {
      userId: currentUser.uid,
      name,
      goal,
      targetAudience,
      tone,
      cta,
      status: 'draft' as const,
      selectedLeads: selectedLeadsData,
      emails: [],
      analytics: {
        emailsGenerated: 0,
        leadsSelected: selectedLeadsData.length,
        estimatedReplyRate: 0 // Will be updated as emails are generated
      },
      createdAt: serverTimestamp()
    };

    try {
      if (isGuest) {
        const currentCampaigns = guestStorage.getCampaigns();
        const created: Campaign = {
          ...newCampaign,
          id: 'guest-campaign-' + Date.now(),
          createdAt: { toMillis: () => Date.now() }
        } as any;
        guestStorage.saveCampaigns([created, ...currentCampaigns]);
        setCampaigns([created, ...currentCampaigns]);
        setView('detail');
        setSelectedCampaign(created);
        
        // Reset form
        setName('');
        setGoal('Book Discovery Call');
        setTargetAudience('');
        setTone('Professional');
        setCta('');
        setSelectedLeadIds(new Set());
        return;
      }

      const docRef = await addDoc(collection(db, 'campaigns'), newCampaign);
      const created = { id: docRef.id, ...newCampaign } as Campaign;
      setCampaigns([created, ...campaigns]);
      setView('detail');
      setSelectedCampaign(created);
      
      // Reset form
      setName('');
      setGoal('Book Discovery Call');
      setTargetAudience('');
      setTone('Professional');
      setCta('');
      setSelectedLeadIds(new Set());
    } catch (err) {
      console.error(err);
    }
  };

  const deleteCampaign = async (id: string) => {
    if(!confirm('Are you sure you want to delete this campaign?')) return;
    try {
      if (isGuest) {
        const currentCampaigns = guestStorage.getCampaigns();
        const updated = currentCampaigns.filter(c => c.id !== id);
        guestStorage.saveCampaigns(updated);
        setCampaigns(updated);
        if (selectedCampaign?.id === id) setView('list');
        return;
      }
      await deleteDoc(doc(db, 'campaigns', id));
      setCampaigns(campaigns.filter(c => c.id !== id));
      if (selectedCampaign?.id === id) setView('list');
    } catch (err) {
      console.error(err);
    }
  };

  const duplicateCampaign = async (campaign: Campaign) => {
    if (!currentUser?.uid) return;
    const duplicated = {
      ...campaign,
      name: `${campaign.name} (Copy)`,
      status: 'draft' as const,
      emails: [],
      analytics: {
        ...campaign.analytics,
        emailsGenerated: 0
      },
      createdAt: serverTimestamp()
    };
    delete (duplicated as any).id;
    try {
      if (isGuest) {
        const currentCampaigns = guestStorage.getCampaigns();
        const created: Campaign = {
          ...duplicated,
          id: 'guest-campaign-' + Date.now(),
          createdAt: { toMillis: () => Date.now() }
        } as any;
        guestStorage.saveCampaigns([created, ...currentCampaigns]);
        setCampaigns([created, ...currentCampaigns]);
        return;
      }
      const docRef = await addDoc(collection(db, 'campaigns'), duplicated);
      setCampaigns([{ id: docRef.id, ...duplicated } as Campaign, ...campaigns]);
    } catch (err) {
      console.error(err);
    }
  };

  const runCampaign = async (campaign: Campaign) => {
    if (isGenerating || campaign.status === 'completed') return;
    setIsGenerating(true);
    
    let updatedCampaign: Campaign = { ...campaign, status: 'active' };
    if (isGuest) {
      const current = guestStorage.getCampaigns();
      const updated = current.map(c => c.id === campaign.id ? { ...c, status: 'active' as const } : c);
      guestStorage.saveCampaigns(updated);
    } else {
      await updateDoc(doc(db, 'campaigns', campaign.id), { status: 'active' });
    }
    setCampaigns(prev => prev.map(c => c.id === campaign.id ? updatedCampaign : c));
    setSelectedCampaign(updatedCampaign);

    const pendingLeads = campaign.selectedLeads.filter(l => !campaign.emails.some(e => e.leadId === l.id));
    
    for (let i = 0; i < pendingLeads.length; i++) {
      // Check if paused during loop
      try {
        let currentStatus = 'active';
        if (isGuest) {
          const current = guestStorage.getCampaigns().find(c => c.id === campaign.id);
          if (current) currentStatus = current.status;
        } else {
          const snap = await getDoc(doc(db, 'campaigns', campaign.id));
          if (snap.exists()) {
            currentStatus = snap.data().status;
          }
        }
        if (currentStatus !== 'active') {
          break; // User paused it
        }
      } catch(e) {
        // ignore
      }
      
      setCurrentLeadIndex(campaign.selectedLeads.length - pendingLeads.length + i + 1);
      const lead = pendingLeads[i];
      
      try {
        const res = await fetch('/api/gemini/generate-campaign-email-single', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser?.uid,
            company: lead.company,
            contact: lead.contactName,
            industry: lead.industry,
            website: lead.website,
            tone: campaign.tone,
            goal: campaign.goal,
            targetAudience: campaign.targetAudience,
            cta: campaign.cta
          })
        });
        
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to generate campaign email');
        }
        const data = await res.json();
        
        const newEmail: CampaignEmail = {
          leadId: lead.id,
          subjectLine: data.subjectLine,
          emailBody: data.emailBody,
          followUps: data.followUps || []
        };
        
        updatedCampaign = {
          ...updatedCampaign,
          emails: [...updatedCampaign.emails, newEmail],
          analytics: {
            ...updatedCampaign.analytics,
            emailsGenerated: updatedCampaign.analytics.emailsGenerated + 1
          }
        };

        let currentStatus = updatedCampaign.status;
        try {
          if (isGuest) {
            const current = guestStorage.getCampaigns().find(c => c.id === campaign.id);
            if (current) currentStatus = current.status;
          } else {
            const snap = await getDoc(doc(db, 'campaigns', campaign.id));
            if (snap.exists()) {
               currentStatus = snap.data().status;
            }
          }
        } catch(e) {}
        
        if (currentStatus === 'paused') {
          updatedCampaign.status = 'paused';
        } else if (i === pendingLeads.length - 1) {
          updatedCampaign.status = 'completed';
        }

        if (isGuest) {
          const current = guestStorage.getCampaigns();
          const updated = current.map(c => c.id === campaign.id ? updatedCampaign : c);
          guestStorage.saveCampaigns(updated);
        } else {
          await updateDoc(doc(db, 'campaigns', campaign.id), {
            emails: updatedCampaign.emails,
            analytics: updatedCampaign.analytics,
            status: updatedCampaign.status
          });
        }
        
        setCampaigns(prev => prev.map(c => c.id === campaign.id ? updatedCampaign : c));
        setSelectedCampaign(updatedCampaign);
        
      } catch (err) {
        console.error("Error generating for lead:", lead.company, err);
        // On error, pause the campaign
        updatedCampaign.status = 'paused';
        if (isGuest) {
          const current = guestStorage.getCampaigns();
          const updated = current.map(c => c.id === campaign.id ? updatedCampaign : c);
          guestStorage.saveCampaigns(updated);
        } else {
          await updateDoc(doc(db, 'campaigns', campaign.id), { status: 'paused' });
        }
        setCampaigns(prev => prev.map(c => c.id === campaign.id ? updatedCampaign : c));
        setSelectedCampaign(updatedCampaign);
        break;
      }
    }
    
    setIsGenerating(false);
    setCurrentLeadIndex(0);
  };

  const toggleLeadSelection = (id: string) => {
    const next = new Set(selectedLeadIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedLeadIds(next);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <BarChart className="h-6 w-6 text-blue-500" />
              Outreach Campaigns
            </h1>
            <p className="text-neutral-400 text-sm mt-1">Automate personalized sequences at scale.</p>
          </div>
          {view === 'list' ? (
            <button
              onClick={() => setView('create')}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Campaign
            </button>
          ) : (
            <button
              onClick={() => {
                setView('list');
                setSelectedCampaign(null);
              }}
              className="text-sm font-medium text-neutral-400 hover:text-white transition-colors"
            >
              ← Back to Campaigns
            </button>
          )}
        </div>

        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {view === 'list' && (
              <motion.div
                key="list"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="h-full overflow-y-auto"
              >
                {campaigns.length === 0 ? (
                  <div className="text-center py-20 border border-white/5 rounded-2xl bg-white/[0.02]">
                    <BarChart className="h-12 w-12 text-neutral-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No campaigns yet</h3>
                    <p className="text-neutral-400 text-sm mb-6">Create your first AI outreach campaign to start booking meetings.</p>
                    <button
                      onClick={() => setView('create')}
                      className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Create Campaign
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {campaigns.map(campaign => (
                      <div key={campaign.id} className="bg-[#0F0F0F] rounded-2xl border border-white/5 p-6 hover:border-white/10 transition-colors flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-white truncate pr-4">{campaign.name}</h3>
                            <div className="flex items-center gap-2 mt-2">
                              <span className={cn(
                                "px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider",
                                campaign.status === 'completed' ? "bg-green-500/10 text-green-400" :
                                campaign.status === 'active' ? "bg-blue-500/10 text-blue-400 animate-pulse" :
                                campaign.status === 'paused' ? "bg-yellow-500/10 text-yellow-400" :
                                "bg-neutral-500/10 text-neutral-400"
                              )}>
                                {campaign.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div className="bg-white/[0.02] p-3 rounded-xl border border-white/5">
                            <div className="text-neutral-500 text-xs mb-1">Progress</div>
                            <div className="text-white font-medium text-sm">{campaign.analytics.emailsGenerated} / {campaign.analytics.leadsSelected}</div>
                          </div>
                          <div className="bg-white/[0.02] p-3 rounded-xl border border-white/5">
                            <div className="text-neutral-500 text-xs mb-1">Est. Reply</div>
                            <div className="text-white font-medium text-sm">{campaign.analytics.estimatedReplyRate}%</div>
                          </div>
                        </div>

                        <div className="mt-auto flex gap-2 pt-4 border-t border-white/5">
                          <button
                            onClick={() => {
                              setSelectedCampaign(campaign);
                              setView('detail');
                            }}
                            className="flex-1 flex items-center justify-center gap-1 bg-white/5 hover:bg-white/10 text-white text-xs font-medium py-2 rounded-lg transition-colors"
                          >
                            View Details <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => duplicateCampaign(campaign)}
                            className="p-2 bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white rounded-lg transition-colors"
                            title="Duplicate"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteCampaign(campaign.id)}
                            className="p-2 bg-white/5 hover:bg-red-500/10 text-neutral-400 hover:text-red-400 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {view === 'create' && (
              <motion.div
                key="create"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto pb-20"
              >
                <form onSubmit={handleCreateCampaign} className="max-w-3xl mx-auto space-y-8">
                  <div className="bg-[#0F0F0F] rounded-2xl border border-white/5 p-6 space-y-6">
                    <h2 className="text-lg font-semibold text-white">Campaign Details</h2>
                    
                    <div>
                      <label className="block text-sm font-medium text-neutral-400 mb-2">Campaign Name</label>
                      <input
                        required
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Q3 Founders Outreach"
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-neutral-400 mb-2">Goal</label>
                        <select
                          value={goal}
                          onChange={(e) => setGoal(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:ring-1 focus:ring-blue-500 [&>option]:bg-[#0F0F0F]"
                        >
                          <option value="Book Discovery Call">Book Discovery Call</option>
                          <option value="Product Demo">Product Demo</option>
                          <option value="Networking">Networking</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-400 mb-2">Tone</label>
                        <select
                          value={tone}
                          onChange={(e) => setTone(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:ring-1 focus:ring-blue-500 [&>option]:bg-[#0F0F0F]"
                        >
                          <option value="Professional">Professional</option>
                          <option value="Friendly">Friendly</option>
                          <option value="Aggressive">Aggressive</option>
                          <option value="Executive">Executive</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-400 mb-2">Target Audience Context</label>
                      <input
                        required
                        type="text"
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        placeholder="e.g. Series A SaaS Founders using HubSpot"
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-400 mb-2">Call to Action (CTA)</label>
                      <input
                        required
                        type="text"
                        value={cta}
                        onChange={(e) => setCta(e.target.value)}
                        placeholder="e.g. Are you open to a 10 min chat next Tuesday?"
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="bg-[#0F0F0F] rounded-2xl border border-white/5 p-6 space-y-6">
                    <div className="flex justify-between items-center">
                      <h2 className="text-lg font-semibold text-white">Select Leads</h2>
                      <span className="text-sm text-neutral-400">{selectedLeadIds.size} selected</span>
                    </div>
                    
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                      {leads.length === 0 ? (
                        <p className="text-neutral-500 text-sm text-center py-4">No leads available. Please add leads from the Leads page.</p>
                      ) : (
                        leads.map(lead => (
                          <label key={lead.id} className="flex items-center gap-4 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/5 cursor-pointer transition-colors">
                            <input
                              type="checkbox"
                              checked={selectedLeadIds.has(lead.id)}
                              onChange={() => toggleLeadSelection(lead.id)}
                              className="rounded border-white/20 bg-transparent text-blue-500 focus:ring-blue-500/20 w-4 h-4"
                            />
                            <div>
                              <div className="font-medium text-white text-sm">{lead.company}</div>
                              <div className="text-xs text-neutral-400">{lead.contactName} • {lead.industry}</div>
                            </div>
                          </label>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-4">
                    <button
                      type="button"
                      onClick={() => setView('list')}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-neutral-300 hover:bg-white/5 transition-colors"
                    >
                      <X className="h-4 w-4" /> Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={selectedLeadIds.size === 0}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Save Campaign
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {view === 'detail' && selectedCampaign && (
              <motion.div
                key="detail"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full flex flex-col md:flex-row gap-6"
              >
                {/* Left side: Campaign Overview & Progress */}
                <div className="w-full md:w-1/3 flex flex-col gap-6 overflow-y-auto">
                  <div className="bg-[#0F0F0F] rounded-2xl border border-white/5 p-6">
                    <h2 className="text-xl font-bold text-white mb-2">{selectedCampaign.name}</h2>
                    <div className="flex items-center gap-2 mb-6">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider",
                        selectedCampaign.status === 'completed' ? "bg-green-500/10 text-green-400" :
                        selectedCampaign.status === 'active' ? "bg-blue-500/10 text-blue-400" :
                        selectedCampaign.status === 'paused' ? "bg-yellow-500/10 text-yellow-400" :
                        "bg-neutral-500/10 text-neutral-400"
                      )}>
                        {selectedCampaign.status}
                      </span>
                    </div>

                    <div className="space-y-4 text-sm">
                      <div>
                        <span className="text-neutral-500 block mb-1">Goal</span>
                        <span className="text-neutral-200">{selectedCampaign.goal}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block mb-1">Target Audience</span>
                        <span className="text-neutral-200">{selectedCampaign.targetAudience}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block mb-1">Tone</span>
                        <span className="text-neutral-200">{selectedCampaign.tone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#0F0F0F] rounded-2xl border border-white/5 p-6 text-center">
                    <div className="text-4xl font-bold text-white mb-2">
                      {selectedCampaign.analytics.emailsGenerated} <span className="text-neutral-500 text-xl font-medium">/ {selectedCampaign.analytics.leadsSelected}</span>
                    </div>
                    <div className="text-sm text-neutral-400 mb-6">Emails Generated</div>
                    
                    <div className="w-full bg-white/5 rounded-full h-2 mb-6 overflow-hidden">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${(selectedCampaign.analytics.emailsGenerated / selectedCampaign.analytics.leadsSelected) * 100}%` }}
                      />
                    </div>

                    {selectedCampaign.status !== 'completed' && (
                      <button
                        onClick={() => {
                          if (selectedCampaign.status === 'active') {
                            // Pause logic
                            // Simulating pause by changing state
                            const updated: Campaign = { ...selectedCampaign, status: 'paused' };
                            setSelectedCampaign(updated);
                            if (isGuest) {
                              const current = guestStorage.getCampaigns();
                              const updatedList = current.map(c => c.id === selectedCampaign.id ? updated : c);
                              guestStorage.saveCampaigns(updatedList);
                              setCampaigns(updatedList);
                            } else {
                              updateDoc(doc(db, 'campaigns', selectedCampaign.id), { status: 'paused' });
                            }
                          } else {
                            runCampaign(selectedCampaign);
                          }
                        }}
                        disabled={isGenerating && selectedCampaign.status !== 'active'}
                        className={cn(
                          "w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all",
                          selectedCampaign.status === 'active' 
                            ? "bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20" 
                            : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                        )}
                      >
                        {selectedCampaign.status === 'active' ? (
                          <><Pause className="h-4 w-4" /> Pause Campaign</>
                        ) : (
                          <><Play className="h-4 w-4" /> {isGenerating ? 'Pausing...' : 'Run Campaign'}</>
                        )}
                      </button>
                    )}
                    {isGenerating && (
                       <div className="text-xs text-neutral-500 mt-4 animate-pulse">
                         Generating {currentLeadIndex} of {selectedCampaign.analytics.leadsSelected}...
                       </div>
                    )}
                  </div>
                </div>

                {/* Right side: Generated Emails */}
                <div className="w-full md:w-2/3 flex flex-col bg-[#0F0F0F] rounded-2xl border border-white/5 overflow-hidden">
                  <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                    <h3 className="font-semibold text-white">Generated Content</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {selectedCampaign.emails.length === 0 && !isGenerating && (
                       <div className="text-center text-neutral-500 py-20">
                         Click "Run Campaign" to start generating emails.
                       </div>
                    )}
                    
                    {selectedCampaign.emails.map((email, i) => {
                      const lead = selectedCampaign.selectedLeads.find(l => l.id === email.leadId);
                      return (
                        <div key={i} className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                          <div className="flex items-center gap-2 mb-4">
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                            <h4 className="font-medium text-white">{lead?.company}</h4>
                          </div>
                          
                          <div className="space-y-4">
                            <div>
                              <div className="text-xs text-neutral-500 uppercase tracking-wider mb-2 font-medium">Subject</div>
                              <div className="text-sm text-neutral-200 bg-white/5 p-3 rounded-lg border border-white/5">
                                {email.subjectLine}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-neutral-500 uppercase tracking-wider mb-2 font-medium">Cold Email</div>
                              <div className="text-sm text-neutral-300 bg-white/5 p-4 rounded-lg border border-white/5 whitespace-pre-wrap leading-relaxed">
                                {email.emailBody}
                              </div>
                            </div>
                            {email.followUps && email.followUps.length > 0 && (
                               <div>
                                 <div className="text-xs text-neutral-500 uppercase tracking-wider mb-2 font-medium">Follow-ups</div>
                                 <div className="space-y-2">
                                    {email.followUps.map((fu, idx) => (
                                        <div key={idx} className="text-sm text-neutral-400 bg-white/5 p-3 rounded-lg border border-white/5 border-dashed whitespace-pre-wrap">
                                            <span className="text-xs text-blue-400 block mb-1">Follow-up {idx + 1}</span>
                                            {fu}
                                        </div>
                                    ))}
                                 </div>
                               </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
}
