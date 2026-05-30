"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, Building2, Github, Chrome, ArrowRight, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { signInWithGoogle, signInWithGithub } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function RegisterPage() {
  const [role, setRole] = useState<'student' | 'company'>('student');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSocialAuth = async (provider: 'google' | 'github') => {
    setIsLoading(true);
    try {
      if (provider === 'google') await signInWithGoogle(role);
      if (provider === 'github') await signInWithGithub(role);
      toast.success("Welcome to AntCode!");
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Side: Brand & Social Proof */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="hidden lg:flex flex-col space-y-8"
        >
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <span className="text-3xl font-bold font-heading tracking-tighter">AntCode<span className="text-primary">.</span></span>
          </Link>

          <div className="space-y-4">
            <h1 className="text-5xl font-bold font-heading leading-tight">
              Start your journey <br />
              <span className="text-gradient">with the best teams.</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-md">
              Whether you're a student looking to build experience or a company searching for top talent, AntCode is your launchpad.
            </p>
          </div>

          <div className="space-y-6 pt-4">
            {[
              "Verified Skill Passport for all students",
              "Direct connection with industry leaders",
              "Modern, glassmorphic dashboard experience",
              "AI-powered internship matching"
            ].map((text, i) => (
              <motion.div 
                key={text}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle2 className="text-primary w-4 h-4" />
                </div>
                <span className="text-sm font-medium">{text}</span>
              </motion.div>
            ))}
          </div>

          <div className="pt-8 flex items-center gap-4 border-t border-white/5">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-surface flex items-center justify-center text-xs font-bold">
                  {i}
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="text-white font-bold">1,200+</span> graduates placed this year
            </p>
          </div>
        </motion.div>

        {/* Right Side: Registration Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full"
        >
          <Tabs defaultValue="student" onValueChange={(v) => setRole(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 bg-white/5 border border-white/5 rounded-2xl p-1 h-16">
              <TabsTrigger value="student" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:shadow-lg transition-all h-full text-base font-bold">
                <GraduationCap className="w-5 h-5 mr-2" /> I'm a Student
              </TabsTrigger>
              <TabsTrigger value="company" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:shadow-lg transition-all h-full text-base font-bold">
                <Building2 className="w-5 h-5 mr-2" /> I'm a Company
              </TabsTrigger>
            </TabsList>

            <Card className="glass-card border-white/5 overflow-hidden shadow-[0_0_50px_-12px_rgba(124,58,237,0.25)]">
              <CardHeader className="space-y-2 pb-6 text-center lg:text-left pt-10 px-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-2">
                  <Sparkles size={14} /> GET STARTED FOR FREE
                </div>
                <CardTitle className="text-4xl font-heading tracking-tight">Create Account</CardTitle>
                <CardDescription className="text-muted-foreground text-base">
                  Join the most advanced internship ecosystem.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 px-10">
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="border-white/5 hover:bg-white/5 h-14 rounded-xl text-base font-bold" 
                    onClick={() => handleSocialAuth('github')}
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : <Github className="mr-2 h-5 w-5" />}
                    Github
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-white/5 hover:bg-white/5 h-14 rounded-xl text-base font-bold" 
                    onClick={() => handleSocialAuth('google')}
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : <Chrome className="mr-2 h-5 w-5" />}
                    Google
                  </Button>
                </div>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/5" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#13131A] px-2 text-muted-foreground font-bold tracking-widest">Or email registration</span>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div 
                    key={role}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="grid gap-4"
                  >
                    {role === 'student' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input id="name" placeholder="John Doe" className="bg-white/5 border-white/5 h-12 rounded-xl focus:ring-primary" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="university">University</Label>
                          <Input id="university" placeholder="Example University" className="bg-white/5 border-white/5 h-12 rounded-xl focus:ring-primary" />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="company-name">Company Name</Label>
                          <Input id="company-name" placeholder="Acme Inc." className="bg-white/5 border-white/5 h-12 rounded-xl focus:ring-primary" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="industry">Industry</Label>
                          <Input id="industry" placeholder="Technology" className="bg-white/5 border-white/5 h-12 rounded-xl focus:ring-primary" />
                        </div>
                      </div>
                    )}
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" type="email" placeholder="m@example.com" className="bg-white/5 border-white/5 h-12 rounded-xl focus:ring-primary" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="password">Password</Label>
                      <Input id="password" type="password" className="bg-white/5 border-white/5 h-12 rounded-xl focus:ring-primary" />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </CardContent>
              <CardFooter className="flex flex-col gap-6 px-10 pb-10 pt-4">
                <Button className="w-full bg-primary hover:bg-primary/90 text-white h-14 text-xl font-bold rounded-xl shadow-xl shadow-primary/20">
                  Create Account <ArrowRight className="ml-2 w-6 h-6" />
                </Button>
                <div className="text-center text-sm text-muted-foreground font-medium">
                  Already have an account?{" "}
                  <Link href="/auth/login" className="text-primary hover:underline font-bold">
                    Sign in
                  </Link>
                </div>
              </CardFooter>
            </Card>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
