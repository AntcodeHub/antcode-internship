"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/student/page-header";
import { useAppStore } from "@/store/use-app-store";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Notification } from "@/types";
import { cn } from "@/lib/utils";

export default function NotificationsCenterPage() {
  const { user } = useAppStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!user?.id) return;
    const q = query(
      collection(db, "notifications"),
      where("userId", "==", user.id),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snap) => {
      setNotifications(
        snap.docs.map((d) => ({ id: d.id, ...d.data() } as Notification))
      );
    });
  }, [user?.id]);

  const markRead = async (id: string) => {
    await fetch(`/api/notifications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: true }),
    });
  };

  const markAllRead = async () => {
    await Promise.all(
      notifications.filter((n) => !n.read).map((n) => markRead(n.id))
    );
  };

  return (
    <div className="space-y-8 pb-16">
      <PageHeader title="Notifications" description="Applications, recommendations, and platform updates.">
        <Button variant="outline" size="sm" onClick={markAllRead} className="border-white/10">
          <CheckCheck className="h-4 w-4 mr-2" /> Mark all read
        </Button>
      </PageHeader>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <Card className="glass-card border-white/5">
            <CardContent className="py-12 text-center text-muted-foreground">
              <Bell className="h-10 w-10 mx-auto mb-3 opacity-50" />
              No notifications yet
            </CardContent>
          </Card>
        ) : (
          notifications.map((n) => (
            <Card
              key={n.id}
              className={cn(
                "glass-card border-white/5 cursor-pointer",
                !n.read && "border-primary/30 bg-primary/5"
              )}
              onClick={() => !n.read && markRead(n.id)}
            >
              <CardContent className="p-4">
                <div className="flex justify-between gap-2">
                  <p className="font-medium text-white">{n.title}</p>
                  <span className="text-xs text-muted-foreground capitalize">{n.type.replace("_", " ")}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
