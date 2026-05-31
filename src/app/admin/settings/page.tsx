"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Save, Globe, FileText, ToggleLeft, ToggleRight, Cpu, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { PlatformSettings } from "@/types";

const DEFAULT_SETTINGS: PlatformSettings = {
  platformName: "AntCode",
  contactEmail: "support@antcode.com",
  maintenanceMode: false,
  registrationEnabled: true,
  internshipApprovalMode: "manual",
  featureFlags: { aiMatching: true, leaderboard: true },
  aiMatchingWeights: {
    complementarySkills: 40,
    sharedSkills: 30,
    readinessScore: 20,
    regionMatch: 10,
  },
  leaderboardCycle: "monthly",
  termsOfService: "",
  privacyPolicy: "",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "platform"));
        if (snap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...snap.data() } as PlatformSettings);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const saveMutation = useMutation({
    mutationFn: async (data: PlatformSettings) => {
      await setDoc(doc(db, "settings", "platform"), data, { merge: true });
    },
    onSuccess: () => toast.success("Settings saved"),
    onError: () => toast.error("Failed to save"),
  });

  const toggle = (key: keyof PlatformSettings, value?: boolean) => {
    if (key === "maintenanceMode" || key === "registrationEnabled") {
      setSettings({ ...settings, [key]: value ?? !settings[key] });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="animate-spin h-8 w-8 border-b-2 border-primary rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">System Configuration</h1>
        <p className="text-muted-foreground">Platform behavior, feature flags, and policies</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate(settings);
        }}
        className="space-y-6"
      >
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Globe className="h-5 w-5" /> General
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Platform name</Label>
              <Input
                value={settings.platformName}
                onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                className="mt-1 bg-white/5 border-white/10"
              />
            </div>
            <div>
              <Label>Contact email</Label>
              <Input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="mt-1 bg-white/5 border-white/10"
              />
            </div>
            {[
              { key: "maintenanceMode" as const, label: "Maintenance mode", desc: "Disable platform access" },
              { key: "registrationEnabled" as const, label: "Registration", desc: "Allow new sign-ups" },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex justify-between items-center p-4 bg-white/5 rounded-lg">
                <div>
                  <p className="text-white font-medium">{label}</p>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => toggle(key)}
                  className={settings[key] ? "text-red-500" : ""}
                >
                  {settings[key] ? <ToggleLeft className="h-4 w-4" /> : <ToggleRight className="h-4 w-4" />}
                  {settings[key] ? "ON" : "OFF"}
                </Button>
              </div>
            ))}
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-medium">Internship approvals</p>
                <p className="text-sm text-muted-foreground">Manual review before public listing</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={settings.internshipApprovalMode === "manual" ? "default" : "outline"}
                  onClick={() => setSettings({ ...settings, internshipApprovalMode: "manual" })}
                >
                  Manual
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={settings.internshipApprovalMode === "auto" ? "default" : "outline"}
                  onClick={() => setSettings({ ...settings, internshipApprovalMode: "auto" })}
                >
                  Auto
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Cpu className="h-5 w-5" /> Feature flags
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: "aiMatching" as const, label: "AI matching", icon: Cpu },
              { key: "leaderboard" as const, label: "Leaderboard", icon: Trophy },
            ].map(({ key, label, icon: Icon }) => (
              <div key={key} className="flex justify-between items-center p-4 bg-white/5 rounded-lg">
                <div className="flex items-center gap-2 text-white">
                  <Icon className="h-4 w-4" />
                  {label}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      featureFlags: {
                        ...settings.featureFlags,
                        [key]: !settings.featureFlags[key],
                      },
                    })
                  }
                >
                  {settings.featureFlags[key] ? "ON" : "OFF"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="h-5 w-5" /> Legal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={settings.termsOfService}
              onChange={(e) => setSettings({ ...settings, termsOfService: e.target.value })}
              rows={4}
              placeholder="Terms of service"
              className="bg-white/5 border-white/10"
            />
            <Textarea
              value={settings.privacyPolicy}
              onChange={(e) => setSettings({ ...settings, privacyPolicy: e.target.value })}
              rows={4}
              placeholder="Privacy policy"
              className="bg-white/5 border-white/10"
            />
          </CardContent>
        </Card>

        <Button type="submit" className="bg-primary" disabled={saveMutation.isPending}>
          <Save className="h-4 w-4 mr-2" />
          Save configuration
        </Button>
      </form>
    </div>
  );
}
