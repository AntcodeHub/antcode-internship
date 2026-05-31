"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Github, Chrome, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { signInWithGoogle, signInWithGithub, signInWithEmail } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function LoginPage() {
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGithubLoading, setIsGithubLoading] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSocialAuth = async (provider: 'google' | 'github') => {
    setError("");
    try {
      if (provider === 'google') {
        setIsGoogleLoading(true);
        await signInWithGoogle();
      } else {
        setIsGithubLoading(true);
        await signInWithGithub();
      }
      toast.success("Welcome back!");
      // Don't redirect - let auth provider handle it when user is loaded
    } catch (error: any) {
      setError(error.message || "Authentication failed");
      toast.error(error.message || "Authentication failed");
    } finally {
      if (provider === 'google') {
        setIsGoogleLoading(false);
      } else {
        setIsGithubLoading(false);
      }
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setIsEmailLoading(true);
    setError("");
    try {
      await signInWithEmail(email, password);
      toast.success("Welcome back!");
      // Don't redirect - let auth provider handle it when user is loaded
    } catch (error: any) {
      setError(error.message || "Invalid email or password");
      toast.error(error.message || "Invalid email or password");
    } finally {
      setIsEmailLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-24 pb-12 px-6">
      <div className="w-full max-w-md">
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="space-y-1 pb-6 text-center">
            <CardTitle className="text-3xl font-heading tracking-tight">Login</CardTitle>
            <CardDescription className="text-muted-foreground">
              Enter your email to sign in to your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="border-white/5 hover:bg-white/5 h-12"
                onClick={() => handleSocialAuth('github')}
                disabled={isGithubLoading}
              >
                {isGithubLoading ? <Loader2 className="animate-spin" /> : <Github className="mr-2 h-4 w-4" />}
                Github
              </Button>
              <Button
                variant="outline"
                className="border-white/5 hover:bg-white/5 h-12"
                onClick={() => handleSocialAuth('google')}
                disabled={isGoogleLoading}
              >
                {isGoogleLoading ? <Loader2 className="animate-spin" /> : <Chrome className="mr-2 h-4 w-4" />}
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

            <form onSubmit={handleEmailLogin} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  className="bg-white/5 border-white/5 h-12"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isEmailLoading}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/auth/reset-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  className="bg-white/5 border-white/5 h-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isEmailLoading}
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button
              className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-lg font-bold"
              onClick={handleEmailLogin}
              disabled={isEmailLoading || !email || !password}
            >
              {isEmailLoading ? <Loader2 className="animate-spin mr-2" /> : <ArrowRight className="ml-2 w-5 h-5" />}
              Login
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link href="/auth/register" className="text-primary hover:underline font-bold">
                Sign Up
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
