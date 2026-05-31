"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Bell, 
  X, 
  Check, 
  Filter, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  Trophy, 
  Users, 
  Calendar, 
  MessageSquare,
  ChevronRight
} from "lucide-react";
import { Notification, NotificationType } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface NotificationInboxProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDelete: (id: string) => void;
  onFilterChange: (type: NotificationType | "all") => void;
  currentFilter: NotificationType | "all";
}

export default function NotificationInbox({
  notifications,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
  onFilterChange,
  currentFilter,
}: NotificationInboxProps) {
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "application_update":
        return <CheckCircle className="text-success" size={16} />;
      case "challenge_invitation":
        return <Trophy className="text-warning" size={16} />;
      case "rank_change":
        return <AlertCircle className="text-primary" size={16} />;
      case "team_match":
        return <Users className="text-blue-500" size={16} />;
      case "assessment_result":
        return <CheckCircle className="text-success" size={16} />;
      case "interview_scheduled":
        return <Calendar className="text-purple-500" size={16} />;
      case "message":
        return <MessageSquare className="text-info" size={16} />;
      default:
        return <Bell className="text-muted-foreground" size={16} />;
    }
  };

  const getTypeLabel = (type: NotificationType) => {
    switch (type) {
      case "application_update":
        return "Application";
      case "challenge_invitation":
        return "Challenge";
      case "rank_change":
        return "Rank";
      case "team_match":
        return "Team";
      case "assessment_result":
        return "Assessment";
      case "interview_scheduled":
        return "Interview";
      case "message":
        return "Message";
      default:
        return "Notification";
    }
  };

  const filterOptions: { label: string; value: NotificationType | "all" }[] = [
    { label: "All", value: "all" },
    { label: "Applications", value: "application_update" },
    { label: "Challenges", value: "challenge_invitation" },
    { label: "Rank Changes", value: "rank_change" },
    { label: "Team Matches", value: "team_match" },
    { label: "Assessments", value: "assessment_result" },
    { label: "Interviews", value: "interview_scheduled" },
    { label: "Messages", value: "message" },
  ];

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-20"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <Card className="relative w-full max-w-md max-h-[80vh] overflow-hidden glass-card border-white/10">
        <CardHeader className="border-b border-white/5 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bell className="text-primary" size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </div>
              <CardTitle className="text-lg">Notifications</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onMarkAllAsRead}
                  className="text-xs"
                >
                  Mark all read
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X size={18} />
              </Button>
            </div>
          </div>
          
          {/* Filter Tabs */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {filterOptions.map((option) => (
              <Button
                key={option.value}
                variant={currentFilter === option.value ? "default" : "ghost"}
                size="sm"
                onClick={() => onFilterChange(option.value)}
                className="text-xs whitespace-nowrap"
              >
                {option.label}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-y-auto max-h-[60vh]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bell className="text-muted-foreground size-12 mb-3" />
              <p className="text-sm text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {notifications.map((notification) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 hover:bg-white/5 transition-colors cursor-pointer ${
                    !notification.read ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-bold">{notification.title}</p>
                            {!notification.read && (
                              <span className="w-2 h-2 bg-primary rounded-full shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px]">
                              {getTypeLabel(notification.type)}
                            </Badge>
                            <p className="text-[10px] text-muted-foreground">
                              {new Date(notification.createdAt?.toDate?.() || notification.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {!notification.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onMarkAsRead(notification.id)}
                              className="h-8 w-8 p-0"
                            >
                              <Check size={14} />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDelete(notification.id)}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-danger"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
