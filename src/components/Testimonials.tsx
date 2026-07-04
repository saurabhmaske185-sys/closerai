import { motion } from 'motion/react';
import { Star } from 'lucide-react';

const testimonials = [
  {
    body: "CloserAI completely transformed our agency. We replaced 3 SDRs with one AI Sales Employee and our meeting book rate tripled in the first month.",
    author: {
      name: 'Michael Chen',
      handle: 'Founder @ GrowthLabs',
      imageUrl: 'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
  },
  {
    body: "The personalization is mind-blowing. It doesn't sound like AI at all. It researches prospects better than any human rep I've ever hired.",
    author: {
      name: 'Sarah Williams',
      handle: 'VP Sales @ TechFlow',
      imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
  },
  {
    body: "Setup took literally 10 minutes. By day 2, we had 5 qualified demos booked on autopilot. This is the future of outbound sales.",
    author: {
      name: 'James Rodriguez',
      handle: 'CEO @ ScaleAgency',
      imageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
  },
];

export function Testimonials() {
  return (
    <section id="customers" className="py-24 sm:py-32 relative">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold tracking-tight text-white sm:text-5xl"
          >
            Loved by Agency Owners
          </motion.h2>
        </div>
        <div className="mx-auto grid max-w-2xl grid-cols-1 gap-8 text-sm leading-6 sm:grid-cols-2 xl:mx-0 xl:max-w-none xl:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.div 
              key={testimonial.author.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="rounded-3xl p-8 border border-white/10 bg-white/[0.02] shadow-premium flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <blockquote className="text-lg text-neutral-300 font-light leading-relaxed">
                  "{testimonial.body}"
                </blockquote>
              </div>
              <div className="mt-8 flex items-center gap-x-4">
                <img
                  className="h-12 w-12 rounded-full bg-white/10"
                  src={testimonial.author.imageUrl}
                  alt=""
                />
                <div>
                  <div className="font-semibold text-white">{testimonial.author.name}</div>
                  <div className="text-neutral-400 text-sm">{testimonial.author.handle}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
