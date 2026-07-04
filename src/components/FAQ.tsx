import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import { cn } from '../lib/utils';

const faqs = [
  {
    question: "How does CloserAI work?",
    answer: "CloserAI connects to your existing email provider and CRM. It uses advanced language models to research your prospects, write highly personalized cold emails, and automatically manage follow-ups based on prospect replies."
  },
  {
    question: "Can I cancel anytime?",
    answer: "Yes, all of our plans are month-to-month by default. You can cancel your subscription at any time directly from your dashboard with no hidden fees or penalties."
  },
  {
    question: "Does it integrate with my CRM?",
    answer: "CloserAI natively integrates with Salesforce, HubSpot, Pipedrive, and Close. We also offer Zapier integration and a robust API for custom setups on our Business and Enterprise plans."
  },
  {
    question: "How secure is my data?",
    answer: "We take security seriously. All data is encrypted at rest and in transit. We are SOC2 Type II compliant and never train our public AI models on your proprietary sales data or prospect lists."
  },
  {
    question: "Do you offer onboarding?",
    answer: "Yes! All paid plans include access to our onboarding documentation and video library. Business and Enterprise plans include dedicated onboarding sessions with a customer success manager."
  }
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative py-24 sm:py-32 bg-brand-dark">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-4xl divide-y divide-white/10">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-16 text-center"
          >
            Frequently asked questions
          </motion.h2>
          
          <dl className="mt-10 space-y-6 divide-y divide-white/10">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <motion.div 
                  key={faq.question}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="pt-6"
                >
                  <dt>
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex w-full items-start justify-between text-left text-white group"
                    >
                      <span className="text-lg font-medium leading-7 group-hover:text-blue-400 transition-colors">
                        {faq.question}
                      </span>
                      <span className="ml-6 flex h-7 items-center">
                        <div className={cn("relative h-6 w-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center transition-colors group-hover:bg-white/10", isOpen && "bg-blue-500/20 border-blue-500/30 group-hover:bg-blue-500/30")}>
                          {isOpen ? (
                            <Minus className="h-3 w-3 text-blue-400" aria-hidden="true" />
                          ) : (
                            <Plus className="h-3 w-3 text-neutral-400 group-hover:text-white" aria-hidden="true" />
                          )}
                        </div>
                      </span>
                    </button>
                  </dt>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.dd 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="mt-4 pr-12 overflow-hidden"
                      >
                        <p className="text-base leading-7 text-neutral-400 font-light pb-4">
                          {faq.answer}
                        </p>
                      </motion.dd>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
