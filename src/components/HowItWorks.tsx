import { motion } from 'motion/react';
import { Building2, UploadCloud, Cpu, CalendarCheck } from 'lucide-react';

const steps = [
  {
    title: 'Connect your business',
    description: 'Integrate your CRM, email, and calendar in one click.',
    icon: Building2,
  },
  {
    title: 'Import your leads',
    description: 'Upload your prospect list or let our AI find them for you.',
    icon: UploadCloud,
  },
  {
    title: 'AI prepares personalized outreach',
    description: 'Our AI analyzes each prospect and crafts the perfect message.',
    icon: Cpu,
  },
  {
    title: 'Book more meetings',
    description: 'Watch your calendar fill up with qualified sales appointments.',
    icon: CalendarCheck,
  },
];

export function HowItWorks() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold tracking-tight text-white sm:text-5xl"
          >
            How CloserAI Works
          </motion.h2>
        </div>

        <div className="relative mx-auto max-w-5xl">
          {/* Connecting Line */}
          <div className="absolute top-10 left-12 right-12 h-[2px] bg-white/5 hidden lg:block" />
          <div className="absolute top-10 left-12 right-12 h-[2px] bg-gradient-to-r from-blue-500 via-violet-500 to-indigo-500 hidden lg:block opacity-50 blur-sm" />

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-4 relative z-10">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="relative flex flex-col items-center text-center group"
              >
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#0a0a0a] border border-white/10 shadow-premium group-hover:scale-110 transition-transform duration-500 group-hover:border-white/20 relative">
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <step.icon className="h-8 w-8 text-neutral-300 group-hover:text-white transition-colors relative z-10" />
                  
                  {/* Step Number Badge */}
                  <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-sm font-bold text-white shadow-lg border-2 border-[#0a0a0a]">
                    {index + 1}
                  </div>
                </div>
                
                <h3 className="text-xl font-semibold text-white mb-3 tracking-tight">
                  {step.title}
                </h3>
                <p className="text-sm text-neutral-400 font-light leading-relaxed px-4">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
