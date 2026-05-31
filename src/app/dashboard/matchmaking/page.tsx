"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Search, 
  Users, 
  Code, 
  Palette, 
  Database, 
  Smartphone, 
  Filter,
  Send,
  Sparkles,
  Target,
  CheckCircle,
  X
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { StudentProfile } from "@/types";

interface MatchedStudent extends StudentProfile {
  compatibilityScore: number;
  complementarySkills: string[];
  sharedSkills: string[];
}

export default function MatchmakingPage() {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [preferredRole, setPreferredRole] = useState<string>("");
  const [region, setRegion] = useState<string>("");
  const [projectIdea, setProjectIdea] = useState<string>("");
  const [matches, setMatches] = useState<MatchedStudent[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const availableSkills = [
    "React", "Next.js", "TypeScript", "Node.js", "Python",
    "JavaScript", "CSS/Tailwind", "PostgreSQL", "MongoDB",
    "GraphQL", "REST APIs", "UI/UX Design", "Figma",
    "Mobile Dev", "DevOps", "AWS", "Docker", "Git"
  ];

  const roles = [
    { value: "frontend", label: "Frontend Developer", icon: Code },
    { value: "backend", label: "Backend Developer", icon: Database },
    { value: "fullstack", label: "Fullstack Developer", icon: Code },
    { value: "designer", label: "UI/UX Designer", icon: Palette },
    { value: "mobile", label: "Mobile Developer", icon: Smartphone },
  ];

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const handleSearch = async () => {
    if (selectedSkills.length === 0) {
      alert("Please select at least one skill");
      return;
    }

    setIsSearching(true);
    setHasSearched(true);

    try {
      const response = await fetch("/api/matchmaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills: selectedSkills,
          preferredRole,
          projectIdea,
          region,
        }),
      });

      if (!response.ok) throw new Error("Search failed");

      const data = await response.json();
      setMatches(data.matches || []);
    } catch (error) {
      console.error("Error finding matches:", error);
      alert("Failed to find matches. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-muted-foreground";
  };

  const getCompatibilityLabel = (score: number) => {
    if (score >= 80) return "Excellent Match";
    if (score >= 60) return "Good Match";
    if (score >= 40) return "Potential Match";
    return "Low Compatibility";
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-heading mb-2">Find Your Team</h1>
        <p className="text-muted-foreground text-lg">
          Connect with students who have complementary skills to build amazing projects together.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Search Panel */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter size={20} className="text-primary" />
                Search Filters
              </CardTitle>
              <CardDescription>
                Define your skills and preferences to find the perfect teammates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Skills Selection */}
              <div>
                <label className="text-sm font-bold mb-3 block">Your Skills</label>
                <div className="flex flex-wrap gap-2">
                  {availableSkills.map((skill) => (
                    <Badge
                      key={skill}
                      variant={selectedSkills.includes(skill) ? "default" : "outline"}
                      className="cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => toggleSkill(skill)}
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="text-sm font-bold mb-3 block">Your Role</label>
                <div className="grid grid-cols-1 gap-2">
                  {roles.map((role) => {
                    const Icon = role.icon;
                    return (
                      <Button
                        key={role.value}
                        variant={preferredRole === role.value ? "default" : "outline"}
                        className="justify-start"
                        onClick={() => setPreferredRole(role.value)}
                      >
                        <Icon size={16} className="mr-2" />
                        {role.label}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Region */}
              <div>
                <label className="text-sm font-bold mb-2 block">Region (Optional)</label>
                <Input
                  placeholder="e.g., North America, Europe"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>

              {/* Project Idea */}
              <div>
                <label className="text-sm font-bold mb-2 block">Project Idea (Optional)</label>
                <Input
                  placeholder="e.g., AI-powered task manager"
                  value={projectIdea}
                  onChange={(e) => setProjectIdea(e.target.value)}
                />
              </div>

              <Button 
                className="w-full bg-primary text-white h-12 font-bold"
                onClick={handleSearch}
                disabled={isSearching || selectedSkills.length === 0}
              >
                {isSearching ? (
                  <>
                    <Sparkles className="mr-2 animate-spin" size={18} />
                    Finding Matches...
                  </>
                ) : (
                  <>
                    <Search className="mr-2" size={18} />
                    Find Teammates
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          {!hasSearched ? (
            <Card className="glass-card border-white/5 p-12 text-center">
              <Users className="mx-auto text-muted-foreground size-16 mb-4" />
              <h3 className="text-xl font-bold mb-2">Ready to Find Your Team?</h3>
              <p className="text-muted-foreground">
                Select your skills and preferences on the left, then click "Find Teammates" to discover potential collaborators.
              </p>
            </Card>
          ) : matches.length === 0 ? (
            <Card className="glass-card border-white/5 p-12 text-center">
              <Target className="mx-auto text-muted-foreground size-16 mb-4" />
              <h3 className="text-xl font-bold mb-2">No Matches Found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search criteria or selecting different skills to find more potential teammates.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold font-heading">
                  Found {matches.length} Potential Teammates
                </h2>
                <Badge variant="outline">
                  {matches.filter(m => m.compatibilityScore >= 80).length} Excellent Matches
                </Badge>
              </div>

              {matches.map((match, index) => (
                <motion.div
                  key={match.userId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="glass-card border-white/5 hover:border-white/10 transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        {/* Avatar */}
                        <div className="shrink-0">
                          <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center font-bold text-primary text-xl overflow-hidden">
                            {match.profilePicture ? (
                              <img src={match.profilePicture} alt={match.fullName} className="w-full h-full object-cover" />
                            ) : (
                              match.fullName.charAt(0)
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div>
                              <h3 className="text-lg font-bold">{match.fullName}</h3>
                              <p className="text-sm text-muted-foreground">{match.university} • {match.department}</p>
                            </div>
                            <div className="text-right">
                              <div className={`text-2xl font-bold ${getCompatibilityColor(match.compatibilityScore)}`}>
                                {match.compatibilityScore}%
                              </div>
                              <p className="text-xs text-muted-foreground">{getCompatibilityLabel(match.compatibilityScore)}</p>
                            </div>
                          </div>

                          {/* Skills */}
                          <div className="space-y-2 mb-4">
                            <div>
                              <p className="text-xs font-bold text-muted-foreground mb-1">Complementary Skills:</p>
                              <div className="flex flex-wrap gap-1">
                                {match.complementarySkills.slice(0, 5).map((skill) => (
                                  <Badge key={skill} variant="secondary" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                                {match.complementarySkills.length > 5 && (
                                  <Badge variant="secondary" className="text-xs">
                                    +{match.complementarySkills.length - 5} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                            {match.sharedSkills.length > 0 && (
                              <div>
                                <p className="text-xs font-bold text-muted-foreground mb-1">Shared Skills:</p>
                                <div className="flex flex-wrap gap-1">
                                  {match.sharedSkills.map((skill) => (
                                    <Badge key={skill} variant="outline" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Tier & IRS */}
                          <div className="flex items-center gap-4 mb-4">
                            <Badge variant="outline">{match.tier}</Badge>
                            <div className="flex items-center gap-2 text-sm">
                              <Target size={14} className="text-primary" />
                              <span className="font-bold">{match.readinessScore.total}</span>
                              <span className="text-muted-foreground text-xs">IRS Score</span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            <Button className="flex-1 bg-primary text-white">
                              <Send size={16} className="mr-2" />
                              Send Request
                            </Button>
                            <Button variant="outline">
                              View Profile
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
