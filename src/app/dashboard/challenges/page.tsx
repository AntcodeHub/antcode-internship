"use client";

import { motion } from "framer-motion";
import { 
  Trophy, 
  Target, 
  Users, 
  Zap, 
  Clock, 
  Star,
  ChevronRight,
  TrendingUp,
  Award,
  Crown,
  Flame,
  Globe
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function ChallengesPage() {
  const leaderboard = [
    { rank: 1, name: "Sarah Connor", score: 2850, tier: "Diamond", img: "S" },
    { rank: 2, name: "Marcus Wright", score: 2720, tier: "Diamond", img: "M" },
    { rank: 3, name: "Kyle Reese", score: 2680, tier: "Platinum", img: "K" },
    { rank: 4, name: "John Connor", score: 2590, tier: "Platinum", img: "J" },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-bold font-heading">Talent Challenges</h1>
            <div className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-500 text-xs font-bold border border-orange-500/20 flex items-center gap-2">
              <Flame size={14} className="animate-bounce" /> LIVE NOW
            </div>
          </div>
          <p className="text-muted-foreground text-lg italic">"Compete, win, and get discovered by top tech companies."</p>
        </div>
        <div className="flex items-center gap-4 bg-surface px-6 py-4 rounded-2xl border border-white/5 shadow-2xl">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Trophy className="text-primary" size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Global Rank</p>
            <p className="text-xl font-bold font-heading">#428 <span className="text-xs text-success ml-2">+12 Today</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Challenges */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold font-heading uppercase tracking-widest flex items-center gap-2">
            Active Challenges <Zap size={18} className="text-warning" />
          </h2>
          
          <Card className="glass-card border-white/5 bg-gradient-to-r from-primary/10 to-transparent relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <Star size={120} />
            </div>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="px-2 py-1 rounded bg-primary text-white text-[10px] font-bold w-fit mb-2">FEATURED</div>
                  <CardTitle className="text-2xl font-heading">Design a FinTech Dashboard</CardTitle>
                  <CardDescription>UI/UX Challenge • Prize: Early Interview with Vercel</CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gradient">500</p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">IRS POINTS</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-8 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock size={16} /> 48h 12m left
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users size={16} /> 1.2K joined
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Globe size={16} /> Global Entry
                </div>
              </div>
              <div className="flex gap-4">
                <Button className="flex-1 bg-primary text-white h-12 rounded-xl font-bold shadow-xl shadow-primary/20">Join Challenge</Button>
                <Button variant="outline" className="flex-1 border-white/10 h-12 rounded-xl font-bold">View Brief</Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { title: "Bug Bounty: Auth System", type: "Security", reward: "350", color: "text-danger" },
              { title: "REST API Architecture", type: "Backend", reward: "400", color: "text-blue-500" },
            ].map((c) => (
              <Card key={c.title} className="glass-card border-white/5 hover:border-white/10 transition-all cursor-pointer group">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${c.color}`}>{c.type}</span>
                    <span className="text-xs font-bold text-muted-foreground">{c.reward} pts</span>
                  </div>
                  <CardTitle className="text-lg font-heading group-hover:text-primary transition-colors">{c.title}</CardTitle>
                </CardHeader>
                <CardFooter>
                  <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground hover:text-white">Participate</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>

        {/* Global Leaderboard */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold font-heading uppercase tracking-widest flex items-center gap-2">
            Global Leaderboard <Crown size={18} className="text-warning" />
          </h2>

          <Card className="glass-card border-white/5">
            <CardContent className="p-0">
              <div className="divide-y divide-white/5">
                {leaderboard.map((user) => (
                  <div key={user.rank} className="flex items-center justify-between p-6 hover:bg-white/5 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        user.rank === 1 ? "bg-warning text-black" : 
                        user.rank === 2 ? "bg-slate-300 text-black" : 
                        user.rank === 3 ? "bg-orange-400 text-black" : "bg-white/5"
                      }`}>
                        {user.rank}
                      </div>
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                        {user.img}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{user.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{user.tier}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{user.score.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground">POINTS</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-primary/5 border-t border-white/5">
                <Button variant="ghost" className="w-full text-xs text-primary font-bold">Show Full Leaderboard</Button>
              </div>
            </CardContent>
          </Card>

          {/* Hall of Fame Preview */}
          <Card className="glass-card border-white/5 bg-gradient-to-br from-surface to-background p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Award className="text-success" size={20} />
              <h3 className="font-bold">Hall of Fame</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">Top 10 monthly performers are automatically invited to the **Elite Talent Circle** for private job boards.</p>
            <div className="flex -space-x-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-surface bg-white/10" />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
