import { motion } from 'motion/react';
import { Search, Mail, MessageSquare, Calendar, BarChart2, Lightbulb } from 'lucide-react';

const features = [
  {
    name: 'AI Lead Finder',
    description: 'Find and organize high-quality prospects from millions of data points instantly.',
    icon: Search,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    name: 'AI Email Writer',
    description: 'Generate highly personalized cold emails that get responses and bypass spam filters.',
    icon: Mail,
    color: 'from-violet-500 to-fuchsia-500',
  },
  {
    name: 'AI Follow-up Engine',
    description: 'Automatically suggest smart follow-ups based on prospect engagement and replies.',
    icon: MessageSquare,
    color: 'from-emerald-500 to-teal-500',
  },
  {
    name: 'Meeting Scheduler',
    description: 'Track booked meetings, opportunities, and seamlessly sync with your calendar.',
    icon: Calendar,
    color: 'from-orange-500 to-red-500',
  },
  {
    name: 'Sales Analytics',
    description: "Beautiful dashboards and conversion reports to track your team's performance.",
    icon: BarChart2,
    color: 'from-blue-500 to-indigo-500',
  },
  {
    name: 'AI Insights',
    description: 'Actionable recommendations to improve your sales pitch and close more deals.',
    icon: Lightbulb,
    color: 'from-amber-400 to-orange-500',
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-brand-dark/50" />
      
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold tracking-tight text-white sm:text-5xl"
          >
            Everything Your Sales Team Needs
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-6 text-lg leading-8 text-neutral-400"
          >
            Replace multiple sales tools with one AI Sales Employee. Focus on closing deals while AI handles the heavy lifting.
          </motion.p>
        </div>

        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative flex flex-col rounded-3xl border border-white/10 bg-white/[0.02] p-8 shadow-premium hover:bg-white/[0.04] hover:shadow-premium-hover transition-all duration-300 backdrop-blur-sm"
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <dt className="text-xl font-semibold leading-7 text-white mb-3">
                  {feature.name}
                </dt>
                <dd className="flex flex-auto flex-col text-base leading-7 text-neutral-400">
                  <p className="flex-auto font-light">{feature.description}</p>
                </dd>
                <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/5 group-hover:ring-white/10 transition-colors pointer-events-none" />
                <div className={`absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-300 bg-gradient-to-br ${feature.color} blur-md -z-10`} />
              </motion.div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
