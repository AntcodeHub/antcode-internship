"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Github, Chrome, ArrowRight, Loader2, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { signInWithGoogle, signInWithGithub, signUpWithEmail } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { cn } from "../../../lib/utils";
import { useAppStore } from "@/store/use-app-store";

export default function RegisterPage() {
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGithubLoading, setIsGithubLoading] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    university: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const router = useRouter();
  const { user, setUser } = useAppStore();

  const handleSocialAuth = async (provider: 'google' | 'github') => {
    setError("");
    try {
      const role = 'student';
      // Store role in sessionStorage for AuthProvider to use
      sessionStorage.setItem('tempRole', role);

      if (provider === 'google') {
        setIsGoogleLoading(true);
        await signInWithGoogle(role);
      } else {
        setIsGithubLoading(true);
        await signInWithGithub(role);
      }
      toast.success("Welcome to AntCode!");
      // Don't redirect - let auth provider handle it when user is loaded
    } catch (error: any) {
      setError(error.message || "Authentication failed");
      toast.error(error.message || "Authentication failed");
      sessionStorage.removeItem('tempRole');
    } finally {
      if (provider === 'google') {
        setIsGoogleLoading(false);
      } else {
        setIsGithubLoading(false);
      }
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.password || !formData.fullName) {
      setError("Please fill in all required fields");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsEmailLoading(true);
    setError("");
    try {
      const role = 'student';
      // Store role in sessionStorage for AuthProvider to use
      sessionStorage.setItem('tempRole', role);

      await signUpWithEmail(
        formData.email,
        formData.password,
        role,
        formData.fullName
      );
      toast.success("Account created successfully!");
      // Don't redirect - let auth provider handle it when user is loaded
    } catch (error: any) {
      setError(error.message || "Registration failed");
      toast.error(error.message || "Registration failed");
      sessionStorage.removeItem('tempRole');
    } finally {
      setIsEmailLoading(false);
    }
  };

  return (
    <div className={cn('min-h-screen', 'flex', 'items-center', 'justify-center', 'p-6', 'relative', 'overflow-hidden')}>
      {/* Background Decorative Elements */}
      <div className={cn('absolute', 'top-0', 'left-0', 'w-full', 'h-full', '-z-10')}>
        <div className={cn('absolute', 'top-[-10%]', 'right-[-10%]', 'w-[50%]', 'h-[50%]', 'bg-primary/20', 'rounded-full', 'blur-[120px]', 'animate-pulse')} />
        <div className={cn('absolute', 'bottom-[-10%]', 'left-[-10%]', 'w-[50%]', 'h-[50%]', 'bg-secondary/10', 'rounded-full', 'blur-[120px]', 'animate-pulse', 'delay-1000')} />
      </div>

      <div className={cn('w-full', 'max-w-5xl', 'grid', 'grid-cols-1', 'lg:grid-cols-2', 'gap-12', 'items-center')}>
        {/* Left Side: Brand & Social Proof */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn('hidden', 'lg:flex', 'flex-col', 'space-y-8')}
        >
          <Link href="/" className={cn('flex', 'items-center', 'gap-2')}>
            <div className={cn('w-10', 'h-10', 'bg-primary', 'rounded-xl', 'flex', 'items-center', 'justify-center')}>
              <GraduationCap className={cn('text-white', 'w-6', 'h-6')} />
            </div>
            <span className={cn('text-3xl', 'font-bold', 'font-heading', 'tracking-tighter')}>AntCode<span className="text-primary">.</span></span>
          </Link>

          <div className="space-y-4">
            <h1 className={cn('text-5xl', 'font-bold', 'font-heading', 'leading-tight')}>
              Launch your <br />
              <span className="text-gradient">internship journey.</span>
            </h1>
            <p className={cn('text-muted-foreground', 'text-lg', 'max-w-md')}>
              Build your Skill Passport, get matched with top companies, and start your career with AntCode.
            </p>
          </div>

          <div className={cn('space-y-6', 'pt-4')}>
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
                className={cn('flex', 'items-center', 'gap-3')}
              >
                <div className={cn('w-6', 'h-6', 'rounded-full', 'bg-primary/10', 'flex', 'items-center', 'justify-center')}>
                  <CheckCircle2 className={cn('text-primary', 'w-4', 'h-4')} />
                </div>
                <span className={cn('text-sm', 'font-medium')}>{text}</span>
              </motion.div>
            ))}
          </div>

          <div className={cn('pt-8', 'flex', 'items-center', 'gap-4', 'border-t', 'border-white/5')}>
            <div className={cn('flex', '-space-x-3')}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={cn('w-10', 'h-10', 'rounded-full', 'border-2', 'border-background', 'bg-surface', 'flex', 'items-center', 'justify-center', 'text-xs', 'font-bold')}>
                  {i}
                </div>
              ))}
            </div>
            <p className={cn('text-sm', 'text-muted-foreground')}>
              <span className={cn('text-white', 'font-bold')}>1,200+</span> graduates placed this year
            </p>
          </div>
        </motion.div>

        {/* Right Side: Registration Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full"
        >
          <Card className={cn('glass-card', 'border-white/5', 'overflow-hidden', 'shadow-[0_0_50px_-12px_rgba(124,58,237,0.25)]')}>
            <CardHeader className={cn('space-y-2', 'pb-6', 'text-center', 'lg:text-left', 'pt-10', 'px-10')}>
              
              <CardTitle className={cn('text-4xl', 'font-heading', 'tracking-tight')}>Create Student Account</CardTitle>
              <CardDescription className={cn('text-muted-foreground', 'text-base')}>
                Join the most advanced internship ecosystem for students.
              </CardDescription>
            </CardHeader>
            <CardContent className={cn('grid', 'gap-6', 'px-10')}>
              <div className={cn('grid', 'grid-cols-2', 'gap-4')}>
                <Button
                  variant="outline"
                  className={cn('border-white/5', 'hover:bg-white/5', 'h-14', 'rounded-xl', 'text-base', 'font-bold')}
                  onClick={() => handleSocialAuth('github')}
                  disabled={isGithubLoading}
                >
                  {isGithubLoading ? <Loader2 className="animate-spin" /> : <Github className={cn('mr-2', 'h-5', 'w-5')} />}
                  Github
                </Button>
                <Button
                  variant="outline"
                  className={cn('border-white/5', 'hover:bg-white/5', 'h-14', 'rounded-xl', 'text-base', 'font-bold')}
                  onClick={() => handleSocialAuth('google')}
                  disabled={isGoogleLoading}
                >
                  {isGoogleLoading ? <Loader2 className="animate-spin" /> : <Chrome className={cn('mr-2', 'h-5', 'w-5')} />}
                  Google
                </Button>
              </div>

              <div className="relative">
                <div className={cn('absolute', 'inset-0', 'flex', 'items-center')}>
                  <span className={cn('w-full', 'border-t', 'border-white/5')} />
                </div>
                <div className={cn('relative', 'flex', 'justify-center', 'text-xs', 'uppercase')}>
                  <span className={cn('bg-[#13131A]', 'px-2', 'text-muted-foreground', 'font-bold', 'tracking-widest')}>Or email registration</span>
                </div>
              </div>

              <form id="signup-form" onSubmit={handleEmailSignup}>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn('grid', 'gap-4')}
                >
                  <div className={cn('grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-4')}>
                    <div className={cn('grid', 'gap-2')}>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        className={cn('bg-white/5', 'border-white/5', 'h-12', 'rounded-xl', 'focus:ring-primary')}
                        value={formData.fullName}
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        disabled={isEmailLoading}
                      />
                    </div>
                    <div className={cn('grid', 'gap-2')}>
                      <Label htmlFor="university">University</Label>
                      <Input
                        id="university"
                        placeholder="Example University"
                        className={cn('bg-white/5', 'border-white/5', 'h-12', 'rounded-xl', 'focus:ring-primary')}
                        value={formData.university}
                        onChange={(e) => setFormData({...formData, university: e.target.value})}
                        disabled={isEmailLoading}
                      />
                    </div>
                  </div>
                  <div className={cn('grid', 'gap-2')}>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      className={cn('bg-white/5', 'border-white/5', 'h-12', 'rounded-xl', 'focus:ring-primary')}
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      disabled={isEmailLoading}
                    />
                  </div>
                  <div className={cn('grid', 'gap-2')}>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Min. 6 characters"
                      className={cn('bg-white/5', 'border-white/5', 'h-12', 'rounded-xl', 'focus:ring-primary')}
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      disabled={isEmailLoading}
                    />
                  </div>
                  {error && (
                    <div className={cn('flex', 'items-center', 'gap-2', 'text-sm', 'text-destructive', 'bg-destructive/10', 'p-3', 'rounded-lg')}>
                      <AlertCircle size={16} />
                      {error}
                    </div>
                  )}
                </motion.div>
              </form>
            </CardContent>
            <CardFooter className={cn('flex', 'flex-col', 'gap-6', 'px-10', 'pb-10', 'pt-4')}>
              <Button
                type="submit"
                form="signup-form"
                className={cn('w-full', 'bg-primary', 'hover:bg-primary/90', 'text-white', 'h-14', 'text-xl', 'font-bold', 'rounded-xl', 'shadow-xl', 'shadow-primary/20')}
                disabled={isEmailLoading || !formData.email || !formData.password}
              >
                {isEmailLoading ? <Loader2 className={cn('animate-spin', 'mr-2')} /> : <ArrowRight className={cn('ml-2', 'w-6', 'h-6')} />}
                Create Account
              </Button>
              <div className={cn('text-center', 'text-sm', 'text-muted-foreground', 'font-medium')}>
                Already have an account?{" "}
                <Link href="/auth/login" className={cn('text-primary', 'hover:underline', 'font-bold')}>
                  Sign in
                </Link>
              </div>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
