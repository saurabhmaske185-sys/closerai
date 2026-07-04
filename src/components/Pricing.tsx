import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { cn } from '../lib/utils';

const tiers = [
  {
    name: 'Starter',
    id: 'tier-starter',
    priceMonthly: '$99',
    description: 'Perfect for solo founders and small teams.',
    features: ['1,000 AI Emails/mo', '1 AI Sales Agent', 'Basic Analytics', 'Email Support'],
    mostPopular: false,
  },
  {
    name: 'Growth',
    id: 'tier-growth',
    priceMonthly: '$299',
    description: 'Ideal for growing agencies and startups.',
    features: [
      '10,000 AI Emails/mo',
      '3 AI Sales Agents',
      'Advanced Analytics',
      'CRM Integration',
      'Priority Support',
    ],
    mostPopular: true,
  },
  {
    name: 'Business',
    id: 'tier-business',
    priceMonthly: '$999',
    description: 'For established sales teams scaling outbound.',
    features: [
      '50,000 AI Emails/mo',
      '10 AI Sales Agents',
      'Custom Workflows',
      'API Access',
      'Dedicated Account Manager',
    ],
    mostPopular: false,
  },
  {
    name: 'Enterprise',
    id: 'tier-enterprise',
    priceMonthly: 'Custom',
    description: 'Tailored solutions for large organizations.',
    features: [
      'Unlimited AI Emails',
      'Unlimited AI Agents',
      'On-Premise Deployment',
      'White-label Options',
      '24/7 Phone Support',
    ],
    mostPopular: false,
  },
];

export function Pricing() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden bg-brand-dark" id="pricing">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-base font-semibold leading-7 text-blue-400"
          >
            Pricing
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl"
          >
            Hire Your AI Sales Team
          </motion.p>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 text-lg leading-8 text-neutral-400 max-w-2xl mx-auto"
          >
            Transparent pricing for teams of all sizes. No hidden fees. Cancel anytime.
          </motion.p>
        </div>

        <div className="isolate mx-auto mt-16 grid max-w-md grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-4">
          {tiers.map((tier, index) => (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={cn(
                'group relative flex flex-col justify-between rounded-3xl p-8 xl:p-10 transition-all duration-300',
                tier.mostPopular 
                  ? 'bg-white/[0.05] ring-1 ring-blue-500 shadow-premium-hover scale-105 z-10 hover:bg-white/[0.08]' 
                  : 'bg-white/[0.02] ring-1 ring-white/10 shadow-premium hover:bg-white/[0.04] hover:shadow-premium-hover'
              )}
            >
              {tier.mostPopular && (
                <div className="absolute -top-4 left-0 right-0 mx-auto w-32 rounded-full bg-gradient-to-r from-blue-500 to-violet-500 px-3 py-1 text-xs font-semibold leading-5 text-white text-center shadow-lg">
                  Most Popular
                </div>
              )}
              
              <div>
                <div className="flex items-center justify-between gap-x-4">
                  <h3 id={tier.id} className={cn('text-lg font-semibold leading-8', tier.mostPopular ? 'text-white' : 'text-neutral-200')}>
                    {tier.name}
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-6 text-neutral-400 font-light">{tier.description}</p>
                <p className="mt-6 flex items-baseline gap-x-1">
                  <span className="text-4xl font-bold tracking-tight text-white">{tier.priceMonthly}</span>
                  {tier.priceMonthly !== 'Custom' && <span className="text-sm font-semibold leading-6 text-neutral-400">/month</span>}
                </p>
                <ul role="list" className="mt-8 space-y-3 text-sm leading-6 text-neutral-300 font-light">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-x-3">
                      <Check className={cn('h-6 w-5 flex-none', tier.mostPopular ? 'text-blue-400' : 'text-neutral-500')} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                aria-describedby={tier.id}
                className={cn(
                  'mt-8 block rounded-full px-3 py-3 text-center text-sm font-semibold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 transition-all',
                  tier.mostPopular
                    ? 'bg-white text-black hover:bg-neutral-200 shadow-lg'
                    : 'bg-white/10 text-white hover:bg-white/20'
                )}
              >
                {tier.priceMonthly === 'Custom' ? 'Contact Sales' : 'Get Started'}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
