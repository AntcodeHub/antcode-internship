"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Bell, 
  Send, 
  Users, 
  Building2, 
  Globe,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { collection, addDoc, Timestamp, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firestore";

type NotificationTarget = 'all' | 'students' | 'companies' | 'universities';
type AnnouncementType = 'announcement' | 'policy_update' | 'system_alert' | 'feature_update';

export default function NotificationsPage() {
  const [target, setTarget] = useState<NotificationTarget>('all');
  const [notifType, setNotifType] = useState<AnnouncementType>('announcement');
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const queryClient = useQueryClient();

  // Send notification mutation
  const sendNotificationMutation = useMutation({
    mutationFn: async ({
      target,
      title,
      message,
      notifType,
    }: {
      target: NotificationTarget;
      title: string;
      message: string;
      notifType: AnnouncementType;
    }) => {
      const notificationsRef = collection(db, "notifications");
      
      // Get target users based on selection
      let targetUsers: string[] = [];
      
      if (target === 'all') {
        // Get all users
        const usersRef = collection(db, "users");
        const usersSnapshot = await getDocs(usersRef);
        targetUsers = usersSnapshot.docs.map(doc => doc.id);
      } else if (target === 'students') {
        // Get all students
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("role", "==", "student"));
        const usersSnapshot = await getDocs(q);
        targetUsers = usersSnapshot.docs.map(doc => doc.id);
      } else if (target === 'companies') {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("role", "==", "company"));
        const usersSnapshot = await getDocs(q);
        targetUsers = usersSnapshot.docs.map(doc => doc.id);
      } else if (target === 'universities') {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("role", "==", "university"));
        const usersSnapshot = await getDocs(q);
        targetUsers = usersSnapshot.docs.map(doc => doc.id);
      }

      const notificationPromises = targetUsers.map(userId =>
        addDoc(notificationsRef, {
          userId,
          type: notifType,
          title,
          message,
          read: false,
          createdAt: Timestamp.now(),
        })
      );

      await Promise.all(notificationPromises);
    },
    onSuccess: () => {
      toast.success("Notification sent successfully");
      setTitle("");
      setMessage("");
      setIsSending(false);
    },
    onError: () => {
      toast.error("Failed to send notification");
      setIsSending(false);
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !message) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSending(true);
    sendNotificationMutation.mutate({ target, title, message, notifType });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={cn('text-2xl', 'font-bold', 'text-white')}>Notifications</h1>
        <p className="text-muted-foreground">Send announcements to platform users</p>
      </div>

      <div className={cn('grid', 'grid-cols-1', 'lg:grid-cols-2', 'gap-6')}>
        {/* Send Notification Form */}
        <Card className={cn('glass-card', 'border-white/5')}>
          <CardHeader>
            <CardTitle className="text-white">Send Announcement</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSend} className="space-y-6">
              <div>
                <Label className="text-muted-foreground">Target Audience</Label>
                <div className={cn('grid', 'grid-cols-2', 'sm:grid-cols-4', 'gap-2', 'mt-2')}>
                  <Button
                    type="button"
                    variant={target === 'all' ? 'default' : 'outline'}
                    onClick={() => setTarget('all')}
                    className={target === 'all' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
                  >
                    <Globe className={cn('mr-2', 'h-4', 'w-4')} />
                    All Users
                  </Button>
                  <Button
                    type="button"
                    variant={target === 'students' ? 'default' : 'outline'}
                    onClick={() => setTarget('students')}
                    className={target === 'students' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
                  >
                    <Users className={cn('mr-2', 'h-4', 'w-4')} />
                    Students
                  </Button>
                  <Button
                    type="button"
                    variant={target === 'companies' ? 'default' : 'outline'}
                    onClick={() => setTarget('companies')}
                    className={target === 'companies' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
                  >
                    <Building2 className={cn('mr-2', 'h-4', 'w-4')} />
                    Companies
                  </Button>
                  <Button
                    type="button"
                    variant={target === 'universities' ? 'default' : 'outline'}
                    onClick={() => setTarget('universities')}
                    className={target === 'universities' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
                  >
                    Universities
                  </Button>
                </div>
              </div>

              <div>
                <Label className="text-muted-foreground">Alert type</Label>
                <div className={cn('flex', 'flex-wrap', 'gap-2', 'mt-2')}>
                  {(['announcement', 'policy_update', 'system_alert', 'feature_update'] as const).map((t) => (
                    <Button
                      key={t}
                      type="button"
                      size="sm"
                      variant={notifType === t ? 'default' : 'outline'}
                      onClick={() => setNotifType(t)}
                    >
                      {t.replace('_', ' ')}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="title" className="text-muted-foreground">Title</Label>
                <Input
                  id="title"
                  placeholder="Enter notification title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={cn('mt-2', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground')}
                />
              </div>

              <div>
                <Label htmlFor="message" className="text-muted-foreground">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Enter your announcement message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={6}
                  className={cn('mt-2', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground', 'resize-none')}
                />
              </div>

              <Button
                type="submit"
                className={cn('w-full', 'bg-primary', 'hover:bg-primary/90', 'text-white')}
                disabled={isSending}
              >
                {isSending ? (
                  <>
                    <div className={cn('animate-spin', 'rounded-full', 'h-4', 'w-4', 'border-b-2', 'border-white', 'mr-2')} />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className={cn('mr-2', 'h-4', 'w-4')} />
                    Send Notification
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Notification Tips */}
        <div className="space-y-6">
          <Card className={cn('glass-card', 'border-white/5')}>
            <CardHeader>
              <CardTitle className="text-white">Quick Templates</CardTitle>
            </CardHeader>
            <CardContent className={cn('p-6', 'space-y-3')}>
              <Button
                variant="outline"
                className={cn('w-full', 'justify-start', 'border-white/10', 'hover:bg-white/5', 'text-left')}
                onClick={() => {
                  setTarget('all');
                  setTitle("New Internship Opportunities Available");
                  setMessage("We have added new internship opportunities to the platform. Check out the latest listings and apply today!");
                }}
              >
                <Bell className={cn('mr-2', 'h-4', 'w-4')} />
                New Internships Announcement
              </Button>
              <Button
                variant="outline"
                className={cn('w-full', 'justify-start', 'border-white/10', 'hover:bg-white/5', 'text-left')}
                onClick={() => {
                  setTarget('students');
                  setTitle("Skill Passport Update");
                  setMessage("Update your Skill Passport with new projects and certifications to increase your visibility to top companies.");
                }}
              >
                <Users className={cn('mr-2', 'h-4', 'w-4')} />
                Student Skill Update
              </Button>
              <Button
                variant="outline"
                className={cn('w-full', 'justify-start', 'border-white/10', 'hover:bg-white/5', 'text-left')}
                onClick={() => {
                  setTarget('companies');
                  setTitle("New Talent Available");
                  setMessage("New student profiles have been added to the platform. Browse the talent pool and find your next intern.");
                }}
              >
                <Building2 className={cn('mr-2', 'h-4', 'w-4')} />
                Company Talent Alert
              </Button>
            </CardContent>
          </Card>

          <Card className={cn('glass-card', 'border-white/5')}>
            <CardHeader>
              <CardTitle className="text-white">Best Practices</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ul className={cn('space-y-3', 'text-muted-foreground')}>
                <li className={cn('flex', 'items-start', 'gap-2')}>
                  <CheckCircle2 className={cn('text-green-500', 'h-5', 'w-5', 'mt-0.5', 'shrink-0')} />
                  <span>Keep titles short and descriptive (under 50 characters)</span>
                </li>
                <li className={cn('flex', 'items-start', 'gap-2')}>
                  <CheckCircle2 className={cn('text-green-500', 'h-5', 'w-5', 'mt-0.5', 'shrink-0')} />
                  <span>Include clear call-to-actions in your messages</span>
                </li>
                <li className={cn('flex', 'items-start', 'gap-2')}>
                  <CheckCircle2 className={cn('text-green-500', 'h-5', 'w-5', 'mt-0.5', 'shrink-0')} />
                  <span>Target specific audiences for better engagement</span>
                </li>
                <li className={cn('flex', 'items-start', 'gap-2')}>
                  <CheckCircle2 className={cn('text-green-500', 'h-5', 'w-5', 'mt-0.5', 'shrink-0')} />
                  <span>Avoid sending too many notifications to prevent user fatigue</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
