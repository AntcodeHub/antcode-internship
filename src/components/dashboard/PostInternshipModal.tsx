"use client";

import { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { toast } from "sonner";
import { createInternship } from "@/lib/firestore";
import { useAppStore } from "@/store/use-app-store";
import { Loader2 } from "lucide-react";

interface PostInternshipModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function PostInternshipModal({ open, onOpenChange, onSuccess }: PostInternshipModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAppStore();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    
    const data = {
      companyId: user.id,
      companyName: "Acme Corp", // Should come from profile eventually
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      requirements: (formData.get("requirements") as string).split(",").map(s => s.trim()),
      location: formData.get("location") as string,
      type: formData.get("type") as any,
      stipend: formData.get("stipend") as string,
      deadline: formData.get("deadline") as string,
    };

    try {
      await createInternship(data);
      toast.success("Internship posted successfully!");
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || "Failed to post internship");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] glass-card border-white/10 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading">Post New Internship</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Fill in the details to attract the best students to your company.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Job Title</Label>
              <Input id="title" name="title" placeholder="e.g. Frontend Intern" required className="bg-white/5 border-white/10" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="type">Type</Label>
              <Select name="type" defaultValue="Remote">
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-surface border-white/10">
                  <SelectItem value="Remote">Remote</SelectItem>
                  <SelectItem value="Onsite">Onsite</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="Describe the role and responsibilities..." required className="bg-white/5 border-white/10 min-h-[100px]" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="requirements">Requirements (comma separated)</Label>
            <Input id="requirements" name="requirements" placeholder="React, TypeScript, Figma..." required className="bg-white/5 border-white/10" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" placeholder="e.g. London, UK" required className="bg-white/5 border-white/10" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="stipend">Stipend (Monthly)</Label>
              <Input id="stipend" name="stipend" placeholder="e.g. $500 - $800" className="bg-white/5 border-white/10" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="deadline">Application Deadline</Label>
            <Input id="deadline" name="deadline" type="date" required className="bg-white/5 border-white/10" />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isLoading} className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 rounded-xl">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Publish Internship
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
