"use client";

import { motion } from "framer-motion";
import { 
  Building2, 
  Search, 
  Zap, 
  BarChart3, 
  Users, 
  ShieldCheck, 
  ArrowRight,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function CompaniesLandingPage() {
  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative py-32 lg:py-48">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
        </div>

        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 text-primary text-sm font-bold">
              <Sparkles size={16} /> HIRES WITHOUT THE HASSLE
            </div>
            <h1 className="text-5xl md:text-7xl font-bold font-heading leading-tight">
              Scale your team <br />
              <span className="text-gradient">with verified talent.</span>
            </h1>
            <p className="text-muted-foreground text-xl leading-relaxed max-w-xl">
              Ditch the generic CV stack. Access a pipeline of students with verified skill metrics and real-world project portfolios.
            </p>
            <div className="flex gap-4">
              <Link href="/auth/register">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-full px-8 h-14 text-lg font-bold">
                  Hire on AntCode <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-lg font-bold border-white/10 hover:bg-white/5">
                View Pricing
              </Button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative aspect-square rounded-[3rem] overflow-hidden glass border border-white/5 p-4"
          >
            <Image 
              src="https://images.pexels.com/photos/32299962/pexels-photo-32299962.jpeg"
              alt="Companies Hero"
              fill
              className="object-cover rounded-[2.5rem] opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
            
            {/* Floating Widget Mockup */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4/5 glass-card rounded-2xl p-6 border-white/10 shadow-2xl animate-bounce-slow">
              <div className="flex items-center justify-between mb-6">
                <h4 className="font-bold">Top Candidates</h4>
                <div className="text-xs px-2 py-1 rounded bg-green-500/20 text-green-500 font-bold">LIVE</div>
              </div>
              <div className="space-y-4">
                {[
                  { name: "John D.", score: "94%", skill: "React/TS" },
                  { name: "Sarah M.", score: "89%", skill: "Python" }
                ].map((c) => (
                  <div key={c.name} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20" />
                      <span className="font-medium text-sm">{c.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">{c.skill}</p>
                      <p className="text-sm font-bold text-primary">{c.score}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Bento */}
      <section className="py-32 bg-surface/30">
        <div className="container mx-auto px-6 text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold font-heading mb-6">Why hire on <span className="text-gradient">AntCode?</span></h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">We streamline the entire internship lifecycle, from discovery to placement.</p>
        </div>

        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              title: "Verified Skill Scores", 
              desc: "Don't guess capabilities. Our Skill Passport provides a standardized metric for every candidate.",
              icon: ShieldCheck,
              className: "md:col-span-1"
            },
            { 
              title: "AI-Powered Matching", 
              desc: "Our algorithms match your specific requirements with the most capable students in our ecosystem.",
              icon: Zap,
              className: "md:col-span-1"
            },
            { 
              title: "Hiring Analytics", 
              desc: "Track views, application quality, and conversion rates through a high-end dashboard.",
              icon: BarChart3,
              className: "md:col-span-1"
            }
          ].map((item) => (
            <motion.div 
              key={item.title}
              {...fadeInUp}
              className={`p-10 rounded-[2.5rem] glass-card border-white/5 hover:border-primary/20 transition-all ${item.className}`}
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-8">
                <item.icon size={28} />
              </div>
              <h3 className="text-2xl font-bold font-heading mb-4">{item.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32">
        <div className="container mx-auto px-6">
          <div className="bg-gradient-to-r from-primary to-secondary rounded-[3rem] p-12 lg:p-24 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-10" />
            <div className="relative z-10 max-w-3xl mx-auto space-y-10">
              <h2 className="text-4xl md:text-6xl font-bold font-heading tracking-tight text-white">
                Become an industry mentor. Find your next star.
              </h2>
              <p className="text-white/80 text-xl">
                Join 500+ companies already building the future with AntCode graduates.
              </p>
              <Link href="/auth/register">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full px-12 h-16 text-xl font-bold">
                  Start Hiring Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
