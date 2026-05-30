"use client";

import { motion } from "framer-motion";
import { 
  CheckCircle2, 
  Users, 
  Building2, 
  Award, 
  Rocket, 
  Globe, 
  Code2, 
  Cpu
} from "lucide-react";
import Image from "next/image";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function AboutPage() {
  return (
    <div className="pt-20">
      {/* Cinematic Hero */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="https://images.pexels.com/photos/31738798/pexels-photo-31738798.jpeg"
            alt="About Hero"
            fill
            className="object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.div {...fadeInUp}>
            <h1 className="text-5xl md:text-8xl font-bold font-heading mb-8">
              We bridge the <br />
              <span className="text-gradient">Skill Gap.</span>
            </h1>
            <p className="text-muted-foreground text-xl max-w-3xl mx-auto leading-relaxed">
              AntCode was founded in 2026 with a single mission: to revolutionize how students find internships and how companies discover talent. No more generic resumes—only real capabilities.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-32 bg-surface/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div {...fadeInUp} className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold">
                <Rocket size={16} /> OUR MISSION
              </div>
              <h2 className="text-4xl md:text-5xl font-bold font-heading leading-tight">
                Empowering the next generation of digital builders.
              </h2>
              <p className="text-muted-foreground text-lg">
                We believe that every student deserves a chance to prove their worth through action, not just a list of universities on a piece of paper. Our Skill Passport provides a standardized, verified metric for talent.
              </p>
              <div className="grid grid-cols-2 gap-8 pt-4">
                <div>
                  <h4 className="text-4xl font-bold font-heading text-primary mb-2">98%</h4>
                  <p className="text-sm text-muted-foreground font-medium">Placement Rate</p>
                </div>
                <div>
                  <h4 className="text-4xl font-bold font-heading text-secondary mb-2">500+</h4>
                  <p className="text-sm text-muted-foreground font-medium">Partner Companies</p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative aspect-video rounded-3xl overflow-hidden glass border border-white/5"
            >
              <Image 
                src="https://images.pexels.com/photos/2800552/pexels-photo-2800552.jpeg"
                alt="Our Vision"
                fill
                className="object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-32">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold font-heading mb-6">Our Core <span className="text-gradient">Values</span></h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                title: "Transparency", 
                desc: "Real metrics for real skills. We ensure every profile is verified and every internship is legitimate.",
                icon: Globe,
                color: "bg-blue-500/10 text-blue-500"
              },
              { 
                title: "Excellence", 
                desc: "We push for high standards in both candidate performance and company workplace environments.",
                icon: Award,
                color: "bg-purple-500/10 text-purple-500"
              },
              { 
                title: "Innovation", 
                desc: "Constant refinement of our matching algorithms and skill assessment tools.",
                icon: Cpu,
                color: "bg-orange-500/10 text-orange-500"
              }
            ].map((value, i) => (
              <motion.div 
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-10 rounded-[2rem] glass-card border-white/5 hover:border-primary/20 transition-all group"
              >
                <div className={`w-16 h-16 rounded-2xl ${value.color} flex items-center justify-center mb-8 group-hover:scale-110 transition-transform`}>
                  <value.icon size={32} />
                </div>
                <h3 className="text-2xl font-bold font-heading mb-4">{value.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {value.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
