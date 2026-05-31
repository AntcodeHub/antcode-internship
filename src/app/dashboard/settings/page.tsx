"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { 
  User, 
  GraduationCap, 
  Globe, 
  Save, 
  Loader2,
  Plus,
  X,
  FileText
} from "lucide-react";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile, updateStudentProfile } from "@/lib/firestore";
import { CareerGoal, StudentProfile } from "@/types";
import { computeProfileCompletion, CAREER_LABELS } from "@/lib/skill-passport";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  username: z.string().min(3, "Username must be at least 3 characters").optional(),
  bio: z.string().max(500, "Bio is too long"),
  university: z.string().min(2, "University is required"),
  region: z.string().optional(),
  department: z.string().min(2, "Department is required"),
  level: z.string().min(1, "Academic level is required"),
  githubUrl: z.string().url("Invalid GitHub URL").or(z.literal("")).optional(),
  linkedinUrl: z.string().url("Invalid LinkedIn URL").or(z.literal("")).optional(),
  twitterUrl: z.string().url("Invalid Twitter URL").or(z.literal("")).optional(),
  profilePicture: z.string().url("Invalid profile picture URL").or(z.literal("")).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [careerGoal, setCareerGoal] = useState<CareerGoal>("fullstack");
  const [resumeUrl, setResumeUrl] = useState("");
  const [projects, setProjects] = useState<StudentProfile["projects"]>([]);
  const [preferences, setPreferences] = useState({
    profilePublic: true,
    emailApplications: true,
    emailRecommendations: true,
    emailChallenges: true,
  });

  const { data: profile, isLoading } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      bio: "",
      university: "",
      region: "",
      department: "",
      level: "",
      githubUrl: "",
      linkedinUrl: "",
      twitterUrl: "",
      profilePicture: "",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        fullName: profile.fullName || "",
        username: profile.username || "",
        bio: profile.bio || "",
        university: profile.university || "",
        region: profile.region || "",
        department: profile.department || "",
        level: profile.level || "",
        githubUrl: profile.githubUrl || "",
        linkedinUrl: profile.linkedinUrl || "",
        twitterUrl: profile.twitterUrl || "",
        profilePicture: profile.profilePicture || "",
      });
      setSkills(profile.skills || []);
      setCareerGoal(profile.careerGoal || "fullstack");
      setResumeUrl(profile.resumeUrl || "");
      setProjects(profile.projects || []);
      setPreferences({
        profilePublic: profile.preferences?.profilePublic ?? true,
        emailApplications: profile.preferences?.emailApplications ?? true,
        emailRecommendations: profile.preferences?.emailRecommendations ?? true,
        emailChallenges: profile.preferences?.emailChallenges ?? true,
      });
    }
  }, [profile, reset]);

  const mutation = useMutation({
    mutationFn: (values: Partial<StudentProfile>) => 
      updateStudentProfile(user?.id as string, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-profile", user?.id] });
      toast.success("Profile updated successfully!");
    },
    onError: (error: any) => {
      toast.error("Failed to update profile: " + error.message);
    },
  });

  const onSubmit = (values: ProfileFormValues) => {
    const partial: Partial<StudentProfile> = {
      ...values,
      skills,
      careerGoal,
      resumeUrl: resumeUrl || undefined,
      projects,
      preferences,
      completionPercentage: computeProfileCompletion({
        ...values,
        skills,
        careerGoal,
        resumeUrl,
        projects,
      }),
    };
    mutation.mutate(partial);
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-4xl font-bold font-heading tracking-tight text-gradient">Profile Settings</h1>
        <p className="text-muted-foreground text-lg">Manage your identity and academic preferences on AntCode.</p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Personal Info */}
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/2">
            <CardTitle className="flex items-center gap-2 text-xl font-heading">
              <User size={20} className="text-primary" /> Personal Information
            </CardTitle>
            <CardDescription>Update your public-facing details seen by recruiters.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input 
                  id="fullName" 
                  {...register("fullName")} 
                  className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all" 
                />
                {errors.fullName && <p className="text-xs text-danger font-medium">{errors.fullName.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Public Username</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">antcode.io/u/</span>
                  <Input 
                    id="username" 
                    {...register("username")} 
                    className="bg-white/5 border-white/10 h-12 rounded-xl pl-[94px] focus:border-primary/50 transition-all" 
                    placeholder="johndoe"
                  />
                </div>
                {errors.username && <p className="text-xs text-danger font-medium">{errors.username.message}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="profilePicture">Profile Picture URL</Label>
                <Input 
                  id="profilePicture" 
                  {...register("profilePicture")} 
                  placeholder="https://example.com/your-photo.jpg"
                  className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all" 
                />
                {errors.profilePicture && <p className="text-xs text-danger font-medium">{errors.profilePicture.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Professional Bio</Label>
              <Textarea 
                id="bio" 
                {...register("bio")} 
                className="bg-white/5 border-white/10 min-h-[120px] rounded-xl focus:border-primary/50 transition-all resize-none" 
                placeholder="Ex: Passionate Fullstack Developer focused on creating scalable web solutions..."
              />
              <p className="text-[10px] text-muted-foreground text-right uppercase tracking-widest font-bold">Max 500 characters</p>
              {errors.bio && <p className="text-xs text-danger font-medium">{errors.bio.message}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Social Profiles */}
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/2">
            <CardTitle className="flex items-center gap-2 text-xl font-heading">
              <Globe size={20} className="text-success" /> Social Connectivity
            </CardTitle>
            <CardDescription>Link your professional accounts to sync your Skill Passport.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <Label htmlFor="githubUrl">GitHub Profile URL</Label>
              <Input 
                id="githubUrl" 
                {...register("githubUrl")} 
                placeholder="https://github.com/yourusername"
                className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all" 
              />
              {errors.githubUrl && <p className="text-xs text-danger font-medium">{errors.githubUrl.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="linkedinUrl">LinkedIn Profile URL</Label>
              <Input 
                id="linkedinUrl" 
                {...register("linkedinUrl")} 
                placeholder="https://linkedin.com/in/yourusername"
                className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all" 
              />
              {errors.linkedinUrl && <p className="text-xs text-danger font-medium">{errors.linkedinUrl.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="twitterUrl">Twitter/X Profile URL</Label>
              <Input 
                id="twitterUrl" 
                {...register("twitterUrl")} 
                placeholder="https://twitter.com/yourusername"
                className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all" 
              />
              {errors.twitterUrl && <p className="text-xs text-danger font-medium">{errors.twitterUrl.message}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Academic Info */}
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/2">
            <CardTitle className="flex items-center gap-2 text-xl font-heading">
              <GraduationCap size={20} className="text-blue-500" /> Academic Credentials
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <Label htmlFor="university">University / Institution</Label>
              <Input 
                id="university" 
                {...register("university")} 
                className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all" 
              />
              {errors.university && <p className="text-xs text-danger font-medium">{errors.university.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="region">Region / City</Label>
              <Input 
                id="region" 
                {...register("region")} 
                className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all" 
                placeholder="e.g., Douala, Cameroon"
              />
              {errors.region && <p className="text-xs text-danger font-medium">{errors.region.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department / Major</Label>
              <Input 
                id="department" 
                {...register("department")} 
                className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all" 
              />
              {errors.department && <p className="text-xs text-danger font-medium">{errors.department.message}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Current Year of Study</Label>
              <Controller
                control={control}
                name="level"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all w-full">
                      <SelectValue placeholder="Select your current level" />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-white/10">
                      <SelectItem value="Year 1">Year 1</SelectItem>
                      <SelectItem value="Year 2">Year 2</SelectItem>
                      <SelectItem value="Year 3">Year 3</SelectItem>
                      <SelectItem value="Year 4">Year 4</SelectItem>
                      <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.level && <p className="text-xs text-danger font-medium">{errors.level.message}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Career goal */}
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/2">
            <CardTitle className="text-xl font-heading">Career goal</CardTitle>
            <CardDescription>Used for AI matching and readiness scores.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 flex flex-wrap gap-2">
            {(Object.keys(CAREER_LABELS) as CareerGoal[]).map((goal) => (
              <Button
                key={goal}
                type="button"
                variant={careerGoal === goal ? "default" : "outline"}
                onClick={() => setCareerGoal(goal)}
                className={careerGoal === goal ? "bg-primary" : "border-white/10"}
              >
                {CAREER_LABELS[goal]}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Resume */}
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/2">
            <CardTitle className="text-xl font-heading">Resume</CardTitle>
            <CardDescription>PDF URL (parsing coming soon)</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Input
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="https://drive.google.com/.../resume.pdf"
              className="bg-white/5 border-white/10 h-12 rounded-xl"
            />
          </CardContent>
        </Card>

        {/* Projects */}
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/2">
            <CardTitle className="text-xl font-heading">Projects</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {projects.map((p, idx) => (
              <div key={idx} className="p-4 bg-white/5 rounded-xl space-y-2">
                <Input
                  value={p.title}
                  onChange={(e) => {
                    const next = [...projects];
                    next[idx] = { ...p, title: e.target.value };
                    setProjects(next);
                  }}
                  placeholder="Project title"
                  className="bg-white/5 border-white/10"
                />
                <Textarea
                  value={p.description}
                  onChange={(e) => {
                    const next = [...projects];
                    next[idx] = { ...p, description: e.target.value };
                    setProjects(next);
                  }}
                  placeholder="Description"
                  className="bg-white/5 border-white/10"
                />
                <Input
                  value={p.link || ""}
                  onChange={(e) => {
                    const next = [...projects];
                    next[idx] = { ...p, link: e.target.value };
                    setProjects(next);
                  }}
                  placeholder="Project URL"
                  className="bg-white/5 border-white/10"
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              className="border-white/10"
              onClick={() =>
                setProjects([
                  ...projects,
                  { title: "", description: "", tech: [], link: "" },
                ])
              }
            >
              <Plus className="h-4 w-4 mr-2" /> Add project
            </Button>
          </CardContent>
        </Card>

        {/* Notification & privacy */}
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/2">
            <CardTitle className="text-xl font-heading">Preferences</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {[
              { key: "profilePublic" as const, label: "Public portfolio" },
              { key: "emailApplications" as const, label: "Application updates" },
              { key: "emailRecommendations" as const, label: "AI recommendations" },
              { key: "emailChallenges" as const, label: "Challenge invites" },
            ].map(({ key, label }) => (
              <div key={key} className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-white text-sm">{label}</span>
                <Button
                  type="button"
                  size="sm"
                  variant={preferences[key] ? "default" : "outline"}
                  onClick={() => setPreferences({ ...preferences, [key]: !preferences[key] })}
                >
                  {preferences[key] ? "On" : "Off"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Skills */}
        <Card className="glass-card border-white/5 overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-white/2">
            <CardTitle className="flex items-center gap-2 text-xl font-heading">
              <Globe size={20} className="text-accent" /> Skill Passport
            </CardTitle>
            <CardDescription>Verified skills boost your Internship Readiness Score.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-8">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Input 
                  placeholder="Add a skill (e.g. Docker, Figma, Go)" 
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                  className="bg-white/5 border-white/10 h-12 rounded-xl pl-4 focus:border-accent/50 transition-all"
                />
              </div>
              <Button 
                type="button" 
                onClick={addSkill} 
                className="bg-accent hover:bg-accent/90 text-white h-12 rounded-xl px-6"
              >
                <Plus size={20} />
              </Button>
            </div>

            <div className="flex flex-wrap gap-3">
              {skills.map((skill) => (
                <Badge 
                  key={skill} 
                  variant="secondary" 
                  className="pl-4 pr-1.5 py-2 gap-2 bg-white/5 border-white/10 text-sm font-medium rounded-lg hover:bg-white/10 transition-colors"
                >
                  {skill}
                  <button 
                    type="button" 
                    onClick={() => removeSkill(skill)}
                    className="hover:bg-danger/20 hover:text-danger rounded-md p-1 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </Badge>
              ))}
              {skills.length === 0 && (
                <div className="text-center py-6 w-full rounded-2xl border border-dashed border-white/10">
                  <p className="text-sm text-muted-foreground italic">Your Skill Passport is empty. Add skills to get started.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileText size={16} />
            <p className="text-xs font-medium">Auto-sync with GitHub is currently <span className="text-success uppercase font-bold tracking-widest">Active</span></p>
          </div>
          <Button 
            type="submit" 
            size="lg" 
            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white px-12 h-16 rounded-2xl font-bold shadow-2xl shadow-primary/20 text-lg transition-all active:scale-95"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="mr-3 animate-spin w-5 h-5" /> Syncing...
              </>
            ) : (
              <>
                <Save className="mr-3 w-5 h-5" /> Save Profile
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
