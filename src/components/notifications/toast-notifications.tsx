"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, CheckCircle, AlertCircle, Trophy, Users, Calendar, MessageSquare } from "lucide-react";
import { Notification, NotificationType } from "@/types";

interface ToastProps {
  notification: Notification;
  onClose: () => void;
}

const Toast = ({ notification, onClose }: ToastProps) => {
  const getIcon = () => {
    switch (notification.type) {
      case "application_update":
        return <CheckCircle className="text-success" size={20} />;
      case "challenge_invitation":
        return <Trophy className="text-warning" size={20} />;
      case "rank_change":
        return <AlertCircle className="text-primary" size={20} />;
      case "team_match":
        return <Users className="text-blue-500" size={20} />;
      case "assessment_result":
        return <CheckCircle className="text-success" size={20} />;
      case "interview_scheduled":
        return <Calendar className="text-purple-500" size={20} />;
      case "message":
        return <MessageSquare className="text-info" size={20} />;
      default:
        return <Bell className="text-muted-foreground" size={20} />;
    }
  };

  const getBackgroundColor = () => {
    switch (notification.type) {
      case "application_update":
        return "bg-success/10 border-success/20";
      case "challenge_invitation":
        return "bg-warning/10 border-warning/20";
      case "rank_change":
        return "bg-primary/10 border-primary/20";
      case "team_match":
        return "bg-blue-500/10 border-blue-500/20";
      case "assessment_result":
        return "bg-success/10 border-success/20";
      case "interview_scheduled":
        return "bg-purple-500/10 border-purple-500/20";
      case "message":
        return "bg-info/10 border-info/20";
      default:
        return "bg-surface border-white/5";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 400, y: 0 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: 400, transition: { duration: 0.2 } }}
      className={`mb-3 p-4 rounded-xl border ${getBackgroundColor()} backdrop-blur-sm shadow-lg`}
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0 mt-0.5">{getIcon()}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold">{notification.title}</p>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{notification.message}</p>
          <p className="text-[10px] text-muted-foreground mt-2">
            {new Date(notification.createdAt?.toDate?.() || notification.createdAt).toLocaleTimeString()}
          </p>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 text-muted-foreground hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </motion.div>
  );
};

interface ToastNotificationsProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
}

export default function ToastNotifications({ notifications, onDismiss }: ToastNotificationsProps) {
  return (
    <div className="fixed top-4 right-4 z-50 w-full max-w-sm">
      <AnimatePresence mode="popLayout">
        {notifications.map((notification) => (
          <Toast
            key={notification.id}
            notification={notification}
            onClose={() => onDismiss(notification.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
