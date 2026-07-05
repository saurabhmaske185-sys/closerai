import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { motion } from 'motion/react';
import { Users, Mail, MousePointerClick, Calendar, TrendingUp, Sparkles, Plus, MoreHorizontal, Search } from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../context/LeadsContext';
import { Link } from 'react-router-dom';
import { Lead } from '../types';
import { guestStorage } from '../lib/guestStorage';

export default function Dashboard() {
  const { currentUser, isGuest } = useAuth();
  const { leads, isLoading: isLoadingLeads } = useLeads();
  const [emailsSent, setEmailsSent] = useState(0);
  const [manualEmailsSent, setManualEmailsSent] = useState(0);
  const [campaignEmailsSent, setCampaignEmailsSent] = useState(0);
  const [isLoadingEmails, setIsLoadingEmails] = useState(true);

  const [activeCampaigns, setActiveCampaigns] = useState(0);
  const [avgReplyRate, setAvgReplyRate] = useState(0);

  const recentLeads = leads.slice(0, 5) as Lead[];
  const totalLeads = leads.length;
  const isLoading = isLoadingLeads || isLoadingEmails;

  useEffect(() => {
    if (isGuest) {
      const loadGuestDashboard = () => {
        const guestEmails = guestStorage.getEmails();
        setManualEmailsSent(guestEmails.length);

        const guestCampaigns = guestStorage.getCampaigns();
        let sent = 0;
        let active = 0;
        let totalReplyRate = 0;
        let campaignsWithReplyRate = 0;

        guestCampaigns.forEach((campaign) => {
          if (campaign.status === 'active') active++;
          if (campaign.analytics?.emailsGenerated) {
            sent += campaign.analytics.emailsGenerated;
          }
          if (campaign.analytics?.estimatedReplyRate) {
            totalReplyRate += campaign.analytics.estimatedReplyRate;
            campaignsWithReplyRate++;
          }
        });

        setCampaignEmailsSent(sent);
        setActiveCampaigns(active);
        setAvgReplyRate(campaignsWithReplyRate > 0 ? Math.round(totalReplyRate / campaignsWithReplyRate) : 0);
        setIsLoadingEmails(false);
      };

      loadGuestDashboard();
      window.addEventListener('storage_guest_campaigns', loadGuestDashboard);
      window.addEventListener('storage_guest_emails', loadGuestDashboard);
      return () => {
        window.removeEventListener('storage_guest_campaigns', loadGuestDashboard);
        window.removeEventListener('storage_guest_emails', loadGuestDashboard);
      };
    }

    if (!currentUser?.uid || !db) return;

    const emailsQuery = query(
      collection(db, 'email_history'),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribeEmails = onSnapshot(emailsQuery, (snapshot) => {
      let sent = snapshot.size; // Emails generated manually
      setManualEmailsSent(sent);
      setIsLoadingEmails(false);
    });

    const campaignsQuery = query(
      collection(db, 'campaigns'),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribeCampaigns = onSnapshot(campaignsQuery, (snapshot) => {
      let sent = 0;
      let active = 0;
      let totalReplyRate = 0;
      let campaignsWithReplyRate = 0;
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.status === 'active') active++;
        if (data.analytics?.emailsGenerated) {
          sent += data.analytics.emailsGenerated;
        }
        if (data.analytics?.estimatedReplyRate) {
          totalReplyRate += data.analytics.estimatedReplyRate;
          campaignsWithReplyRate++;
        }
      });
      
      setCampaignEmailsSent(sent);
      setActiveCampaigns(active);
      setAvgReplyRate(campaignsWithReplyRate > 0 ? Math.round(totalReplyRate / campaignsWithReplyRate) : 0);
    });

    return () => {
      unsubscribeEmails();
      unsubscribeCampaigns();
    };
  }, [currentUser, isGuest]);

  const stats = [
    { name: 'Total Leads Found', value: totalLeads.toString(), change: '', changeType: 'neutral', icon: Users },
    { name: 'Emails Generated', value: (manualEmailsSent + campaignEmailsSent).toString(), change: '', changeType: 'neutral', icon: Mail },
    { name: 'Active Campaigns', value: activeCampaigns.toString(), change: '', changeType: 'neutral', icon: Sparkles },
    { name: 'Average Est. Reply Rate', value: `${avgReplyRate}%`, change: '', changeType: 'neutral', icon: MousePointerClick },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold leading-7 text-white sm:truncate sm:text-3xl sm:tracking-tight">
            Overview
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Welcome back! Here's what your AI Sales Employee has been up to.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="relative overflow-hidden rounded-2xl bg-white/[0.02] p-6 border border-white/10 ring-1 ring-white/5 shadow-sm"
            >
              <div className="absolute top-0 right-0 p-4 opacity-50 blur-xl">
                <div className="h-16 w-16 rounded-full bg-blue-500/20" />
              </div>
              <dt>
                <div className="absolute rounded-lg bg-white/5 p-3 border border-white/10">
                  <stat.icon className="h-5 w-5 text-neutral-300" aria-hidden="true" />
                </div>
                <p className="ml-16 truncate text-sm font-medium text-neutral-400">{stat.name}</p>
              </dt>
              <dd className="ml-16 flex items-baseline pb-1 sm:pb-2">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p
                  className={`ml-2 flex items-baseline text-sm font-semibold ${
                    stat.changeType === 'positive' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {stat.change}
                </p>
              </dd>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Leads Table Area */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold leading-6 text-white">Recent Leads</h3>
              <Link to="/leads" className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10 transition-colors border border-white/10">
                <Plus className="h-4 w-4" />
                View All Leads
              </Link>
            </div>
            
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] shadow-sm ring-1 ring-white/5">
              <table className="min-w-full divide-y divide-white/5">
                <thead className="bg-white/[0.02]">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-xs font-medium text-neutral-400 sm:pl-6">Contact</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-medium text-neutral-400">Company</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-medium text-neutral-400">Status</th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 bg-transparent">
                  {isLoading ? (
                    [1, 2, 3].map((item) => (
                      <tr key={item} className="hover:bg-white/[0.02] transition-colors">
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-white/5 animate-pulse" />
                            <div className="ml-4 space-y-2">
                              <div className="h-3 w-24 rounded bg-white/10 animate-pulse" />
                              <div className="h-3 w-32 rounded bg-white/5 animate-pulse" />
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4">
                          <div className="h-3 w-20 rounded bg-white/5 animate-pulse" />
                        </td>
                        <td className="whitespace-nowrap px-3 py-4">
                          <div className="h-5 w-16 rounded-full bg-white/5 animate-pulse" />
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right sm:pr-6">
                          <div className="h-5 w-5 bg-white/5 rounded animate-pulse inline-block" />
                        </td>
                      </tr>
                    ))
                  ) : recentLeads.length > 0 ? (
                    recentLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-sm">
                              {lead.contactName ? lead.contactName.charAt(0).toUpperCase() : '?'}
                            </div>
                            <div className="ml-4">
                              <div className="font-medium text-white">{lead.contactName || 'No Name'}</div>
                              <div className="text-sm text-neutral-400">{lead.email || 'No Email'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-neutral-300">
                          {lead.company || 'Unknown'}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4">
                          <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                            lead.status === 'Won' ? 'bg-emerald-400/10 text-emerald-400 ring-emerald-400/20' :
                            lead.status === 'Lost' ? 'bg-red-400/10 text-red-400 ring-red-400/20' :
                            'bg-blue-400/10 text-blue-400 ring-blue-400/20'
                          }`}>
                            {lead.status}
                          </span>
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right sm:pr-6">
                          <Link to="/leads" className="text-neutral-500 hover:text-white transition-colors">
                            <MoreHorizontal className="h-5 w-5" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : null}
                </tbody>
              </table>
              {!isLoading && recentLeads.length === 0 && (
                <div className="p-8 text-center border-t border-white/5">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/5 border border-white/10 mb-4">
                    <Users className="h-6 w-6 text-neutral-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">No active leads</h3>
                  <p className="mt-1 text-sm text-neutral-400">Let AI find your perfect prospects.</p>
                  <Link to="/leads" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors">
                    <Plus className="h-4 w-4" />
                    Add Lead Manually
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* AI Assistant Sidebar */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold leading-6 text-white">AI Assistant</h3>
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-sm ring-1 ring-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-40 blur-2xl pointer-events-none">
                <div className="h-32 w-32 rounded-full bg-gradient-to-br from-blue-500 to-violet-500" />
              </div>
              
              <div className="relative z-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 mb-6 group cursor-pointer hover:bg-white/10 transition-colors">
                  <Sparkles className="h-6 w-6 text-blue-400 group-hover:animate-pulse" />
                </div>
                
                <h4 className="text-base font-semibold text-white mb-2">Suggested Actions</h4>
                <div className="space-y-3">
                  {recentLeads.length > 0 ? (
                    recentLeads.slice(0, 3).map((lead, i) => (
                      <Link to={`/dashboard/ai-sales-employee?leadId=${lead.id}`} key={i} className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm text-neutral-300 font-light flex items-center justify-between group">
                        <span>Draft follow-up for {lead.company || lead.contactName || 'Lead'}</span>
                        <TrendingUp className="h-4 w-4 text-neutral-500 group-hover:text-blue-400 transition-colors" />
                      </Link>
                    ))
                  ) : (
                    <Link to="/leads" className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm text-neutral-300 font-light flex items-center justify-between group">
                      <span>Add your first lead to get AI suggestions</span>
                      <TrendingUp className="h-4 w-4 text-neutral-500 group-hover:text-blue-400 transition-colors" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
