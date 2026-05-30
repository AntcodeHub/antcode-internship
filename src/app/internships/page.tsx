"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Search, MapPin, Briefcase, Calendar, Filter, Star } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

export default function InternshipsPage() {
  const [search, setSearch] = useState("");

  const internships = [
    { 
      id: 1, 
      company: "TechFlow", 
      logo: "TF",
      title: "Frontend Developer Intern", 
      location: "Remote", 
      stipend: "$500 - $800",
      deadline: "Oct 30, 2026",
      tags: ["React", "TypeScript", "Tailwind"]
    },
    { 
      id: 2, 
      company: "Innovate AI", 
      logo: "IA",
      title: "Fullstack Engineering Intern", 
      location: "New York, NY", 
      stipend: "$1000 - $1200",
      deadline: "Nov 15, 2026",
      tags: ["Python", "Django", "React"]
    },
    { 
      id: 3, 
      company: "DesignScape", 
      logo: "DS",
      title: "UI/UX Design Intern", 
      location: "San Francisco, CA", 
      stipend: "$600 - $900",
      deadline: "Dec 05, 2026",
      tags: ["Figma", "UI Design", "Prototyping"]
    },
    { 
      id: 4, 
      company: "DataMetrics", 
      logo: "DM",
      title: "Data Science Intern", 
      location: "Remote", 
      stipend: "$700 - $1000",
      deadline: "Nov 20, 2026",
      tags: ["Python", "SQL", "Pandas"]
    },
  ];

  return (
    <div className="container mx-auto px-6 py-32">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-bold font-heading mb-6">Explore <span className="text-gradient">Opportunities</span></h1>
        <p className="text-muted-foreground text-lg">Find the perfect internship that matches your skill passport and career goals.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mb-12">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input 
            placeholder="Search by role, company, or skills..." 
            className="pl-12 h-14 bg-surface border-white/5 rounded-2xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button size="lg" className="h-14 px-8 rounded-2xl border-white/5" variant="outline">
          <Filter className="mr-2 w-5 h-5" /> Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {internships.map((job, i) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="glass-card border-white/5 hover:border-primary/20 transition-all cursor-pointer group">
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center font-bold text-primary">
                    {job.logo}
                  </div>
                  <div>
                    <CardTitle className="group-hover:text-primary transition-colors">{job.title}</CardTitle>
                    <CardDescription>{job.company}</CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
                  <Star size={20} />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {job.tags.map(tag => (
                    <span key={tag} className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-white/5 rounded-md border border-white/5">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} /> {job.location}
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase size={16} /> {job.stipend}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={16} /> Deadline: {job.deadline}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button className="w-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all">
                  View Details
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
