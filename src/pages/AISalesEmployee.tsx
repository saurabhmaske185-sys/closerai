import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { motion } from 'motion/react';
import { Sparkles, Play, Rewind, RefreshCcw, Shrink, Expand, Briefcase, Smile, Send, Copy, Download, ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../context/LeadsContext';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useLocation, useNavigate } from 'react-router-dom';
import { guestStorage } from '../lib/guestStorage';

export default function AISalesEmployee() {
  const { currentUser, isGuest } = useAuth();
  const { leads, isLoading: isLoadingLeads } = useLeads();
  const [selectedLead, setSelectedLead] = useState<any>(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  
  const [notes, setNotes] = useState('');
  const [instructions, setInstructions] = useState('');
  const [tone, setTone] = useState('Professional');
  const [goal, setGoal] = useState('Book Discovery Call');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiOutput, setAiOutput] = useState<{
    subjectLine?: string;
    emailBody?: string;
    followUpEmail?: string;
    ctaSuggestions?: string[];
  } | null>(null);

  const [rawText, setRawText] = useState(''); // Store the raw stream text
  const [error, setError] = useState<string | null>(null);
  
  // Set initial lead based on URL or first available
  useEffect(() => {
    if (!isLoadingLeads && leads.length > 0 && !selectedLead) {
      const searchParams = new URLSearchParams(location.search);
      const leadId = searchParams.get('leadId');
      if (leadId) {
        const found = leads.find(l => l.id === leadId);
        if (found) {
          setSelectedLead(found);
          return;
        }
      }
      setSelectedLead(leads[0]);
    }
  }, [leads, isLoadingLeads, location.search, selectedLead]);

  const saveEmailToHistory = async (finalOutput: any) => {
    if (!currentUser?.uid || (!db && !isGuest) || !selectedLead) return;
    try {
      if (isGuest) {
        const currentEmails = guestStorage.getEmails();
        const newEmail = {
          id: 'guest-email-' + Date.now(),
          userId: currentUser.uid,
          leadId: selectedLead.id,
          leadName: selectedLead.contactName || 'Lead',
          leadCompany: selectedLead.company || 'Unknown',
          subjectLine: finalOutput.subjectLine || '',
          body: finalOutput.emailBody || '',
          followUp: finalOutput.followUpEmail || '',
          createdAt: new Date().toISOString()
        };
        guestStorage.saveEmails([newEmail, ...currentEmails]);
        return;
      }
      await addDoc(collection(db, 'email_history'), {
        userId: currentUser.uid,
        leadId: selectedLead.id,
        subject: finalOutput.subjectLine || '',
        email: finalOutput.emailBody || '',
        followUp: finalOutput.followUpEmail || '',
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.error("Error saving email history:", err);
    }
  };

  const generateEmail = async (action: string = 'generate') => {
    if (!selectedLead) {
      setError("Please select a lead first.");
      return;
    }
    
    setIsGenerating(true);
    setAiOutput(null);
    setRawText('');
    setError(null);

    try {
      const response = await fetch('/api/gemini/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.uid,
          company: selectedLead.company,
          contact: selectedLead.contactName,
          industry: selectedLead.industry,
          website: selectedLead.website,
          notes,
          tone,
          goal,
          instructions,
          action,
          currentEmail: aiOutput?.emailBody
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to generate email');
      }

      if (!response.body) throw new Error('No body returned from stream');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let accumulatedText = "";
      let buffer = "";

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          buffer += decoder.decode(value, { stream: !done });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() || "";
          
          for (const part of parts) {
            if (part.startsWith('data: ')) {
              const data = part.replace('data: ', '');
              if (data === '[DONE]') {
                 try {
                   let cleanText = accumulatedText.trim();
                   cleanText = cleanText.replace(/^```(json)?\n?/i, '').replace(/\n?```$/i, '').trim();
                   const parsed = JSON.parse(cleanText);
                   setAiOutput(parsed);
                   if (parsed.emailBody) {
                     await saveEmailToHistory(parsed);
                   }
                 } catch(e: any) {
                   console.error("Failed to parse JSON:", e, accumulatedText);
                   setError("Failed to parse AI output. Please try again.");
                 }
                 break;
              }
              try {
                const parsed = JSON.parse(data);
                if (parsed.text) {
                  accumulatedText += parsed.text;
                  setRawText(accumulatedText);
                  
                  // Optimistic parsing for streaming UI
                  try {
                    let tempParse = accumulatedText.trim();
                    tempParse = tempParse.replace(/^```(json)?\n?/i, '').replace(/\n?```$/i, '').trim();
                    if (tempParse.startsWith('{') && tempParse.endsWith('}')) {
                         setAiOutput(JSON.parse(tempParse));
                    }
                  } catch(e) {
                      // ignore parse errors during stream
                  }
                }
              } catch (e) {
                 console.error("Failed to parse SSE data chunk", e, data);
              }
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate email. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (aiOutput?.emailBody) {
      navigator.clipboard.writeText(aiOutput.emailBody);
    }
  };

  const handleDownload = () => {
    if (aiOutput) {
      const text = `Subject: ${aiOutput.subjectLine}\n\n${aiOutput.emailBody}\n\n---\nFollow-up:\n${aiOutput.followUpEmail}`;
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cold-email-${selectedLead?.company?.toLowerCase() || 'lead'}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const charCount = aiOutput?.emailBody ? aiOutput.emailBody.length : 0;

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] flex flex-col sm:flex-row gap-6 overflow-hidden">
        
        {/* Left Panel */}
        <div className="w-full sm:w-80 flex flex-col bg-[#0F0F0F] rounded-2xl border border-white/5 ring-1 ring-white/5 overflow-hidden flex-shrink-0">
          <div className="p-4 border-b border-white/5 bg-white/[0.02]">
            <h2 className="text-sm font-semibold text-white">Lead Details</h2>
          </div>
          <div className="p-4 flex-1 overflow-y-auto space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-2">Select Lead</label>
              <div className="space-y-2">
                {isLoadingLeads ? (
                  <div className="flex items-center justify-center p-4 text-neutral-400">
                    <Loader2 className="h-5 w-5 animate-spin" />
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
                          ? "bg-blue-500/10 border-blue-500/30 text-blue-400" 
                          : "bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10"
                      )}
                    >
                      <div className="font-medium text-white truncate">{lead.company}</div>
                      <div className="text-xs mt-1 text-neutral-400 truncate">
                        {lead.contactName} {lead.industry && `• ${lead.industry}`}
                      </div>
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
                  <label className="block text-xs font-medium text-neutral-500">Contact</label>
                  <div className="text-sm text-neutral-300 mt-0.5">{selectedLead.contactName || 'N/A'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500">Industry</label>
                  <div className="text-sm text-neutral-300 mt-0.5">{selectedLead.industry || 'N/A'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500">Website</label>
                  {selectedLead.website ? (
                    <a href={`https://${selectedLead.website}`} target="_blank" rel="noreferrer" className="text-sm text-blue-400 hover:underline mt-0.5 inline-block">{selectedLead.website}</a>
                  ) : (
                    <div className="text-sm text-neutral-300 mt-0.5">N/A</div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1">Context / Notes</label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-24 bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-neutral-300 focus:ring-1 focus:ring-blue-500"
                    placeholder="E.g. Met at SaaStr, they are using Salesforce..."
                  />
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Center Panel */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex-1 flex flex-col bg-[#0F0F0F] rounded-2xl border border-white/5 ring-1 ring-white/5 overflow-hidden">
            <div className="p-4 border-b border-white/5 flex items-center gap-2 bg-white/[0.02]">
              <Sparkles className="h-5 w-5 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">AI Instructions</h2>
            </div>
            
            <div className="flex-1 p-4 flex flex-col gap-4">
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-2">Tone</label>
                  <select 
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-neutral-200 focus:ring-1 focus:ring-blue-500 [&>option]:bg-[#0F0F0F]"
                  >
                    <option value="Professional">Professional</option>
                    <option value="Friendly">Friendly</option>
                    <option value="Confident">Confident</option>
                    <option value="Executive">Executive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-2">Goal</label>
                  <select 
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-neutral-200 focus:ring-1 focus:ring-blue-500 [&>option]:bg-[#0F0F0F]"
                  >
                    <option value="Book Demo">Book Demo</option>
                    <option value="Book Discovery Call">Book Discovery Call</option>
                    <option value="Introduce Service">Introduce Service</option>
                    <option value="Follow Up">Follow Up</option>
                  </select>
                </div>
              </div>

              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Give the AI specific instructions... (e.g. 'Focus on our new analytics feature, keep it under 100 words, mention their recent funding round')"
                className="w-full flex-1 bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-neutral-200 focus:ring-1 focus:ring-blue-500 resize-none"
              />
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button onClick={() => generateEmail('rewrite')} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-neutral-300 p-2 rounded-lg text-xs font-medium border border-white/10 transition-colors disabled:opacity-50" disabled={isGenerating || !aiOutput}>
                  <RefreshCcw className="h-3.5 w-3.5" /> Rewrite
                </button>
                <button onClick={() => generateEmail('improve')} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-neutral-300 p-2 rounded-lg text-xs font-medium border border-white/10 transition-colors disabled:opacity-50" disabled={isGenerating || !aiOutput}>
                  <Sparkles className="h-3.5 w-3.5" /> Improve
                </button>
                <button onClick={() => generateEmail('shorter')} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-neutral-300 p-2 rounded-lg text-xs font-medium border border-white/10 transition-colors disabled:opacity-50" disabled={isGenerating || !aiOutput}>
                  <Shrink className="h-3.5 w-3.5" /> Shorter
                </button>
                <button onClick={() => generateEmail('longer')} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-neutral-300 p-2 rounded-lg text-xs font-medium border border-white/10 transition-colors disabled:opacity-50" disabled={isGenerating || !aiOutput}>
                  <Expand className="h-3.5 w-3.5" /> Longer
                </button>
              </div>

              <div className="flex gap-3 mt-auto">
                <button 
                  onClick={() => generateEmail('generate')}
                  disabled={isGenerating || !selectedLead}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/20 transition-all"
                >
                  {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                  Generate Cold Email
                </button>
                <button 
                  onClick={() => generateEmail('followup')}
                  disabled={isGenerating || !selectedLead}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-xl text-sm font-semibold transition-all"
                >
                  {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rewind className="h-4 w-4" />}
                  Generate Follow-up
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full sm:w-[400px] flex flex-col bg-[#0F0F0F] rounded-2xl border border-white/5 ring-1 ring-white/5 overflow-hidden flex-shrink-0">
          <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <h2 className="text-sm font-semibold text-white">AI Output</h2>
            <div className="flex gap-2">
              <button onClick={() => generateEmail('generate')} className="p-1.5 text-neutral-400 hover:text-white hover:bg-white/10 rounded-md transition-colors flex items-center gap-1.5 px-2 disabled:opacity-50" disabled={isGenerating || !selectedLead} title="Regenerate">
                <RefreshCcw className="h-4 w-4" />
                <span className="text-xs hidden sm:inline">Regenerate</span>
              </button>
              <button onClick={handleCopy} className="p-1.5 text-neutral-400 hover:text-white hover:bg-white/10 rounded-md transition-colors flex items-center gap-1.5 px-2 disabled:opacity-50" disabled={!aiOutput?.emailBody} title="Copy">
                <Copy className="h-4 w-4" />
                <span className="text-xs hidden sm:inline">Copy</span>
              </button>
              <button onClick={handleDownload} className="p-1.5 text-neutral-400 hover:text-white hover:bg-white/10 rounded-md transition-colors flex items-center gap-1.5 px-2 disabled:opacity-50" disabled={!aiOutput} title="Download">
                <Download className="h-4 w-4" />
                <span className="text-xs hidden sm:inline">Download TXT</span>
              </button>
            </div>
          </div>

          <div className="flex-1 p-5 overflow-y-auto">
            {isGenerating && !aiOutput && !rawText && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <motion.div
                   animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                   transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Sparkles className="h-8 w-8 text-blue-500" />
                </motion.div>
                <div className="text-sm text-neutral-400 animate-pulse">Drafting the perfect email...</div>
              </div>
            )}

            {!isGenerating && !aiOutput && !rawText && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-neutral-500">
                <Send className="h-8 w-8 opacity-20" />
                <p className="text-sm">Select a lead and generate an email to see results.</p>
              </div>
            )}

            {(aiOutput || rawText) && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6 relative"
              >
                {/* Subject Line */}
                <div>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Subject</h3>
                  <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-white font-medium">
                    {aiOutput?.subjectLine || <span className="animate-pulse">Writing...</span>}
                  </div>
                </div>

                {/* Email Body */}
                <div>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2 flex justify-between">
                    <span>Email Body</span>
                    {charCount > 0 && <span className="text-neutral-600 lowercase font-normal">{charCount} chars</span>}
                  </h3>
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-sm text-neutral-200 whitespace-pre-wrap leading-relaxed min-h-[150px]">
                    {aiOutput?.emailBody || (rawText ? <span className="opacity-70">{rawText}</span> : <span className="animate-pulse">Writing...</span>)}
                  </div>
                </div>

                {/* Follow-up */}
                {aiOutput?.followUpEmail && (
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Suggested Follow-up</h3>
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-sm text-neutral-300 whitespace-pre-wrap leading-relaxed opacity-80 border-dashed">
                      {aiOutput.followUpEmail}
                    </div>
                  </div>
                )}

                {/* CTAs */}
                {aiOutput?.ctaSuggestions && aiOutput.ctaSuggestions.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">CTA Suggestions</h3>
                    <div className="space-y-2">
                      {aiOutput.ctaSuggestions.map((cta, i) => (
                        <div key={i} className="flex gap-2 items-start text-sm text-neutral-400 bg-white/5 p-2 rounded-lg border border-white/5">
                          <ChevronRight className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                          <span>{cta}</span>
                        </div>
                      ))}
                    </div>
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
