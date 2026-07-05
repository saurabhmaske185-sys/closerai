import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, MessageSquare, Settings, Bell, Search, Menu, X, LogOut, Sparkles, TrendingUp, Brain, CreditCard } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Leads', href: '/leads', icon: Users },
  { name: 'Lead Intelligence', href: '/dashboard/lead-intelligence', icon: Brain },
  { name: 'AI Employee', href: '/dashboard/ai-sales-employee', icon: Sparkles },
  { name: 'Campaigns', href: '/dashboard/campaigns', icon: MessageSquare },
  { name: 'Billing', href: '/dashboard/billing', icon: CreditCard },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { currentUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-50 bg-[#0A0A0A]/80 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-[#0F0F0F] border-r border-white/5 flex flex-col px-6 pb-4 lg:hidden"
            >
              <div className="flex h-16 shrink-0 items-center justify-between">
                <Link to="/" onClick={() => setSidebarOpen(false)}>
                  <Logo className="scale-90 origin-left" />
                </Link>
                <button
                  type="button"
                  className="-m-2.5 p-2.5 text-neutral-400 hover:text-white"
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="sr-only">Close sidebar</span>
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              <nav className="flex flex-1 flex-col overflow-y-auto mt-4">
                <ul role="list" className="flex flex-1 flex-col gap-y-7">
                  <li>
                    <ul role="list" className="-mx-2 space-y-1">
                      {navigation.map((item) => {
                        const isActive = location.pathname === item.href;
                        return (
                          <li key={item.name}>
                            <Link
                              to={item.href}
                              onClick={() => setSidebarOpen(false)}
                              className={cn(
                                isActive
                                  ? 'bg-blue-500/10 text-blue-400'
                                  : 'text-neutral-400 hover:text-white hover:bg-white/5',
                                'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-medium transition-colors'
                              )}
                            >
                              <item.icon
                                className={cn(
                                  isActive ? 'text-blue-400' : 'text-neutral-400 group-hover:text-white',
                                  'h-5 w-5 shrink-0 transition-colors'
                                )}
                                aria-hidden="true"
                              />
                              {item.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                  <li className="mt-auto">
                    <div className="rounded-xl bg-white/5 p-4 border border-white/10 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 -mr-4 -mt-4 opacity-50 blur-2xl">
                        <div className="h-16 w-16 rounded-full bg-blue-500/30" />
                      </div>
                      <h3 className="text-sm font-semibold text-white">Upgrade to Pro</h3>
                      <p className="mt-1 text-xs leading-5 text-neutral-400">
                        Get more AI Agents and unlimited emails.
                      </p>
                      <Link to="/dashboard/billing" className="mt-3 inline-block text-xs font-semibold text-blue-400 hover:text-blue-300">
                        View plans &rarr;
                      </Link>
                    </div>
                  </li>
                </ul>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Sidebar for desktop */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-white/5 bg-[#0F0F0F] px-6 pb-4">
          <div className="flex h-16 shrink-0 items-center">
            <Link to="/">
              <Logo className="scale-90 origin-left" />
            </Link>
          </div>
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navigation.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                      <li key={item.name}>
                        <Link
                          to={item.href}
                          className={cn(
                            isActive
                              ? 'bg-blue-500/10 text-blue-400'
                              : 'text-neutral-400 hover:text-white hover:bg-white/5',
                            'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-medium transition-colors'
                          )}
                        >
                          <item.icon
                            className={cn(
                              isActive ? 'text-blue-400' : 'text-neutral-400 group-hover:text-white',
                              'h-5 w-5 shrink-0 transition-colors'
                            )}
                            aria-hidden="true"
                          />
                          {item.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
              <li className="mt-auto">
                <div className="rounded-xl bg-white/5 p-4 border border-white/10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 -mr-4 -mt-4 opacity-50 blur-2xl">
                    <div className="h-16 w-16 rounded-full bg-blue-500/30" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">Upgrade to Pro</h3>
                  <p className="mt-1 text-xs leading-5 text-neutral-400">
                    Get more AI Agents and unlimited emails.
                  </p>
                  <Link to="/dashboard/billing" className="mt-3 inline-block text-xs font-semibold text-blue-400 hover:text-blue-300">
                    View plans &rarr;
                  </Link>
                </div>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Header */}
      <div className="lg:pl-72 flex flex-col min-h-screen">
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-xl px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button 
            type="button" 
            className="-m-2.5 p-2.5 text-neutral-400 lg:hidden hover:text-white"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>

          {/* Separator */}
          <div className="h-6 w-px bg-white/10 lg:hidden" aria-hidden="true" />

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 items-center justify-between lg:justify-end">
            <div className="relative w-full max-w-sm hidden sm:block">
              <Search className="pointer-events-none absolute inset-y-0 left-3 h-full w-4 text-neutral-500" aria-hidden="true" />
              <input
                id="search-field"
                className="block h-9 w-full rounded-full border-0 bg-white/5 py-0 pl-10 pr-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm transition-colors hover:bg-white/10"
                placeholder="Search leads, campaigns..."
                type="search"
                name="search"
              />
            </div>
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <button type="button" className="-m-2.5 p-2.5 text-neutral-400 hover:text-white transition-colors relative">
                <span className="sr-only">View notifications</span>
                <Bell className="h-5 w-5" aria-hidden="true" />
                <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-[#0A0A0A]" />
              </button>

              {/* Separator */}
              <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-white/10" aria-hidden="true" />

              <div className="flex items-center gap-x-4">
                <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-violet-500 flex items-center justify-center text-sm font-semibold text-white shadow-inner">
                  {currentUser?.email?.[0].toUpperCase() || 'U'}
                </div>
                <div className="hidden sm:block text-sm font-medium leading-6 text-white truncate max-w-[120px]">
                  {currentUser?.displayName || currentUser?.email || 'User'}
                </div>
                <button 
                  onClick={handleLogout}
                  className="ml-2 text-neutral-400 hover:text-white transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <main className="flex-1 py-8">
          <div className="px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
