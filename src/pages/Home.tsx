import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Logo } from '../components/Logo';
import { motion } from 'motion/react';
import { 
  Users, Calendar, Mail, DollarSign, ArrowUpRight, Play, 
  Search, Bell, LayoutDashboard, MessageSquare, Settings, 
  Sparkles, CheckCircle2, TrendingUp, Building2, ChevronDown 
} from 'lucide-react';

import { Features } from '../components/Features';
import { HowItWorks } from '../components/HowItWorks';
import { SocialProof } from '../components/SocialProof';
import { Testimonials } from '../components/Testimonials';
import { Pricing } from '../components/Pricing';
import { FAQ } from '../components/FAQ';
import { CTA } from '../components/CTA';
import { Footer } from '../components/Footer';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-brand-dark relative selection:bg-blue-500/30 font-sans overflow-x-hidden">
      <Navbar />
      
      {/* Animated Aurora Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Soft Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        {/* Glowing Orbs */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-[15%] top-[-10%] h-[40rem] w-[40rem] rounded-full bg-blue-600/30 blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute right-[5%] top-[5%] h-[35rem] w-[35rem] rounded-full bg-violet-600/30 blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute left-[40%] top-[20%] h-[30rem] w-[50rem] rounded-full bg-indigo-600/20 blur-[100px]" 
        />
        {/* Soft Particles */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8Y2lyY2xlIGN4PSIyIiBjeT0iMiIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPgo8L3N2Zz4=')] opacity-50" />
      </div>

      <main className="flex flex-1 flex-col items-center p-6 lg:p-8 pt-32 lg:pt-60 pb-32 w-full relative z-10">
        <div className="mx-auto max-w-[90rem] w-full">
          <div className="grid lg:grid-cols-12 gap-16 lg:gap-24 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left z-20">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-neutral-300 backdrop-blur-md mb-10 shadow-[0_0_20px_rgba(255,255,255,0.05)]"
              >
                <span className="flex h-2 w-2 rounded-full bg-blue-500 mr-2 shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse"></span>
                <span className="font-medium">CloserAI 2.0 is now live</span>
                <div className="ml-2 h-4 w-[1px] bg-white/20"></div>
                <span className="ml-2 text-blue-400 font-medium cursor-pointer hover:text-blue-300 transition-colors">Read announcement &rarr;</span>
              </motion.div>
              
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="text-6xl sm:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] font-bold tracking-tighter text-white mb-8 leading-[1.02] drop-shadow-2xl"
              >
                Hire an AI Sales <br className="hidden lg:block" />
                Employee That <br className="hidden lg:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 animate-gradient-x">Works 24/7</span>
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="text-xl sm:text-2xl text-neutral-400 mb-12 max-w-2xl font-light leading-relaxed"
              >
                CloserAI helps marketing agencies generate leads, write personalized outreach, manage follow-ups, and book more meetings using AI.
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto mb-16"
              >
                <div className="relative group">
                  <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-600 opacity-70 blur-lg group-hover:opacity-100 transition duration-500 group-hover:duration-200"></div>
                  <Link to="/signup" className="relative w-full sm:w-auto rounded-full bg-white px-10 py-5 text-lg font-semibold text-black transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    Start Free Trial
                  </Link>
                </div>
                <button className="w-full sm:w-auto rounded-full bg-neutral-900/40 backdrop-blur-xl border border-neutral-700/50 px-10 py-5 text-lg font-medium text-white transition-all hover:bg-neutral-800/60 hover:border-neutral-500 flex items-center justify-center gap-2 group shadow-xl">
                  <Play className="w-5 h-5 text-neutral-400 group-hover:text-white transition-colors" />
                  Book Demo
                </button>
              </motion.div>

              {/* Floating Badges */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.6 }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-sm text-neutral-400 font-medium"
              >
                <div className="flex items-center gap-2 bg-white/5 border border-white/5 rounded-full px-4 py-2 backdrop-blur-md shadow-lg shadow-black/20">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <span>AI Powered</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/5 rounded-full px-4 py-2 backdrop-blur-md shadow-lg shadow-black/20">
                  <Building2 className="w-4 h-4 text-blue-400" />
                  <span>Trusted by 500+ Agencies</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/5 rounded-full px-4 py-2 backdrop-blur-md shadow-lg shadow-black/20">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>98% Satisfaction</span>
                </div>
              </motion.div>
            </div>

            {/* Right Mockup (Enterprise Dashboard) */}
            <div className="lg:col-span-7 relative w-full perspective-[2000px] mt-10 lg:mt-0 z-20">
              <motion.div
                initial={{ opacity: 0, rotateY: 10, rotateX: 5, z: -50, scale: 0.95 }}
                animate={{ opacity: 1, rotateY: 0, rotateX: 0, z: 0, scale: 1 }}
                transition={{ duration: 1.2, delay: 0.2, type: 'spring', damping: 25, stiffness: 100 }}
                className="relative rounded-[2rem] border border-white/10 bg-[#0A0A0A]/80 backdrop-blur-3xl shadow-[0_0_120px_rgba(59,130,246,0.2)] overflow-hidden flex ring-1 ring-white/5"
              >
                
                {/* Sidebar */}
                <div className="w-64 border-r border-white/5 bg-white/[0.02] flex-col hidden md:flex">
                  <div className="h-16 flex items-center px-6 border-b border-white/5">
                    <Logo className="scale-90 origin-left" />
                  </div>
                  <div className="flex-1 py-6 px-4 space-y-1">
                    <div className="px-3 py-2 bg-blue-500/10 text-blue-400 rounded-xl flex items-center gap-3 text-sm font-medium">
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </div>
                    <div className="px-3 py-2 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors">
                      <Users className="w-4 h-4" /> Leads
                    </div>
                    <div className="px-3 py-2 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors">
                      <MessageSquare className="w-4 h-4" /> Outreach
                    </div>
                    <div className="px-3 py-2 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors flex-1 justify-between">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4" /> Meetings
                      </div>
                      <span className="bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded-md">3</span>
                    </div>
                  </div>
                  <div className="p-4 border-t border-white/5">
                    <div className="px-3 py-2 text-neutral-400 hover:text-white hover:bg-white/5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors">
                      <Settings className="w-4 h-4" /> Settings
                    </div>
                  </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col min-w-0">
                  {/* Topbar */}
                  <div className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-white/[0.01]">
                    <div className="flex items-center bg-white/5 border border-white/5 rounded-full px-4 py-1.5 w-64">
                      <Search className="w-4 h-4 text-neutral-500 mr-2" />
                      <input type="text" placeholder="Search leads..." className="bg-transparent border-none outline-none text-sm text-neutral-300 w-full placeholder:text-neutral-600" disabled />
                    </div>
                    <div className="flex items-center gap-4">
                      <button className="text-neutral-400 hover:text-white transition-colors">
                        <Bell className="w-5 h-5" />
                      </button>
                      <div className="flex items-center gap-2 pl-4 border-l border-white/10">
                        <img src="https://ui-avatars.com/api/?name=Alex&background=3b82f6&color=fff" alt="User" className="w-8 h-8 rounded-full border border-white/10" />
                        <ChevronDown className="w-4 h-4 text-neutral-500" />
                      </div>
                    </div>
                  </div>

                  {/* Dashboard Content */}
                  <div className="p-8 overflow-hidden flex-1">
                    <div className="flex items-center justify-between mb-8">
                      <h2 className="text-2xl font-semibold text-white tracking-tight">Overview</h2>
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm font-medium text-neutral-300 hover:bg-white/10 transition-colors cursor-pointer">
                        Last 30 Days <ChevronDown className="w-4 h-4 text-neutral-500 ml-1" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                      {/* Metric 1 */}
                      <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent p-5 flex flex-col gap-4 group hover:border-white/10 transition-colors shadow-lg shadow-black/20">
                        <div className="flex items-center justify-between">
                          <div className="text-neutral-400 text-sm font-medium">Qualified Leads</div>
                          <div className="p-2 bg-blue-500/10 rounded-lg">
                            <Users className="w-4 h-4 text-blue-400 opacity-80" />
                          </div>
                        </div>
                        <div className="flex items-end justify-between">
                          <div className="text-3xl font-bold text-white tracking-tight">2,491</div>
                          <span className="text-xs font-medium text-emerald-400 flex items-center bg-emerald-400/10 px-2 py-1 rounded-md text-emerald-400/80">
                            +12%
                          </span>
                        </div>
                      </div>
                      
                      {/* Metric 2 */}
                      <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent p-5 flex flex-col gap-4 group hover:border-white/10 transition-colors shadow-lg shadow-black/20">
                        <div className="flex items-center justify-between">
                          <div className="text-neutral-400 text-sm font-medium">Meetings</div>
                          <div className="p-2 bg-violet-500/10 rounded-lg">
                            <Calendar className="w-4 h-4 text-violet-400 opacity-80" />
                          </div>
                        </div>
                        <div className="flex items-end justify-between">
                          <div className="text-3xl font-bold text-white tracking-tight">184</div>
                          <span className="text-xs font-medium text-emerald-400 flex items-center bg-emerald-400/10 px-2 py-1 rounded-md text-emerald-400/80">
                            +8%
                          </span>
                        </div>
                      </div>

                      {/* Metric 3 */}
                      <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent p-5 flex flex-col gap-4 group hover:border-white/10 transition-colors shadow-lg shadow-black/20">
                        <div className="flex items-center justify-between">
                          <div className="text-neutral-400 text-sm font-medium">Conversion</div>
                          <div className="p-2 bg-emerald-500/10 rounded-lg">
                            <TrendingUp className="w-4 h-4 text-emerald-400 opacity-80" />
                          </div>
                        </div>
                        <div className="flex items-end justify-between">
                          <div className="text-3xl font-bold text-white tracking-tight">4.2%</div>
                          <span className="text-xs font-medium text-emerald-400 flex items-center bg-emerald-400/10 px-2 py-1 rounded-md text-emerald-400/80">
                            +1.1%
                          </span>
                        </div>
                      </div>

                      {/* Metric 4 */}
                      <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent p-5 flex flex-col gap-4 group hover:border-white/10 transition-colors shadow-lg shadow-black/20">
                        <div className="flex items-center justify-between">
                          <div className="text-neutral-400 text-sm font-medium">Pipeline Value</div>
                          <div className="p-2 bg-pink-500/10 rounded-lg">
                            <DollarSign className="w-4 h-4 text-pink-400 opacity-80" />
                          </div>
                        </div>
                        <div className="flex items-end justify-between">
                          <div className="text-3xl font-bold text-white tracking-tight">$1.2M</div>
                          <span className="text-xs font-medium text-emerald-400 flex items-center bg-emerald-400/10 px-2 py-1 rounded-md text-emerald-400/80">
                            +24%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 h-[22rem]">
                      {/* Main Chart */}
                      <div className="col-span-12 xl:col-span-7 rounded-2xl border border-white/5 bg-white/[0.02] p-6 relative overflow-hidden flex flex-col shadow-lg shadow-black/20">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <div className="text-lg font-medium text-white tracking-tight">Revenue Analytics</div>
                            <div className="text-sm text-neutral-400 mt-1">Monthly projected recurring revenue</div>
                          </div>
                          <div className="flex gap-4">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                              <span className="text-xs font-medium text-neutral-300">Outbound</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                              <span className="text-xs font-medium text-neutral-300">Inbound</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 relative mt-4">
                          {/* Grid lines */}
                          <div className="absolute inset-0 flex flex-col justify-between opacity-10">
                            <div className="w-full h-px bg-white"></div>
                            <div className="w-full h-px bg-white"></div>
                            <div className="w-full h-px bg-white"></div>
                            <div className="w-full h-px bg-white"></div>
                          </div>
                          <svg className="absolute bottom-0 left-0 w-full h-[120%]" preserveAspectRatio="none" viewBox="0 0 100 100">
                            {/* Area 1 (Violet) */}
                            <path d="M0,100 L0,70 Q20,80 40,50 T70,55 T100,20 L100,100 Z" fill="url(#chart-fill-2)" opacity="0.4" />
                            <path d="M0,70 Q20,80 40,50 T70,55 T100,20" fill="none" stroke="url(#chart-stroke-2)" strokeWidth="2.5" className="drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                            
                            {/* Area 2 (Blue) */}
                            <path d="M0,100 L0,50 Q20,60 40,30 T70,40 T100,10 L100,100 Z" fill="url(#chart-fill-1)" opacity="0.5" />
                            <path d="M0,50 Q20,60 40,30 T70,40 T100,10" fill="none" stroke="url(#chart-stroke-1)" strokeWidth="2.5" className="drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                            
                            {/* Data points Blue */}
                            <circle cx="40" cy="30" r="2.5" fill="#0A0A0A" stroke="#3b82f6" strokeWidth="1.5" className="drop-shadow-[0_0_4px_rgba(59,130,246,1)]" />
                            <circle cx="70" cy="40" r="2.5" fill="#0A0A0A" stroke="#3b82f6" strokeWidth="1.5" className="drop-shadow-[0_0_4px_rgba(59,130,246,1)]" />
                            <circle cx="100" cy="10" r="2.5" fill="#0A0A0A" stroke="#3b82f6" strokeWidth="1.5" className="drop-shadow-[0_0_4px_rgba(59,130,246,1)]" />
                            
                            <defs>
                              <linearGradient id="chart-fill-1" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                              </linearGradient>
                              <linearGradient id="chart-stroke-1" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#60a5fa" />
                                <stop offset="100%" stopColor="#3b82f6" />
                              </linearGradient>
                              
                              <linearGradient id="chart-fill-2" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
                                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                              </linearGradient>
                              <linearGradient id="chart-stroke-2" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#a855f7" />
                                <stop offset="100%" stopColor="#8b5cf6" />
                              </linearGradient>
                            </defs>
                          </svg>
                        </div>
                      </div>

                      {/* AI Assistant Widget & Recent Leads */}
                      <div className="col-span-12 xl:col-span-5 flex flex-col gap-6">
                        {/* AI Assistant */}
                        <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-blue-500/10 via-violet-500/5 to-transparent p-6 relative overflow-hidden flex flex-col shadow-lg shadow-black/20 flex-1">
                          <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Sparkles className="w-24 h-24 text-blue-400" />
                          </div>
                          <div className="flex items-center gap-3 mb-5">
                            <div className="p-2 bg-blue-500/20 rounded-lg">
                              <Sparkles className="w-5 h-5 text-blue-400" />
                            </div>
                            <div className="text-lg font-medium text-white tracking-tight">AI Assistant</div>
                          </div>
                          <div className="space-y-3 flex-1 z-10">
                            <div className="bg-[#050505]/80 backdrop-blur-xl rounded-xl p-4 border border-white/5 shadow-premium">
                              <p className="text-sm text-neutral-300 leading-relaxed">
                                I've identified <strong>14 high-intent leads</strong> from yesterday's campaign. Shall I draft personalized follow-ups?
                              </p>
                              <div className="flex gap-2 mt-3">
                                <button className="px-3 py-1.5 bg-white text-black text-xs font-semibold rounded-lg hover:bg-neutral-200 transition-colors">Draft emails</button>
                                <button className="px-3 py-1.5 bg-white/10 text-white text-xs font-medium rounded-lg hover:bg-white/20 transition-colors">Ignore</button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Recent Leads */}
                        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 relative flex flex-col shadow-lg shadow-black/20 flex-1">
                          <div className="text-sm font-medium text-white mb-4">Recent Qualified Leads</div>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <img src="https://ui-avatars.com/api/?name=David+M&background=10b981&color=fff" alt="User" className="w-8 h-8 rounded-full" />
                                <div>
                                  <div className="text-sm font-medium text-white">David Miller</div>
                                  <div className="text-xs text-neutral-400">VP of Sales at TechFlow</div>
                                </div>
                              </div>
                              <div className="text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-md border border-emerald-400/20">Hot Lead</div>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <img src="https://ui-avatars.com/api/?name=Sarah+J&background=f43f5e&color=fff" alt="User" className="w-8 h-8 rounded-full" />
                                <div>
                                  <div className="text-sm font-medium text-white">Sarah Jenkins</div>
                                  <div className="text-xs text-neutral-400">CMO at Acme Corp</div>
                                </div>
                              </div>
                              <div className="text-xs font-medium text-blue-400 bg-blue-400/10 px-2 py-1 rounded-md border border-blue-400/20">Meeting Set</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                  </div>
                </div>

                {/* Floating Notification */}
                <motion.div
                  animate={{ y: [-4, 4, -4] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -right-8 top-40 bg-[#0A0A0A] border border-white/10 rounded-2xl p-5 shadow-2xl shadow-blue-500/10 backdrop-blur-3xl hidden xl:flex items-center gap-4 z-30"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center shadow-inner">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-base font-semibold text-white">New Meeting Booked</div>
                    <div className="text-sm text-neutral-400">Sarah Jenks &middot; Acme Corp</div>
                    <div className="text-xs text-emerald-400 mt-1 font-medium flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> +$45k potential ARR
                    </div>
                  </div>
                </motion.div>
                
              </motion.div>
            </div>
            
          </div>
        </div>
      </main>
      
      <Features />
      <HowItWorks />
      <SocialProof />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}

