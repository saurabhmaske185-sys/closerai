import { motion } from 'motion/react';

const stats = [
  { id: 1, name: 'Agencies Growing', value: '500+' },
  { id: 2, name: 'Emails Generated', value: '1M+' },
  { id: 3, name: 'Customer Satisfaction', value: '98%' },
  { id: 4, name: 'AI Employee', value: '24/7' },
];

export function SocialProof() {
  return (
    <section className="relative py-20 border-y border-white/5 bg-white/[0.01]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-16 text-center lg:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div 
              key={stat.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="mx-auto flex max-w-xs flex-col gap-y-3"
            >
              <dt className="text-base font-medium leading-7 text-neutral-400">{stat.name}</dt>
              <dd className="order-first text-4xl font-bold tracking-tight text-white sm:text-6xl bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-500">
                {stat.value}
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
