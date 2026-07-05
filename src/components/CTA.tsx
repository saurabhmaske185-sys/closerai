import { motion } from 'motion/react';
import { Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function CTA() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-brand-dark" />
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-blue/5 to-brand-violet/5 opacity-50" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[20rem] bg-brand-blue/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl"
        >
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-6xl mb-8 leading-tight">
            Ready to Hire Your First <br/> AI Sales Employee?
          </h2>
          <p className="text-xl text-neutral-400 mb-12 font-light">
            Join 500+ agencies scaling their outbound sales with CloserAI. Setup takes less than 10 minutes.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="relative group w-full sm:w-auto">
              <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-600 opacity-70 blur-lg group-hover:opacity-100 transition duration-500"></div>
              <Link to="/signup" className="relative w-full sm:w-auto rounded-full bg-white px-10 py-5 text-lg font-semibold text-black transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                Start Free Trial
              </Link>
            </div>
            <a href="mailto:saurabhmaske185@gmail.com" className="w-full sm:w-auto rounded-full bg-neutral-900/40 backdrop-blur-xl border border-neutral-700/50 px-10 py-5 text-lg font-medium text-white transition-all hover:bg-neutral-800/60 hover:border-neutral-500 flex items-center justify-center gap-2 shadow-xl group">
              <Play className="w-5 h-5 text-neutral-400 group-hover:text-white transition-colors" />
              Book Demo
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
