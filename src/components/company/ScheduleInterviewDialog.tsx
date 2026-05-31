"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Calendar } from "lucide-react";
import { scheduleApplicationInterview } from "@/lib/firestore";
import { toast } from "sonner";

interface ScheduleInterviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicationId: string;
  candidateName: string;
  onScheduled: () => void;
}

export default function ScheduleInterviewDialog({
  open,
  onOpenChange,
  applicationId,
  candidateName,
  onScheduled,
}: ScheduleInterviewDialogProps) {
  const [datetime, setDatetime] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSchedule = async () => {
    if (!datetime) {
      toast.error("Pick a date and time for the interview.");
      return;
    }

    setSaving(true);
    try {
      await scheduleApplicationInterview(applicationId, {
        scheduledAt: new Date(datetime),
        meetingLink: meetingLink.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      toast.success(`Interview scheduled for ${candidateName}`);
      onScheduled();
      onOpenChange(false);
      setDatetime("");
      setMeetingLink("");
      setNotes("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to schedule interview"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-surface border-white/10">
        <DialogHeader>
          <DialogTitle className="font-heading flex items-center gap-2">
            <Calendar size={18} className="text-primary" />
            Schedule Interview
          </DialogTitle>
          <DialogDescription>
            Set a time for {candidateName}. They will see Interview status on
            their application tracker.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="interview-datetime">Date & time</Label>
            <Input
              id="interview-datetime"
              type="datetime-local"
              value={datetime}
              onChange={(e) => setDatetime(e.target.value)}
              className="bg-white/5 border-white/10 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="meeting-link">Meeting link (optional)</Label>
            <Input
              id="meeting-link"
              placeholder="https://meet.google.com/..."
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              className="bg-white/5 border-white/10 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="interview-notes">Notes for candidate</Label>
            <Textarea
              id="interview-notes"
              placeholder="What to prepare, dress code, duration..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-white/5 border-white/10 rounded-xl min-h-[80px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-primary text-white font-bold"
            onClick={handleSchedule}
            disabled={saving}
          >
            {saving ? (
              <Loader2 className="animate-spin mr-2 w-4 h-4" />
            ) : null}
            Confirm schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
