"use client";

import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Settings, 
  Save, 
  Globe, 
  Mail, 
  FileText, 
  Shield,
  ToggleLeft,
  ToggleRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";

interface PlatformSettings {
  platformName: string;
  contactEmail: string;
  maintenanceMode: boolean;
  termsOfService: string;
  privacyPolicy: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings>({
    platformName: "AntCode",
    contactEmail: "support@antcode.com",
    maintenanceMode: false,
    termsOfService: "",
    privacyPolicy: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  // Fetch settings
  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const settingsRef = doc(db, "settings", "platform");
      const docSnap = await getDoc(settingsRef);
      if (docSnap.exists()) {
        setSettings(docSnap.data() as PlatformSettings);
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Save settings mutation
  const saveSettingsMutation = useMutation({
    mutationFn: async (newSettings: PlatformSettings) => {
      const settingsRef = doc(db, "settings", "platform");
      await setDoc(settingsRef, newSettings);
    },
    onSuccess: () => {
      toast.success("Settings saved successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    },
    onError: () => {
      toast.error("Failed to save settings");
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettingsMutation.mutate(settings);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Platform Settings</h1>
        <p className="text-muted-foreground">Manage platform configuration and policies</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Settings */}
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Globe className="h-5 w-5" />
              General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <Label htmlFor="platformName" className="text-muted-foreground">Platform Name</Label>
              <Input
                id="platformName"
                value={settings.platformName}
                onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                className="mt-2 bg-white/5 border-white/10 text-white placeholder:text-muted-foreground"
              />
            </div>
            <div>
              <Label htmlFor="contactEmail" className="text-muted-foreground">Contact Email</Label>
              <Input
                id="contactEmail"
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="mt-2 bg-white/5 border-white/10 text-white placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3">
                <Shield className="text-muted-foreground h-5 w-5" />
                <div>
                  <p className="text-white font-medium">Maintenance Mode</p>
                  <p className="text-sm text-muted-foreground">Disable platform for maintenance</p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
                className={cn(
                  "border-white/10 hover:bg-white/5",
                  settings.maintenanceMode ? "bg-red-500/20 text-red-500 border-red-500/20" : ""
                )}
              >
                {settings.maintenanceMode ? (
                  <>
                    <ToggleLeft className="mr-2 h-4 w-4" />
                    Enabled
                  </>
                ) : (
                  <>
                    <ToggleRight className="mr-2 h-4 w-4" />
                    Disabled
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Legal Settings */}
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Legal Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <Label htmlFor="termsOfService" className="text-muted-foreground">Terms of Service</Label>
              <Textarea
                id="termsOfService"
                value={settings.termsOfService}
                onChange={(e) => setSettings({ ...settings, termsOfService: e.target.value })}
                rows={6}
                className="mt-2 bg-white/5 border-white/10 text-white placeholder:text-muted-foreground resize-none"
                placeholder="Enter terms of service..."
              />
            </div>
            <div>
              <Label htmlFor="privacyPolicy" className="text-muted-foreground">Privacy Policy</Label>
              <Textarea
                id="privacyPolicy"
                value={settings.privacyPolicy}
                onChange={(e) => setSettings({ ...settings, privacyPolicy: e.target.value })}
                rows={6}
                className="mt-2 bg-white/5 border-white/10 text-white placeholder:text-muted-foreground resize-none"
                placeholder="Enter privacy policy..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            className="bg-primary hover:bg-primary/90 text-white"
            disabled={saveSettingsMutation.isPending}
          >
            {saveSettingsMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
