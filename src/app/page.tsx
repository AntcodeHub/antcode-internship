"use client";

import { Button } from "@/components/ui/button";
import { 
  Rocket, 
  Shield, 
  Zap, 
  ArrowRight, 
  CheckCircle2, 
  Search, 
  Award, 
  TrendingUp, 
  Users, 
  Building2, 
  FileCheck2, 
  Star,
  Briefcase
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { cn } from "../lib/utils";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function LandingPage() {
  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className={cn('relative', 'min-h-[90vh]', 'flex', 'items-center', 'pt-20')}>
        <div className={cn('absolute', 'inset-0', 'z-0')}>
          <Image 
            src="https://images.pexels.com/photos/12187128/pexels-photo-12187128.jpeg"
            alt="Hero Background"
            fill
            className={cn('object-cover', 'opacity-20')}
            priority
          />
          <div className={cn('absolute', 'inset-0', 'bg-gradient-to-b', 'from-background', 'via-transparent', 'to-background')} />
        </div>

        <div className={cn('container', 'mx-auto', 'px-6', 'relative', 'z-10')}>
          <motion.div 
            initial="initial"
            animate="animate"
            variants={stagger}
            className={cn('max-w-4xl', 'mx-auto', 'text-center')}
          >
            

            <motion.h1 
              variants={fadeInUp}
              className={cn('text-5xl', 'md:text-7xl', 'font-bold', 'font-heading', 'tracking-tight', 'mb-6')}
            >
              Find Internships. <br />
              <span className="text-gradient">Build Experience.</span> <br />
              Launch Your Career.
            </motion.h1>

            <motion.p 
              variants={fadeInUp}
              className={cn('text-muted-foreground', 'text-lg', 'md:text-xl', 'mb-10', 'max-w-2xl', 'mx-auto')}
            >
              The first internship portal that values your skills over your CV. Build your Skill Passport and get matched with industry leaders.
            </motion.p>

            <motion.div 
              variants={fadeInUp}
              className={cn('flex', 'flex-col', 'sm:flex-row', 'items-center', 'justify-center', 'gap-4')}
            >
              <Link href="/auth/register">
                <Button size="lg" className={cn('bg-primary', 'hover:bg-primary/90', 'text-white', 'rounded-full', 'px-8', 'h-14', 'text-lg')}>
                  Get Started <ArrowRight className={cn('ml-2', 'w-5', 'h-5')} />
                </Button>
              </Link>
              <Link href="/internships">
                <Button size="lg" variant="outline" className={cn('rounded-full', 'px-8', 'h-14', 'text-lg', 'border-white/10', 'hover:bg-white/5')}>
                  Browse Internships
                </Button>
              </Link>
            </motion.div>

            {/* Trusted By Strip */}
            <motion.div 
              variants={fadeInUp}
              className={cn('mt-20', 'pt-10', 'border-t', 'border-white/5')}
            >
              <p className={cn('text-xs', 'uppercase', 'tracking-widest', 'text-muted-foreground', 'mb-8')}>Trusted by industry leading teams</p>
              <div className={cn('flex', 'flex-wrap', 'justify-center', 'gap-8', 'md:gap-16', 'opacity-40', 'grayscale', 'hover:grayscale-0', 'transition-all')}>
                {['TIC FOUNDATION', 'TRAITZ TECH', 'SEEDS', 'BITSVALLEY', 'ANTCODEHUB'].map((brand) => (
                  <span key={brand} className={cn('text-xl', 'font-bold', 'font-heading')}>{brand}</span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className={cn('py-20', 'bg-surface/30')}>
        <div className={cn('container', 'mx-auto', 'px-6')}>
          <div className={cn('grid', 'grid-cols-2', 'md:grid-cols-4', 'gap-8')}>
            {[
              { label: 'Students', value: '10K+', icon: Users },
              { label: 'Companies', value: '500+', icon: Building2 },
              { label: 'Internships', value: '2.5K+', icon: Briefcase },
              { label: 'Placements', value: '1.2K+', icon: Award }
            ].map((stat, i) => (
              <motion.div 
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className={cn('text-center', 'p-6', 'rounded-2xl', 'glass-card')}
              >
                <div className={cn('inline-flex', 'items-center', 'justify-center', 'w-12', 'h-12', 'rounded-xl', 'bg-primary/10', 'mb-4')}>
                  <stat.icon className={cn('text-primary', 'w-6', 'h-6')} />
                </div>
                <h3 className={cn('text-3xl', 'font-bold', 'font-heading', 'mb-1')}>{stat.value}</h3>
                <p className={cn('text-muted-foreground', 'text-sm')}>{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={cn('py-32', 'relative', 'overflow-hidden')}>
        <div className={cn('container', 'mx-auto', 'px-6')}>
          <div className={cn('flex', 'flex-col', 'md:flex-row', 'items-center', 'gap-20')}>
            <div className={cn('flex-1', 'space-y-12')}>
              <div>
                <h2 className={cn('text-3xl', 'md:text-5xl', 'font-bold', 'font-heading', 'mb-6')}>
                  Engineered for the <br />
                  <span className="text-gradient">Future Workforce</span>
                </h2>
                <p className={cn('text-muted-foreground', 'text-lg')}>
                  We've built AntCode to be more than just a job board. It's a career launchpad designed for the modern digital era.
                </p>
              </div>

              <div className="space-y-8">
                {[
                  { 
                    title: 'Skill Passport', 
                    desc: 'Ditch the static CV. Showcase your live skills, project metrics, and real-world capabilities.',
                    icon: FileCheck2
                  },
                  { 
                    title: 'Internship Discovery', 
                    desc: 'Smart matching algorithms that find opportunities tailored to your specific skill set and interests.',
                    icon: Search
                  },
                  { 
                    title: 'Company Matching', 
                    desc: 'Direct connection with verified companies looking for your specific expertise.',
                    icon: Zap
                  }
                ].map((feature, i) => (
                  <motion.div 
                    key={feature.title}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.2 }}
                    viewport={{ once: true }}
                    className={cn('flex', 'gap-6')}
                  >
                    <div className={cn('shrink-0', 'w-12', 'h-12', 'rounded-xl', 'glass', 'border', 'border-white/10', 'flex', 'items-center', 'justify-center')}>
                      <feature.icon className={cn('text-primary', 'w-6', 'h-6')} />
                    </div>
                    <div>
                      <h4 className={cn('text-xl', 'font-bold', 'mb-2')}>{feature.title}</h4>
                      <p className={cn('text-muted-foreground', 'leading-relaxed')}>{feature.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className={cn('flex-1', 'relative')}>
              <div className={cn('relative', 'z-10', 'rounded-3xl', 'overflow-hidden', 'border', 'border-white/10', 'shadow-2xl')}>
                <Image 
                  src="https://images.pexels.com/photos/17279853/pexels-photo-17279853.jpeg"
                  alt="Features Visual"
                  width={600}
                  height={800}
                  className="object-cover"
                />
                <div className={cn('absolute', 'inset-0', 'bg-gradient-to-tr', 'from-primary/20', 'via-transparent', 'to-transparent')} />
              </div>
              
              {/* Floating UI Elements */}
              <div className={cn('absolute', '-top-10', '-right-10', 'glass-card', 'p-6', 'rounded-2xl', 'hidden', 'lg:block', 'animate-bounce-slow')}>
                <div className={cn('flex', 'items-center', 'gap-4', 'mb-4')}>
                  <div className={cn('w-10', 'h-10', 'rounded-full', 'bg-accent')} />
                  <div>
                    <p className={cn('font-bold', 'text-sm')}>Skill Verified</p>
                    <p className={cn('text-xs', 'text-muted-foreground')}>Python Developer</p>
                  </div>
                </div>
                <div className={cn('flex', 'gap-1')}>
                  {[1, 2, 3, 4, 5].map(s => <Star key={s} size={12} fill="#7C3AED" stroke="#7C3AED" />)}
                </div>
              </div>

              <div className={cn('absolute', '-bottom-10', '-left-10', 'glass-card', 'p-6', 'rounded-2xl', 'hidden', 'lg:block', 'animate-bounce-slow', 'delay-700')}>
                <p className={cn('text-xs', 'text-muted-foreground', 'mb-2')}>Profile Completion</p>
                <div className={cn('w-40', 'h-2', 'bg-white/10', 'rounded-full', 'overflow-hidden')}>
                  <div className={cn('w-3/4', 'h-full', 'bg-primary')} />
                </div>
                <p className={cn('text-right', 'text-xs', 'mt-1', 'font-bold')}>75%</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={cn('py-32', 'relative')}>
        <div className={cn('container', 'mx-auto', 'px-6')}>
          <div className={cn('relative', 'rounded-[3rem]', 'overflow-hidden', 'bg-primary', 'py-24', 'px-10', 'text-center')}>
            <div className={cn('absolute', 'inset-0', 'z-0', 'overflow-hidden')}>
              <div className={cn('absolute', '-top-1/2', '-left-1/2', 'w-full', 'h-full', 'bg-accent', 'rounded-full', 'blur-[120px]', 'opacity-30', 'animate-pulse')} />
              <div className={cn('absolute', '-bottom-1/2', '-right-1/2', 'w-full', 'h-full', 'bg-secondary', 'rounded-full', 'blur-[120px]', 'opacity-30', 'animate-pulse', 'delay-1000')} />
            </div>

            <div className={cn('relative', 'z-10', 'max-w-2xl', 'mx-auto')}>
              <h2 className={cn('text-4xl', 'md:text-6xl', 'font-bold', 'font-heading', 'tracking-tight', 'mb-8')}>
                Ready to launch your professional journey?
              </h2>
              <p className={cn('text-white/80', 'text-lg', 'mb-12')}>
                Join thousands of students and hundreds of companies already using AntCode to redefine the internship experience.
              </p>
              <Link href="/auth/register">
                <Button size="lg" variant="secondary" className={cn('bg-white', 'text-primary', 'hover:bg-white/90', 'rounded-full', 'px-12', 'h-16', 'text-xl', 'font-bold', 'shadow-xl')}>
                  Get Started Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
