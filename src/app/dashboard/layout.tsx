"use client";

import RoleSidebar from "@/components/dashboard/RoleSidebar";
import { Menu, GraduationCap, Bell } from "lucide-react";
import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ToastNotifications from "@/components/notifications/toast-notifications";
import NotificationInbox from "@/components/notifications/notification-inbox";
import { Notification, NotificationType } from "@/types";
import { useProtectedRoute } from "@/hooks/use-protected-route";
import { useAppStore } from "@/store/use-app-store";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showInbox, setShowInbox] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [toastNotifications, setToastNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [currentFilter, setCurrentFilter] = useState<NotificationType | "all">("all");
  useProtectedRoute();

  const { user } = useAppStore();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;

    // Real-time listener for notifications
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notificationsData: Notification[] = [];
      snapshot.forEach((doc) => {
        notificationsData.push({
          id: doc.id,
          ...doc.data(),
        } as Notification);
      });

      setNotifications(notificationsData);
      setUnreadCount(notificationsData.filter((n) => !n.read).length);

      // Show new unread notifications as toasts
      const newUnread = notificationsData.filter((n) => !n.read);
      if (newUnread.length > 0 && toastNotifications.length === 0) {
        setToastNotifications(newUnread.slice(0, 3));
      }
    }, (error) => {
      console.error("Error fetching notifications:", error);
    });

    return () => unsubscribe();
  }, [userId]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: true }),
      });
      
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // Mark all as read
      await Promise.all(
        notifications.filter(n => !n.read).map(n => 
          fetch(`/api/notifications/${n.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ read: true }),
          })
        )
      );
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}`, { method: "DELETE" });
      setNotifications(prev => prev.filter(n => n.id !== id));
      if (!notifications.find(n => n.id === id)?.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleToastDismiss = (id: string) => {
    setToastNotifications(prev => prev.filter(n => n.id !== id));
    handleMarkAsRead(id);
  };

  const filteredNotifications = currentFilter === "all" 
    ? notifications 
    : notifications.filter(n => n.type === currentFilter);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <RoleSidebar />
      </div>

      <div className="flex-1 flex flex-col">
        {/* Desktop Header */}
        <header className="hidden lg:flex h-16 border-b border-white/5 bg-surface/50 backdrop-blur-md sticky top-0 z-40 px-6 items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="text-primary w-6 h-6" />
            <span className="font-bold font-heading">AntCode</span>
          </div>
          
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setShowInbox(true)}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-danger">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </div>
        </header>

        {/* Mobile Header */}
        <header className="lg:hidden h-16 border-b border-white/5 bg-surface/50 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="text-primary w-6 h-6" />
            <span className="font-bold font-heading">AntCode</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setShowInbox(true)}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-danger">
                  {unreadCount}
                </Badge>
              )}
            </Button>
            
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger render={<Button variant="ghost" size="icon" />}>
                <Menu />
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 bg-surface border-r border-white/5">
                <RoleSidebar />
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-12 overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* Notification Components */}
      <ToastNotifications 
        notifications={toastNotifications} 
        onDismiss={handleToastDismiss} 
      />
      
      {showInbox && (
        <NotificationInbox
          notifications={filteredNotifications}
          onClose={() => setShowInbox(false)}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          onDelete={handleDelete}
          onFilterChange={setCurrentFilter}
          currentFilter={currentFilter}
        />
      )}
    </div>
  );
}
