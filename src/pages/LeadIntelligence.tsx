import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { motion } from 'motion/react';
import { Brain, Search, Sparkles, Building2, Globe, Users, Briefcase, RefreshCcw, Loader2, ChevronRight, Target, Lightbulb, AlertTriangle, Presentation, Mail, Clock, Phone, Linkedin, MessageSquare, ListTodo } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function LeadIntelligence() {
  const { currentUser } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(true);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiOutput, setAiOutput] = useState<{
    summary?: string;
    products?: string[];
    targetCustomers?: string[];
    painPoints?: string[];
    growthOpportunities?: string[];
    salesOpportunities?: string[];
    objections?: string[];
    pitch?: string;
    recommendations?: {
      bestTone?: string;
      bestTime?: string;
      decisionMakers?: string[];
      linkedinStrategy?: string;
      callScript?: string;
      personalizationIdeas?: string[];
      nextBestAction?: string;
    };
  } | null>(null);

  const [rawText, setRawText] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Fetch Leads
  useEffect(() => {
    if (!currentUser?.uid || !db) return;

    const fetchLeads = async () => {
      try {
        const q = query(collection(db, 'leads'), where('userId', '==', currentUser.uid));
        const snapshot = await getDocs(q);
        const fetchedLeads = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setLeads(fetchedLeads);
      } catch (err) {
        console.error("Error fetching leads:", err);
      } finally {
        setIsLoadingLeads(false);
      }
    };
    
    fetchLeads();
  }, [currentUser]);

  const analyzeCompany = async () => {
    if (!selectedLead) {
      setError("Please select a lead first.");
      return;
    }
    
    setIsAnalyzing(true);
    setAiOutput(null);
    setRawText('');
    setError(null);

    try {
      const response = await fetch('/api/gemini/analyze-company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.uid,
          company: selectedLead.company,
          website: selectedLead.website,
          industry: selectedLead.industry,
          country: selectedLead.country,
          size: selectedLead.size,
          revenue: selectedLead.revenue
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to analyze company');
      }

      if (!response.body) throw new Error('No body returned from stream');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let accumulatedText = "";

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunkValue = decoder.decode(value);
          const lines = chunkValue.split('\n\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.replace('data: ', '');
              if (data === '[DONE]') {
                 try {
                   const parsed = JSON.parse(accumulatedText);
                   setAiOutput(parsed);
                 } catch(e) {
                   console.error("Failed to parse JSON:", e, accumulatedText);
                 }
                 break;
              }
              try {
                const parsed = JSON.parse(data);
                if (parsed.text) {
                  accumulatedText += parsed.text;
                  setRawText(accumulatedText);
                  
                  try {
                    const tempParse = accumulatedText.trim();
                    if (tempParse.startsWith('{') && tempParse.endsWith('}')) {
                         setAiOutput(JSON.parse(tempParse));
                    } else if (tempParse.startsWith('{')) {
                         const partialObj = JSON.parse(tempParse + '"}');
                         if(partialObj.summary) {
                             setAiOutput(prev => ({...prev, summary: partialObj.summary}));
                         }
                    }
                  } catch(e) {
                      // ignore parse errors during stream
                  }
                }
              } catch (e) {
                 // ignore empty or unparseable chunks
              }
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to analyze company. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6 overflow-hidden">
        
        {/* Left Column: Lead Selector */}
        <div className="w-full lg:w-80 flex flex-col bg-[#0F0F0F] rounded-2xl border border-white/5 ring-1 ring-white/5 overflow-hidden flex-shrink-0">
          <div className="p-4 border-b border-white/5 bg-white/[0.02]">
            <h2 className="text-sm font-semibold text-white">Lead Details</h2>
          </div>
          <div className="p-4 flex-1 overflow-y-auto space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-2">Select Target Account</label>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {isLoadingLeads ? (
                  <div className="text-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-blue-500" />
                  </div>
                ) : leads.length === 0 ? (
                  <div className="text-sm text-neutral-500 p-2 text-center border border-white/5 rounded-xl border-dashed">
                    No leads found. Add a lead first.
                  </div>
                ) : (
                  leads.map((lead) => (
                    <button
                      key={lead.id}
                      onClick={() => setSelectedLead(lead)}
                      className={cn(
                        "w-full text-left p-3 rounded-xl border text-sm transition-colors",
                        selectedLead?.id === lead.id 
                          ? "bg-purple-500/10 border-purple-500/30 text-purple-400" 
                          : "bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10"
                      )}
                    >
                      <div className="font-medium text-white">{lead.company}</div>
                      <div className="text-xs mt-1 text-neutral-400">{lead.industry || 'No details'}</div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {selectedLead && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 pt-4 border-t border-white/5"
              >
                <div>
                  <label className="block text-xs font-medium text-neutral-500">Website</label>
                  <a href={`https://${selectedLead.website}`} target="_blank" rel="noreferrer" className="text-sm text-purple-400 hover:underline mt-0.5 inline-block">{selectedLead.website}</a>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500">Industry</label>
                  <div className="text-sm text-neutral-300 mt-0.5">{selectedLead.industry}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500">Country</label>
                  <div className="text-sm text-neutral-300 mt-0.5">{selectedLead.country}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500">Company Size</label>
                  <div className="text-sm text-neutral-300 mt-0.5">{selectedLead.size} Employees</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500">Estimated Revenue</label>
                  <div className="text-sm text-neutral-300 mt-0.5">{selectedLead.revenue}</div>
                </div>
              </motion.div>
            )}
          </div>
          
          <div className="p-4 border-t border-white/5 bg-white/[0.02]">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-3">
                {error}
              </div>
            )}
            <button 
              onClick={analyzeCompany}
              disabled={isAnalyzing || !selectedLead}
              className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-xl text-sm font-semibold shadow-lg shadow-purple-500/20 transition-all"
            >
              {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
              {aiOutput ? 'Refresh Analysis' : 'Analyze Company'}
            </button>
          </div>
        </div>

        {/* Center Column: Company Report */}
        <div className="flex-1 flex flex-col bg-[#0F0F0F] rounded-2xl border border-white/5 ring-1 ring-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center gap-2 bg-white/[0.02]">
            <Search className="h-5 w-5 text-purple-400" />
            <h2 className="text-sm font-semibold text-white">Company Report</h2>
          </div>
          
          <div className="flex-1 p-5 overflow-y-auto">
            {isAnalyzing && !aiOutput && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <motion.div
                   animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                   transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Brain className="h-10 w-10 text-purple-500" />
                </motion.div>
                <div className="text-sm text-neutral-400 animate-pulse">Analyzing company presence, products, and market positioning...</div>
              </div>
            )}

            {!isAnalyzing && !aiOutput && !rawText && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-neutral-500">
                <Building2 className="h-10 w-10 opacity-20" />
                <p className="text-sm">Select an account and run analysis to build a complete company profile.</p>
              </div>
            )}

            {(aiOutput || rawText) && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Summary */}
                <div>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Globe className="h-4 w-4" /> Company Overview
                  </h3>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-neutral-200 leading-relaxed">
                    {aiOutput?.summary || (rawText ? <span className="opacity-70">{rawText}</span> : <span className="animate-pulse">Analyzing...</span>)}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Products */}
                  {aiOutput?.products && aiOutput.products.length > 0 && (
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                      <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Briefcase className="h-4 w-4" /> Products & Services
                      </h3>
                      <ul className="space-y-2">
                        {aiOutput.products.map((item, i) => (
                          <li key={i} className="flex gap-2 items-start text-sm text-neutral-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Target Customers */}
                  {aiOutput?.targetCustomers && aiOutput.targetCustomers.length > 0 && (
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                      <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Users className="h-4 w-4" /> Target Customers
                      </h3>
                      <ul className="space-y-2">
                        {aiOutput.targetCustomers.map((item, i) => (
                          <li key={i} className="flex gap-2 items-start text-sm text-neutral-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {/* Pain Points */}
                  {aiOutput?.painPoints && aiOutput.painPoints.length > 0 && (
                    <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4">
                      <h3 className="text-xs font-semibold text-red-400/80 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" /> Probable Pain Points
                      </h3>
                      <ul className="space-y-2">
                        {aiOutput.painPoints.map((item, i) => (
                          <li key={i} className="flex gap-2 items-start text-sm text-neutral-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500/50 mt-1.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Growth Opportunities */}
                  {aiOutput?.growthOpportunities && aiOutput.growthOpportunities.length > 0 && (
                    <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4">
                      <h3 className="text-xs font-semibold text-emerald-400/80 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Target className="h-4 w-4" /> Growth Opportunities
                      </h3>
                      <ul className="space-y-2">
                        {aiOutput.growthOpportunities.map((item, i) => (
                          <li key={i} className="flex gap-2 items-start text-sm text-neutral-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/50 mt-1.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                
                {/* Sales Opportunities */}
                {aiOutput?.salesOpportunities && aiOutput.salesOpportunities.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" /> How We Can Help (Sales Opportunities)
                    </h3>
                    <div className="bg-purple-500/5 border border-purple-500/20 rounded-xl p-4">
                      <ul className="space-y-3">
                        {aiOutput.salesOpportunities.map((item, i) => (
                          <li key={i} className="flex gap-3 items-start text-sm text-neutral-200">
                            <ChevronRight className="h-4 w-4 text-purple-400 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
                
                {/* Recommended Pitch */}
                {aiOutput?.pitch && (
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <Presentation className="h-4 w-4" /> Recommended Pitch Angle
                    </h3>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-neutral-200 italic border-l-4 border-l-purple-500">
                      "{aiOutput.pitch}"
                    </div>
                  </div>
                )}

              </motion.div>
            )}
          </div>
        </div>

        {/* Right Column: AI Recommendations */}
        <div className="w-full lg:w-[350px] flex flex-col bg-[#0F0F0F] rounded-2xl border border-white/5 ring-1 ring-white/5 overflow-hidden flex-shrink-0">
          <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">Action Plan</h2>
            </div>
          </div>

          <div className="flex-1 p-5 overflow-y-auto">
             {!aiOutput?.recommendations ? (
               <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-neutral-500 opacity-50">
                <ListTodo className="h-10 w-10" />
                <p className="text-sm">Action plan will appear once analysis is complete.</p>
              </div>
             ) : (
               <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
               >
                 {/* Quick Details */}
                 <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/5 border border-white/10 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
                        <Mail className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium uppercase">Best Tone</span>
                      </div>
                      <div className="text-sm font-semibold text-white">{aiOutput.recommendations.bestTone}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium uppercase">Best Time</span>
                      </div>
                      <div className="text-sm font-semibold text-white">{aiOutput.recommendations.bestTime}</div>
                    </div>
                 </div>

                 {/* Decision Makers */}
                 {aiOutput.recommendations.decisionMakers && (
                    <div>
                      <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Target Roles</h3>
                      <div className="flex flex-wrap gap-2">
                        {aiOutput.recommendations.decisionMakers.map((role, i) => (
                          <span key={i} className="inline-flex items-center rounded-md bg-white/10 px-2 py-1 text-xs font-medium text-neutral-300 ring-1 ring-inset ring-white/20">
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>
                 )}

                 {/* LinkedIn Strategy */}
                 {aiOutput.recommendations.linkedinStrategy && (
                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4">
                      <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Linkedin className="h-3.5 w-3.5" /> LinkedIn Approach
                      </h3>
                      <p className="text-sm text-neutral-300 leading-relaxed">
                        {aiOutput.recommendations.linkedinStrategy}
                      </p>
                    </div>
                 )}

                 {/* Personalization Ideas */}
                 {aiOutput.recommendations.personalizationIdeas && (
                    <div>
                      <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Personalization Hooks</h3>
                      <ul className="space-y-2">
                        {aiOutput.recommendations.personalizationIdeas.map((idea, i) => (
                          <li key={i} className="text-sm text-neutral-300 bg-white/5 p-2 rounded-lg border border-white/10">
                            {idea}
                          </li>
                        ))}
                      </ul>
                    </div>
                 )}

                 {/* Call Script Summary */}
                 {aiOutput.recommendations.callScript && (
                    <div>
                      <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5" /> Cold Call Opener
                      </h3>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-neutral-200">
                        {aiOutput.recommendations.callScript}
                      </div>
                    </div>
                 )}

                 {/* Next Action */}
                 {aiOutput.recommendations.nextBestAction && (
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-center mt-4">
                      <div className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-1">Next Best Action</div>
                      <div className="text-sm text-amber-100">{aiOutput.recommendations.nextBestAction}</div>
                    </div>
                 )}
               </motion.div>
             )}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
