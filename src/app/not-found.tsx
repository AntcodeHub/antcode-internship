"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md w-full text-center space-y-8">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto"
        >
          <GraduationCap className="text-primary w-10 h-10" />
        </motion.div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-bold font-heading">404 - Lost in Space</h1>
          <p className="text-muted-foreground">The internship you're looking for doesn't exist yet, or the page has moved.</p>
        </div>

        <Link href="/" className="inline-block">
          <Button variant="outline" className="rounded-full px-8 h-12 border-white/10 hover:bg-white/5">
            <ArrowLeft className="mr-2 w-4 h-4" /> Back to Safety
          </Button>
        </Link>
      </div>
    </div>
  );
}
