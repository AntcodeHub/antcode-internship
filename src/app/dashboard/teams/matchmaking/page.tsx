"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Search, Users } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function TeamMatchmakingPage() {
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState<string>("");
  const [projectIdea, setProjectIdea] = useState<string>("");
  const [preferredRole, setPreferredRole] = useState<string>("");
  const [matches, setMatches] = useState<any[]>([]);

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((skill) => skill !== skillToRemove));
  };

  const handleFindMatches = async () => {
    // This will eventually call an API endpoint to find real matches from database
    console.log("Finding matches with:", { skills, projectIdea, preferredRole });
    // For now, return empty array - real matching logic to be implemented
    setMatches([]);
  };

  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center gap-4">
        <Users size={32} className="text-primary" />
        <h1 className="text-3xl font-bold font-heading">Team Project Matchmaking</h1>
      </div>
      <p className="text-muted-foreground">Find your ideal co-founder or team members based on complementary skills and project interests.</p>

      <Card className="glass-card border-white/5 p-6 space-y-6">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-2xl font-heading">Your Profile & Preferences</CardTitle>
          <CardDescription>Tell us about your skills, what you're looking for, and your project idea.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="skills">Your Key Skills</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="flex items-center gap-1">
                  {skill}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="w-4 h-4 rounded-full"
                    onClick={() => handleRemoveSkill(skill)}
                  >
                    x
                  </Button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                id="newSkill"
                placeholder="e.g., Frontend, Backend, UI/UX"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleAddSkill();
                  }
                }}
              />
              <Button onClick={handleAddSkill} className="flex-shrink-0">
                <PlusCircle size={18} className="mr-2" /> Add Skill
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="projectIdea">Your Project Idea (Optional)</Label>
            <Textarea
              id="projectIdea"
              placeholder="Describe the project you want to build or join..."
              value={projectIdea}
              onChange={(e) => setProjectIdea(e.target.value)}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="preferredRole">Preferred Role in a Team</Label>
            <Select onValueChange={(value: string | null) => setPreferredRole(value || "")} value={preferredRole}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="frontend">Frontend Developer</SelectItem>
                <SelectItem value="backend">Backend Developer</SelectItem>
                <SelectItem value="fullstack">Fullstack Developer</SelectItem>
                <SelectItem value="designer">UI/UX Designer</SelectItem>
                <SelectItem value="devops">DevOps Engineer</SelectItem>
                <SelectItem value="data_scientist">Data Scientist</SelectItem>
                <SelectItem value="project_manager">Project Manager</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleFindMatches} className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20">
            <Search size={20} className="mr-3" /> Find My Dream Team!
          </Button>
        </CardContent>
      </Card>

        {matches.length > 0 && <div className="space-y-6">
          <h2 className="text-2xl font-bold font-heading flex items-center gap-2">
            <Users size={24} className="text-primary" /> Potential Matches
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match) => (
              <Card key={match.id} className="glass-card border-white/5 hover:border-white/10 transition-all">
                <CardHeader>
                  <CardTitle>{match.name}</CardTitle>
                  <CardDescription>{match.role}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">Skills: {match.skills.join(", ")}</p>
                  <Progress value={match.compatibility} className="h-2" render={<Progress value={match.compatibility} />} />
                  <p className="text-xs text-muted-foreground">Compatibility: {match.compatibility}%</p>
                  <Button size="sm" className="w-full" render={<Button size="sm" className="w-full">Connect</Button>}>Connect</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>}
    </div>
  );
}
