import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { motion } from 'motion/react';
import { CreditCard, Zap, Check, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

const plans = [
  {
    name: 'Starter',
    id: 'price_1StarterXXX', // replace with real ID in production
    priceMonthly: '$99',
    description: 'Perfect for solo founders and small teams.',
    features: ['500 AI generations/month', '1 team member', 'Basic Analytics', 'Email Support'],
    limit: 500,
  },
  {
    name: 'Growth',
    id: 'price_1GrowthXXX',
    priceMonthly: '$299',
    description: 'Ideal for growing agencies and startups.',
    features: [
      '5,000 AI generations/month',
      '5 team members',
      'Advanced Analytics',
      'CRM Integration',
      'Priority Support',
    ],
    limit: 5000,
    mostPopular: true,
  },
  {
    name: 'Business',
    id: 'price_1BusinessXXX',
    priceMonthly: '$999',
    description: 'For established sales teams scaling outbound.',
    features: [
      'Unlimited AI generations',
      '25 team members',
      'Custom Workflows',
      'API Access',
      'Dedicated Account Manager',
    ],
    limit: Infinity,
  }
];

export default function Billing() {
  const { currentUser, userProfile } = useAuth();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  
  const handleCheckout = async (planId: string) => {
    if (!currentUser) return;
    setIsLoading(planId);
    try {
      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          planId, 
          userId: currentUser.uid,
          customerEmail: currentUser.email
        })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Checkout failed');
      }
    } catch (err) {
      console.error(err);
      alert('Checkout failed');
    } finally {
      setIsLoading(null);
    }
  };

  const handleManageBilling = async () => {
    if (!userProfile?.stripeCustomerId) {
      alert("No Stripe customer ID found.");
      return;
    }
    setIsLoading('portal');
    try {
      const res = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          customerId: userProfile.stripeCustomerId
        })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Failed to open billing portal');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to open billing portal');
    } finally {
      setIsLoading(null);
    }
  };

  const currentPlan = plans.find(p => p.id === userProfile?.planId) || { name: 'Free', limit: 0 };
  const generationsUsed = userProfile?.aiGenerationsUsed || 0;
  const generationLimit = currentPlan.limit;
  const usagePercentage = generationLimit > 0 ? Math.min((generationsUsed / generationLimit) * 100, 100) : (currentPlan.name === 'Business' ? 0 : 100);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-blue-500" />
            Billing & Subscription
          </h1>
          <p className="mt-2 text-neutral-400">Manage your subscription, billing details, and view usage.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Current Plan Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1 bg-[#111111] border border-white/5 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Zap className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-400">Current Plan</h3>
                <p className="text-lg font-semibold text-white">{currentPlan.name}</p>
              </div>
            </div>

            {userProfile?.stripeSubscriptionId ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral-400">Status</span>
                  <span className={cn(
                    "px-2 py-1 rounded-full text-xs font-medium",
                    userProfile?.planStatus === 'active' || userProfile?.planStatus === 'trialing' 
                      ? "bg-green-500/10 text-green-400"
                      : "bg-red-500/10 text-red-400"
                  )}>
                    {userProfile?.planStatus?.toUpperCase()}
                  </span>
                </div>
                {userProfile.cancelAtPeriodEnd && (
                  <div className="bg-orange-500/10 border border-orange-500/20 text-orange-400 p-3 rounded-lg text-xs flex gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <p>Your subscription will cancel at the end of the current billing period.</p>
                  </div>
                )}
                <button
                  onClick={handleManageBilling}
                  disabled={isLoading === 'portal'}
                  className="w-full mt-4 flex justify-center items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {isLoading === 'portal' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Manage Billing'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-neutral-400">You are currently on the free tier. Upgrade to unlock AI features.</p>
              </div>
            )}
          </motion.div>

          {/* Usage Tracker */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 bg-[#111111] border border-white/5 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-white">Monthly AI Usage</h3>
              <span className="text-sm text-neutral-400">Resets on next billing cycle</span>
            </div>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-neutral-300">Generations</span>
                  <span className="text-white font-medium">
                    {generationsUsed.toLocaleString()} / {generationLimit === Infinity ? 'Unlimited' : generationLimit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      usagePercentage > 90 ? "bg-red-500" : usagePercentage > 75 ? "bg-orange-500" : "bg-blue-500"
                    )}
                    style={{ width: `${usagePercentage}%` }}
                  />
                </div>
                {usagePercentage >= 100 && currentPlan.name !== 'Business' && (
                  <p className="text-xs text-red-400 mt-2">You have reached your monthly generation limit. Please upgrade your plan.</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Pricing Tiers */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-6">Upgrade Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + (index * 0.1) }}
                className={cn(
                  "relative bg-[#111111] border rounded-2xl p-6 flex flex-col transition-all duration-300",
                  plan.mostPopular ? "border-blue-500/50 shadow-premium-hover scale-[1.02] z-10" : "border-white/5",
                  userProfile?.planId === plan.id ? "ring-2 ring-green-500/50 bg-green-500/5" : ""
                )}
              >
                {plan.mostPopular && (
                  <div className="absolute -top-3 left-0 right-0 mx-auto w-fit bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                
                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-sm text-neutral-400 mb-4 h-10">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">{plan.priceMonthly}</span>
                  <span className="text-neutral-500 text-sm">/mo</span>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-neutral-300">
                      <Check className="h-5 w-5 text-blue-500 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleCheckout(plan.id)}
                  disabled={isLoading !== null || userProfile?.planId === plan.id}
                  className={cn(
                    "w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2",
                    userProfile?.planId === plan.id 
                      ? "bg-green-500/10 text-green-400 cursor-default"
                      : plan.mostPopular
                        ? "bg-blue-600 text-white hover:bg-blue-500"
                        : "bg-white/5 text-white hover:bg-white/10 border border-white/10"
                  )}
                >
                  {isLoading === plan.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : userProfile?.planId === plan.id ? (
                    'Current Plan'
                  ) : (
                    'Upgrade'
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
