"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, Building2, Github, Chrome, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { signInWithGoogle, signInWithGithub } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [role, setRole] = useState<'student' | 'company'>('student');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSocialAuth = async (provider: 'google' | 'github') => {
    setIsLoading(true);
    try {
      if (provider === 'google') await signInWithGoogle(role);
      if (provider === 'github') await signInWithGithub(role);
      router.push('/dashboard');
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-24 pb-12 px-6">
      <div className="w-full max-w-xl">
        <Tabs defaultValue="student" onValueChange={(v) => setRole(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-surface border border-white/5 rounded-full p-1 h-14">
            <TabsTrigger value="student" className="rounded-full data-[state=active]:bg-primary transition-all">
              <GraduationCap className="w-4 h-4 mr-2" /> I'm a Student
            </TabsTrigger>
            <TabsTrigger value="company" className="rounded-full data-[state=active]:bg-primary transition-all">
              <Building2 className="w-4 h-4 mr-2" /> I'm a Company
            </TabsTrigger>
          </TabsList>

          <Card className="glass-card border-white/5 overflow-hidden">
            <CardHeader className="space-y-1 pb-6 text-center">
              <CardTitle className="text-3xl font-heading tracking-tight">Create an account</CardTitle>
              <CardDescription className="text-muted-foreground">
                Enter your details below to get started with AntCode.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid grid-cols-2 gap-4">
                <Button 
                  variant="outline" 
                  className="border-white/5 hover:bg-white/5 h-12" 
                  onClick={() => handleSocialAuth('github')}
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="animate-spin" /> : <Github className="mr-2 h-4 w-4" />}
                  Github
                </Button>
                <Button 
                  variant="outline" 
                  className="border-white/5 hover:bg-white/5 h-12" 
                  onClick={() => handleSocialAuth('google')}
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="animate-spin" /> : <Chrome className="mr-2 h-4 w-4" />}
                  Google
                </Button>
              </div>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-white/5" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-surface px-2 text-muted-foreground">Or continue with email</span>
                </div>
              </div>

              <div className="grid gap-4">
                {role === 'student' ? (
                  <>
                    <div className="grid gap-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" placeholder="John Doe" className="bg-white/5 border-white/5 h-12" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="university">University</Label>
                      <Input id="university" placeholder="Example University" className="bg-white/5 border-white/5 h-12" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid gap-2">
                      <Label htmlFor="company-name">Company Name</Label>
                      <Input id="company-name" placeholder="Acme Inc." className="bg-white/5 border-white/5 h-12" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="industry">Industry</Label>
                      <Input id="industry" placeholder="Technology" className="bg-white/5 border-white/5 h-12" />
                    </div>
                  </>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="m@example.com" className="bg-white/5 border-white/5 h-12" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" className="bg-white/5 border-white/5 h-12" />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-lg font-bold">
                Create Account <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <div className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-primary hover:underline font-bold">
                  Login
                </Link>
              </div>
            </CardFooter>
          </Card>
        </Tabs>
      </div>
    </div>
  );
}
