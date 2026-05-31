"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GraduationCap, Briefcase, User, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { useAppStore } from "@/store/use-app-store";
import { cn } from "../lib/utils";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAppStore();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-background/80 backdrop-blur-md border-b border-white/5 py-4" : "bg-transparent py-6"
      }`}
    >
      <div className={cn('container', 'mx-auto', 'px-6', 'flex', 'items-center', 'justify-between')}>
        <Link href="/" className={cn('flex', 'items-center', 'gap-2', 'group')}>
          <div className={cn('w-10', 'h-10', 'bg-primary', 'rounded-xl', 'flex', 'items-center', 'justify-center', 'group-hover:rotate-12', 'transition-transform')}>
            <GraduationCap className={cn('text-white', 'w-6', 'h-6')} />
          </div>
          <span className={cn('text-2xl', 'font-bold', 'font-heading', 'tracking-tighter')}>
            AntCode<span className="text-primary">.</span>Internship
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className={cn('hidden', 'md:flex', 'items-center', 'gap-8')}>
          <Link href="/internships" className={cn('text-sm', 'font-medium', 'hover:text-primary', 'transition-colors')}>Browse Internships</Link>
          <Link href="/companies" className={cn('text-sm', 'font-medium', 'hover:text-primary', 'transition-colors')}>For Companies</Link>
          <Link href="/about" className={cn('text-sm', 'font-medium', 'hover:text-primary', 'transition-colors')}>About</Link>
        </div>

        <div className={cn('hidden', 'md:flex', 'items-center', 'gap-4')}>
          {user ? (
            <Link href="/dashboard">
              <Button className={cn('bg-primary', 'hover:bg-primary/90', 'text-white', 'rounded-full', 'px-6')}>
                Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/auth/login">
                <Button variant="ghost" className="hover:text-primary">Login</Button>
              </Link>
              <Link href="/auth/register">
                <Button className={cn('bg-primary', 'hover:bg-primary/90', 'text-white', 'rounded-full', 'px-6')}>
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button 
          className={cn('md:hidden', 'text-foreground')}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn('absolute', 'top-full', 'left-0', 'right-0', 'bg-surface', 'border-b', 'border-white/5', 'p-6', 'md:hidden', 'flex', 'flex-col', 'gap-4', 'shadow-2xl')}
          >
            <Link href="/internships" className={cn('text-lg', 'font-medium')}>Browse Internships</Link>
            <Link href="/companies" className={cn('text-lg', 'font-medium')}>For Companies</Link>
            <Link href="/about" className={cn('text-lg', 'font-medium')}>About</Link>
            <hr className="border-white/5" />
            <Link href="/auth/login">
              <Button variant="outline" className="w-full">Login</Button>
            </Link>
            <Link href="/auth/register">
              <Button className={cn('w-full', 'bg-primary', 'text-white')}>Get Started</Button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
